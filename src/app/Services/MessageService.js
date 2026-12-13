import MessageModel from '../Models/MessageModel.js'
import StoreModel from '../Models/StoreModel.js'
import UserModel from '../Models/UserModel.js'

/** Gravar: chamado só pelo SaveMessageJob, no worker da fila save-message */
async function save({ roomId, userId, text, sentAt }) {
    return MessageModel.create({ id_store: roomId, id_user: userId, text, created_at: new Date(sentAt) })
}

/** Últimas mensagens de uma sala (loja), da mais nova para a mais antiga */
async function latest(storeId, limit = 20) {
    const messages = await MessageModel.findAll({
        where: { id_store: storeId },
        order: [['created_at', 'DESC'], ['id', 'DESC']],
        limit,
        include: [
            { model: UserModel, as: 'author', attributes: ['id', 'name'] },
            { model: StoreModel, as: 'store', attributes: ['id', 'name'] }
        ]
    })

    return messages.map((message) => ({
        id: message.id,
        roomId: message.id_store,
        store: message.store?.name ?? null,
        userId: message.id_user,
        name: message.author?.name ?? 'usuário removido',
        text: message.text,
        sentAt: new Date(message.created_at).getTime()
    }))
}

export default { save, latest }
