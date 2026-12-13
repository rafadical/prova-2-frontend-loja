import elastic from '../../database/connections/elastic.js'
import ProductModel from '../Models/ProductModel.js'
import UserModel from '../Models/UserModel.js'

/**
 * A cópia dos produtos no Elasticsearch (índice "products").
 * O Postgres é a fonte da verdade; o índice só tem o que a busca usa. Nenhum dado sensível entra aqui.
 * Quem chama sync/bulk é SEMPRE o SyncElasticJob (worker da fila sync-elastic).
 */
const INDEX = 'products'

function toDocument(product) {
    return {
        name: product.name,
        description: product.description,
        price: Number(product.price),
        seller: product.seller?.name ?? null
    }
}

/** Lê o estado atual no Postgres e espelha no índice: existe → index; não existe mais → delete */
async function sync(id) {
    const product = await ProductModel.findByPk(id, { include: [{ model: UserModel, as: 'seller', attributes: ['name'] }] })

    if (!product) {
        const { data } = await elastic.delete(`/${INDEX}/_doc/${id}`, { validateStatus: (status) => status === 200 || status === 404 })
        return data.result
    }

    const { data } = await elastic.put(`/${INDEX}/_doc/${id}?refresh=true`, toDocument(product))
    return data.result
}

/**
 * Busca por texto: multi_match nos campos de texto, com fuzziness (aceita erro de digitação).
 * Devolve só os ids e o total; quem chama completa os dados no Postgres.
 */
async function searchIds(q, { page, limit }) {
    const response = await elastic.post(`/${INDEX}/_search`, {
        _source: false,
        from: (page - 1) * limit,
        size: limit,
        track_total_hits: true,
        query: {
            multi_match: {
                query: q,
                fields: ['name^3', 'description', 'seller'],
                fuzziness: 'AUTO',
                operator: 'and' // todas as palavras precisam aparecer (cada uma com tolerância a erro)
            }
        }
    }, { validateStatus: (status) => status === 200 || status === 404 })

    // Índice ainda não existe (nenhum produto foi indexado): nenhum resultado, não é erro
    if (response.status === 404) {
        return { total: 0, ids: [] }
    }

    return {
        total: response.data.hits.total.value,
        ids: response.data.hits.hits.map((hit) => Number(hit._id))
    }
}

export default { INDEX, toDocument, sync, searchIds }
