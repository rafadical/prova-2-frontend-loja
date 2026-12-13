import { createEvent } from '../../../utils/event.js'

// Efêmero: não grava nada, só avisa a sala; quem digita vem do token, não do payload
export default createEvent({
    name: 'chat:typing',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)

        if (!socket.rooms.has(`store:${roomId}`)) {
            return
        }

        await notify('chat:typing', { roomId, userId: socket.data.userId, name: socket.data.name })
    }
})
