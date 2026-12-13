import FollowService from '../../../Services/FollowService.js'
import MessageService from '../../../Services/MessageService.js'

/** GET /api/stores/:id/messages: histórico da sala; só para quem segue a loja (a mesma regra do chat:join) */
export default async function ListStoreMessagesController(request, response) {
    const storeId = Number(request.params.id)

    if (!(await FollowService.isFollower(request.userId, storeId))) {
        return response.status(403).json({ error: 'Siga a loja para ver o chat dela' })
    }

    const messages = await MessageService.latest(storeId, 50)
    return response.json(messages.reverse())
}
