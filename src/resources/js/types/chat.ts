import type { Message } from "./models"

export type OnlineUser = { id: number; name: string }

// O que o servidor manda (a volta do exchange, só para quem está na sala)
export interface ServerToClientEvents {
    "chat:message": (payload: Omit<Message, "id" | "store">) => void
    "chat:online": (payload: { roomId: number; users: OnlineUser[] }) => void
    "chat:typing": (payload: { roomId: number; userId: number; name: string }) => void
    "chat:error": (payload: { roomId: number; error: string }) => void
}

// Os 3 Events que o navegador emite: ninguém manda o próprio id, ele vem do cookie no handshake
export interface ClientToServerEvents {
    "chat:join": (payload: { roomId: number }) => void
    "chat:message": (payload: { roomId: number; text: string }) => void
    "chat:typing": (payload: { roomId: number }) => void
}
