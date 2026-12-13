import StoreModel from '../Models/StoreModel.js'
import CacheService from './CacheService.js'
import { HttpError } from '../../utils/httpError.js'
import { paginate } from '../../utils/paginate.js'

const ENTITY = 'stores'

function validate({ name, description, city }) {
    const cleanName = String(name ?? '').trim()
    if (cleanName.length < 2) {
        throw new HttpError(400, 'Informe o nome da loja (pelo menos 2 letras)')
    }
    return {
        name: cleanName.slice(0, 255),
        description: String(description ?? '').trim() || null,
        city: String(city ?? '').trim().slice(0, 100) || null
    }
}

/** Listagem paginada com cache-aside (isHit vira o cabeçalho X-Cache) */
async function list(pageParams) {
    return CacheService.remember(ENTITY, `page:${pageParams.page}:limit:${pageParams.limit}`, () =>
        paginate(StoreModel, pageParams, { order: [['name', 'ASC']] })
    )
}

async function find(id) {
    const store = await StoreModel.findByPk(id)
    if (!store) {
        throw new HttpError(404, 'Loja não encontrada')
    }
    return store
}

async function create(body) {
    const store = await StoreModel.create(validate(body))
    await CacheService.forget(ENTITY)
    return store.toJSON()
}

async function update(id, body) {
    const store = await find(id)
    await store.update(validate(body))
    await CacheService.forget(ENTITY)
    return store.toJSON()
}

async function remove(id) {
    const store = await find(id)
    await store.destroy()
    await CacheService.forget(ENTITY)
}

export default { list, find, create, update, remove }
