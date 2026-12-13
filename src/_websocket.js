import { Command } from 'commander'
import { createServer } from 'node:http'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Server } from 'socket.io'
import app from './bootstrap/app.js'
import loadEvents from './utils/loadEvents.js'
import rabbit from './database/connections/rabbit.js'
import UserService from './app/Services/UserService.js'
import PresenceService from './app/Services/PresenceService.js'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

const program = new Command()

program
    .name('websocket')
    .description('Servidor WebSocket: segura as conexões e distribui os eventos pelo RabbitMQ')
    .option('--exchange <exchange>', 'Nome do exchange fanout que este servidor assina')
    .option('--port <port>', 'Porta do servidor WebSocket')
    .parse(process.argv)

const options = program.opts()
const exchange = options.exchange || 'notifications'
const port = Number(options.port || 3001)

app()

/** O entrypoint não conhece nenhum Event: o loader varre app/Events */
const events = await loadEvents(path.join(__dirname, 'app', 'Events'))

const httpServer = createServer()
const io = new Server(httpServer, { serveClient: false })

await rabbit.connect()

/** O Event só enxerga "notify": publica no exchange; quem entrega na tela é a volta da fila dinâmica */
const notify = (event, payload) => rabbit.notify(exchange, event, payload)

const readCookie = (header, name) => String(header ?? '')
    .split(';')
    .map((part) => part.trim())
    .find((part) => part.startsWith(`${name}=`))
    ?.slice(name.length + 1)

/** Handshake: só abre com o JWT do cookie auth_token; o userId fica no socket, o cliente nunca diz quem é */
io.use(async (socket, next) => {
    try {
        const userId = UserService.verifyToken(readCookie(socket.handshake.headers.cookie, 'auth_token'))
        const user = await UserService.findById(userId)
        socket.data.userId = user.id
        socket.data.name = user.name
        return next()
    } catch (error) {
        return next(new Error(error.message))
    }
})

io.on('connection', (socket) => {
    console.log(`Conectado: ${socket.id} (usuário ${socket.data.userId})`)

    for (const event of Object.values(events)) {
        socket.on(event.name, (payload) => {
            event.handle(payload, { socket, notify }).catch((error) => {
                console.error(`Erro no Event ${event.name}:`, error)
            })
        })
    }

    /** Saiu: tira o socket da presença de cada sala em que estava e avisa a sala */
    socket.on('disconnecting', async () => {
        const roomIds = [...socket.rooms].filter((room) => room.startsWith('store:')).map((room) => Number(room.slice(6)))

        for (const roomId of roomIds) {
            const users = await PresenceService.leave(roomId, socket.id)
            await notify('chat:online', { roomId, users })
        }
    })
})

/** Volta do exchange: a fila dinâmica DESTE servidor entrega só aos sockets dele que estão na sala */
await rabbit.subscribe(exchange, (event, payload) => {
    io.to(`store:${payload.roomId}`).emit(event, payload)
})

const shutdown = async () => {
    io.close()
    await rabbit.close()
    process.exit(0)
}

process.on('SIGINT', shutdown)
process.on('SIGTERM', shutdown)

httpServer.listen(port, () => {
    console.log(`Websocket na porta ${port} com ${Object.keys(events).length} Events. Exchange: ${exchange}`)
})
