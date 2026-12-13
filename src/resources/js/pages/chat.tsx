import { useEffect, useRef, useState } from "react"
import type { ChangeEvent, FormEvent, MouseEvent } from "react"
import { io } from "socket.io-client"
import type { Socket } from "socket.io-client"
import { listMyStoresApi, listStoreMessagesApi } from "../api/storeApi"
import { useAxios } from "../hooks/useAxios"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { formatTime } from "../utils/format"
import { mount } from "../utils/mount"
import type { ClientToServerEvents, OnlineUser, ServerToClientEvents } from "../types/chat"
import type { Message, Store, User } from "../types/models"

type ChatSocket = Socket<ServerToClientEvents, ClientToServerEvents>
type ChatLine = Omit<Message, "id" | "store">

const TYPING_SEND_MS = 1500
const TYPING_SHOW_MS = 3000

// V9 · Chat da sala: escolhe uma loja que segue, entra (chat:join), conversa (chat:message) e vê quem digita (chat:typing)
function Chat({ user }: { user: User }) {
    const { data: stores, error, isLoading, refetch } = useAxios<Store[]>("my-stores", listMyStoresApi)
    const [roomId, setRoomId] = useState(0)

    const handleChooseRoom = (event: MouseEvent<HTMLButtonElement>) => setRoomId(Number(event.currentTarget.dataset.id))

    if (!stores) {
        return <Status isLoading={isLoading} error={error} onRetry={refetch} />
    }

    if (stores.length === 0) {
        return <p className="text-muted">Você ainda não segue nenhuma loja. Siga uma em <a href="/seguindo">Lojas que sigo</a> para entrar no chat dela.</p>
    }

    const room = stores.find((store) => store.id === roomId)

    return (
        <div className="row g-3">
            <aside className="col-md-3">
                <div className="list-group">
                    {stores.map((store) => (
                        <button key={store.id} type="button" data-id={store.id} onClick={handleChooseRoom}
                            className={`list-group-item list-group-item-action ${store.id === roomId ? "active" : ""}`}>
                            {store.name}
                        </button>
                    ))}
                </div>
            </aside>
            <section className="col-md-9">
                {room ? <ChatRoom key={room.id} room={room} user={user} /> : <p className="text-muted">Escolha uma loja para entrar na sala.</p>}
            </section>
        </div>
    )
}

function ChatRoom({ room, user }: { room: Store; user: User }) {
    const history = useAxios<Message[]>(`messages:${room.id}`, (signal) => listStoreMessagesApi(room.id, signal))
    const [lines, setLines] = useState<ChatLine[]>([])
    const [online, setOnline] = useState<OnlineUser[]>([])
    const [typing, setTyping] = useState<Record<number, { name: string; until: number }>>({})
    const [text, setText] = useState("")
    const [isConnected, setIsConnected] = useState(false)
    const [roomError, setRoomError] = useState("")
    const socketRef = useRef<ChatSocket | null>(null)
    const listRef = useRef<HTMLDivElement>(null)
    const lastTypingRef = useRef(0)

    // Abre o túnel com o cookie (withCredentials) e entra na sala; a limpeza desconecta
    useEffect(() => {
        const socket: ChatSocket = io({ transports: ["websocket"], withCredentials: true })
        socketRef.current = socket

        const handleConnect = () => {
            setIsConnected(true)
            setRoomError("")
            socket.emit("chat:join", { roomId: room.id })
        }
        const handleDisconnect = () => setIsConnected(false)
        const handleConnectError = (err: Error) => setRoomError(`Não foi possível conectar: ${err.message}`)
        const handleMessage: ServerToClientEvents["chat:message"] = (message) => {
            setLines((current) => [...current, message])
            setTyping(({ [message.userId]: _removed, ...rest }) => rest)
        }
        const handleOnline: ServerToClientEvents["chat:online"] = ({ users }) => setOnline(users)
        const handleTyping: ServerToClientEvents["chat:typing"] = ({ userId, name }) => {
            if (userId === user.id) {
                return
            }
            setTyping((current) => ({ ...current, [userId]: { name, until: Date.now() + TYPING_SHOW_MS } }))
        }
        const handleError: ServerToClientEvents["chat:error"] = ({ error }) => setRoomError(error)

        socket.on("connect", handleConnect)
        socket.on("disconnect", handleDisconnect)
        socket.on("connect_error", handleConnectError)
        socket.on("chat:message", handleMessage)
        socket.on("chat:online", handleOnline)
        socket.on("chat:typing", handleTyping)
        socket.on("chat:error", handleError)

        return () => {
            socket.removeAllListeners()
            socket.disconnect()
            socketRef.current = null
        }
    }, [room.id, user.id])

    // "digitando..." some sozinho depois de 3 s sem aviso novo
    useEffect(() => {
        const timer = setInterval(() => {
            const now = Date.now()
            setTyping((current) => {
                const alive = Object.entries(current).filter(([, entry]) => entry.until > now)
                return alive.length === Object.keys(current).length ? current : Object.fromEntries(alive)
            })
        }, 500)
        return () => clearInterval(timer)
    }, [])

    const feed = [...(history.data ?? []), ...lines]

    // Rola só a caixa do chat até a última mensagem
    useEffect(() => {
        listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" })
    }, [feed.length])

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        setText(event.target.value)
        const now = Date.now()
        // Avisa que está digitando no máximo a cada 1,5 s (não manda um evento por tecla)
        if (now - lastTypingRef.current > TYPING_SEND_MS) {
            lastTypingRef.current = now
            socketRef.current?.emit("chat:typing", { roomId: room.id })
        }
    }

    const handleSend = (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const trimmed = text.trim()
        if (!trimmed || !isConnected) {
            return
        }
        // A mensagem só aparece quando VOLTA do exchange (a mesma cópia que todos recebem)
        socketRef.current?.emit("chat:message", { roomId: room.id, text: trimmed })
        setText("")
        lastTypingRef.current = 0
    }

    const typingNames = Object.values(typing).map((entry) => entry.name)

    return (
        <div className="row g-3">
            <div className="col-lg-8">
                <div className="card">
                    <div className="card-header d-flex justify-content-between align-items-center">
                        <strong>Sala · {room.name}</strong>
                        <span className={`badge ${isConnected ? "text-bg-success" : "text-bg-secondary"}`}>{isConnected ? "conectado" : "conectando..."}</span>
                    </div>
                    <div ref={listRef} className="card-body chat-box">
                        <Status isLoading={history.isLoading} error={history.error} onRetry={history.refetch} />
                        {roomError && <div className="alert alert-warning">{roomError}</div>}
                        {!history.isLoading && feed.length === 0 && <p className="text-muted">Nenhuma mensagem ainda. Escreva a primeira.</p>}
                        {feed.map((line) => {
                            const isMine = line.userId === user.id
                            return (
                                <div key={`${line.sentAt}-${line.userId}-${line.text}`} className={`d-flex flex-column mb-2 ${isMine ? "align-items-end" : "align-items-start"}`}>
                                    <small className="text-muted">{isMine ? "você" : line.name} · {formatTime(line.sentAt)}</small>
                                    <span className={`rounded-3 px-3 py-2 ${isMine ? "bg-primary text-white" : "bg-light border"}`} style={{ maxWidth: "75%", whiteSpace: "pre-wrap" }}>{line.text}</span>
                                </div>
                            )
                        })}
                    </div>
                    <div className="px-3 small text-muted" style={{ minHeight: 22 }}>
                        {typingNames.length > 0 && `${typingNames.join(", ")} ${typingNames.length > 1 ? "estão" : "está"} digitando…`}
                    </div>
                    <form className="card-footer d-flex gap-2" onSubmit={handleSend}>
                        <input className="form-control" value={text} onChange={handleChange} placeholder="Digite uma mensagem" maxLength={500} autoFocus />
                        <button className="btn btn-primary" type="submit" disabled={!isConnected || !text.trim()}>Enviar</button>
                    </form>
                </div>
            </div>
            <div className="col-lg-4">
                <div className="card">
                    <div className="card-header"><strong>Online na sala ({online.length})</strong></div>
                    <ul className="list-group list-group-flush">
                        {online.length === 0 && <li className="list-group-item text-muted">Ninguém por aqui ainda.</li>}
                        {online.map((person) => <li key={person.id} className="list-group-item">🟢 {person.name}{person.id === user.id ? " (você)" : ""}</li>)}
                    </ul>
                </div>
            </div>
        </div>
    )
}

mount(<Page active="chat" title="Chat das lojas">{(user) => <Chat user={user} />}</Page>)
