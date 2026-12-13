import { createEvent } from '../../../utils/event.js'
import FollowService from '../../Services/FollowService.js'
import PresenceService from '../../Services/PresenceService.js'

/**
 * chat:join { roomId }: entra na sala da loja. Só entra quem SEGUE a loja (a N×N, conferida pelo Service).
 * Todos da sala recebem a lista de quem está online (chat:online). Não grava nada no banco.
 */
export default createEvent({
    name: 'chat:join',
    handle: async (payload, { socket, notify }) => {
        const roomId = Number(payload?.roomId)
        const { userId, name } = socket.data

        if (!Number.isInteger(roomId) || roomId < 1) {
            return
        }

        if (!(await FollowService.isFollower(userId, roomId))) {
            socket.emit('chat:error', { roomId, error: 'Você precisa seguir esta loja para entrar no chat dela' })
            return
        }

        socket.join(`store:${roomId}`)

        const users = await PresenceService.join(roomId, socket.id, { id: userId, name })
        await notify('chat:online', { roomId, users })
    }
})
