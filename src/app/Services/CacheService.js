import redis from '../../database/connections/redis.js'
import { cacheHits, cacheMisses } from '../../utils/metrics.js'

const TTL_SECONDS = 60

/**
 * Cache-aside: pergunta ao Redis; se não tem (MISS), executa a consulta, grava com TTL e devolve.
 * entity é o prefixo das chaves (products, stores): é por ele que a invalidação apaga todas as páginas.
 */
async function remember(entity, key, load) {
    const fullKey = `cache:${entity}:${key}`
    const cached = await redis.get(fullKey)

    if (cached) {
        cacheHits.inc({ entity })
        return { data: JSON.parse(cached), isHit: true }
    }

    const data = await load()
    await redis.set(fullKey, JSON.stringify(data), TTL_SECONDS)
    cacheMisses.inc({ entity })

    return { data, isHit: false }
}

/** Todo POST, PUT e DELETE da entidade chama isto: a próxima listagem é MISS e já vem atualizada */
async function forget(entity) {
    await redis.delByPrefix(`cache:${entity}:`)
}

export default { TTL_SECONDS, remember, forget }
