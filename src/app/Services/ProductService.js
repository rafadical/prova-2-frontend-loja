import fs from 'node:fs/promises'
import path from 'node:path'
import ProductModel from '../Models/ProductModel.js'
import UserModel from '../Models/UserModel.js'
import CacheService from './CacheService.js'
import SyncElasticJob from '../Jobs/SyncElasticJob.js'
import ProductElasticService from './ProductElasticService.js'
import CONSTANTS from '../../bootstrap/config.js'
import { HttpError } from '../../utils/httpError.js'
import { paginate, toPage } from '../../utils/paginate.js'

const ENTITY = 'products'
const IMAGE_DIR = path.join(CONSTANTS.DIR, 'storage', 'products')
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.gif', '.webp']
const IMAGE_MAX_BYTES = 5 * 1024 * 1024
const SELLER = { model: UserModel, as: 'seller', attributes: ['id', 'name'] }

function validate({ name, description, price }) {
    const cleanName = String(name ?? '').trim()
    const cleanPrice = Number(price)
    const errors = []

    if (cleanName.length < 2) {
        errors.push('nome do produto (pelo menos 2 letras)')
    }
    if (!Number.isFinite(cleanPrice) || cleanPrice < 0) {
        errors.push('preço maior ou igual a zero')
    }
    if (errors.length > 0) {
        throw new HttpError(400, `Informe: ${errors.join(', ')}`)
    }

    return {
        name: cleanName.slice(0, 255),
        description: String(description ?? '').trim() || null,
        price: Math.round(cleanPrice * 100) / 100
    }
}

/** Mudou um produto: a listagem em cache fica velha e o índice da busca precisa do novo estado (pelo worker) */
async function changed(id) {
    await CacheService.forget(ENTITY)
    await SyncElasticJob.dispatch('sync-elastic', { id })
}

/** Vitrine: todos os produtos, paginada e com cache-aside */
async function list(pageParams) {
    return CacheService.remember(ENTITY, `page:${pageParams.page}:limit:${pageParams.limit}`, () =>
        paginate(ProductModel, pageParams, { include: [SELLER] })
    )
}

/** Produtos de um id: a busca pega os ids no Elasticsearch e os dados aqui, no Postgres */
async function findByIds(ids) {
    const products = await ProductModel.findAll({ where: { id: ids }, include: [SELLER] })
    const byId = new Map(products.map((product) => [product.id, product.toJSON()]))
    return ids.map((id) => byId.get(id)).filter((product) => product !== undefined)
}

/** Busca: o Elasticsearch decide quem aparece e em que ordem; os dados vêm do Postgres */
async function search(q, pageParams) {
    const term = String(q ?? '').trim()
    if (!term) {
        return toPage(pageParams, 0, [])
    }
    const { total, ids } = await ProductElasticService.searchIds(term.slice(0, 100), pageParams)
    const data = ids.length === 0 ? [] : await findByIds(ids)
    return toPage(pageParams, total, data)
}

async function listMine(userId) {
    const products = await ProductModel.findAll({ where: { id_user: userId }, order: [['id', 'DESC']] })
    return products.map((product) => product.toJSON())
}

/** O dono vem do token: um usuário só enxerga, edita e exclui o que é dele */
async function findMine(userId, id) {
    const product = await ProductModel.findOne({ where: { id, id_user: userId } })
    if (!product) {
        throw new HttpError(404, 'Produto não encontrado entre os seus')
    }
    return product
}

async function createMine(userId, body) {
    const product = await ProductModel.create({ ...validate(body), id_user: userId })
    await changed(product.id)
    return product.toJSON()
}

async function updateMine(userId, id, body) {
    const product = await findMine(userId, id)
    await product.update(validate(body))
    await changed(product.id)
    return product.toJSON()
}

async function removeMine(userId, id) {
    const product = await findMine(userId, id)
    await product.destroy()
    await removeFile(product.picture)
    await changed(product.id)
}

async function removeFile(fileName) {
    if (!fileName) {
        return
    }
    await fs.rm(path.join(IMAGE_DIR, fileName), { force: true })
}

/** Upload: valida extensão e tamanho, grava em disco (volume) e guarda só o nome no banco */
async function savePicture(userId, id, image) {
    if (!image || Array.isArray(image)) {
        throw new HttpError(400, 'Envie um arquivo no campo image')
    }

    const extension = path.extname(image.name).toLowerCase()
    if (!IMAGE_EXTENSIONS.includes(extension)) {
        throw new HttpError(400, `Extensão inválida. Aceitas: ${IMAGE_EXTENSIONS.join(', ')}`)
    }
    if (image.size > IMAGE_MAX_BYTES) {
        throw new HttpError(400, 'A imagem pode ter no máximo 5 MB')
    }

    const product = await findMine(userId, id)
    const fileName = `${product.id}_${Date.now()}${extension}`

    await fs.mkdir(IMAGE_DIR, { recursive: true })
    await image.mv(path.join(IMAGE_DIR, fileName))
    await removeFile(product.picture)
    await product.update({ picture: fileName })
    await changed(product.id)

    return product.toJSON()
}

/** Caminho da imagem no disco, para o Controller devolver o arquivo */
async function picturePath(id) {
    const product = await ProductModel.findByPk(id)
    if (!product?.picture) {
        throw new HttpError(404, 'Produto sem imagem')
    }
    return path.join(IMAGE_DIR, product.picture)
}

async function count() {
    return ProductModel.count()
}

export default { list, findByIds, search, listMine, createMine, updateMine, removeMine, savePicture, picturePath, count }
