import { createEvent } from '../../../utils/event.js'
import SaveMessageJob from '../../Jobs/SaveMessageJob.js'

/**
 * chat:message { roomId, text }: publica no exchange (todos da sala veem na hora) e entrega o
 * SaveMessageJob à fila save-message. O Event NÃO grava no banco: quem grava é o worker.
 */
export default createEvent({
    name: 'chat:message',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const text = String(payload?.text ?? '').trim().slice(0, 500)
        const { userId, name } = socket.data

        // Só fala na sala quem entrou nela pelo chat:join (que conferiu a N×N)
        if (!text || !socket.rooms.has(`store:${roomId}`)) {
            return
        }

        const message = { roomId, userId, name, text, sentAt: Date.now() }

        await notify('chat:message', message)
        await SaveMessageJob.dispatch('save-message', { roomId, userId, text, sentAt: message.sentAt })
    }
})
