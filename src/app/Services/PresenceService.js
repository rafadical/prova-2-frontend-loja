import redis from '../../database/connections/redis.js'

/**
 * Quem está online em cada sala, guardado no Redis (um hash por sala: socket → nome).
 * Fica fora da memória do processo: com 2 ou 3 réplicas do websocket, todas enxergam a mesma lista.
 * shortcut: réplica que morre sem disconnect deixa nomes velhos até a sala ser limpa; um TTL por entrada resolveria
 */
const key = (roomId) => `presence:store:${roomId}`

async function join(roomId, socketId, user) {
    await redis.hSet(key(roomId), socketId, JSON.stringify(user))
    return list(roomId)
}

async function leave(roomId, socketId) {
    await redis.hDel(key(roomId), socketId)
    return list(roomId)
}

/** Lista sem repetir o usuário que abriu duas abas */
async function list(roomId) {
    const entries = Object.values(await redis.hGetAll(key(roomId))).map((value) => JSON.parse(value))
    const byId = new Map(entries.map((user) => [user.id, user]))
    return [...byId.values()]
}

export default { join, leave, list }
