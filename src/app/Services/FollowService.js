import StoreModel from '../Models/StoreModel.js'
import UserStoreModel from '../Models/UserStoreModel.js'
import { HttpError } from '../../utils/httpError.js'

/** A N×N usuário ↔ loja. O usuário vem sempre do token */
async function listStores(userId) {
    const rows = await UserStoreModel.findAll({ where: { id_user: userId }, attributes: ['id_store'] })
    const ids = rows.map((row) => row.id_store)
    const stores = await StoreModel.findAll({ where: { id: ids }, order: [['name', 'ASC']] })
    return stores.map((store) => store.toJSON())
}

/** Associa: recebe o array de ids de lojas e cria as linhas que faltam na pivô */
async function follow(userId, storeIds) {
    if (!Array.isArray(storeIds)) {
        throw new HttpError(400, 'Envie storeIds como um array de ids')
    }

    const ids = [...new Set(storeIds.map(Number).filter((id) => Number.isInteger(id) && id > 0))]
    const existing = await StoreModel.count({ where: { id: ids } })

    if (existing !== ids.length) {
        throw new HttpError(404, 'Alguma das lojas não existe')
    }

    await UserStoreModel.bulkCreate(ids.map((id) => ({ id_user: userId, id_store: id })), { ignoreDuplicates: true })
    return listStores(userId)
}

/** Desassocia uma loja */
async function unfollow(userId, storeId) {
    await UserStoreModel.destroy({ where: { id_user: userId, id_store: storeId } })
    return listStores(userId)
}

/** Quem pode entrar na sala da loja: só quem a segue (o Event chat:join pergunta aqui) */
async function isFollower(userId, storeId) {
    const row = await UserStoreModel.findOne({ where: { id_user: userId, id_store: storeId } })
    return row !== null
}

export default { listStores, follow, unfollow, isFollower }
