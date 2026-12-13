const MAX_LIMIT = 50

/** Lê ?page= e ?limit= com valores padrão e teto */
export function pageParams(query = {}) {
    const page = Math.max(1, Number(query.page) || 1)
    const limit = Math.min(MAX_LIMIT, Math.max(1, Number(query.limit) || 10))
    return { page, limit }
}

/** Monta a resposta paginada do curso: { page, limit, total, next, data } */
export function toPage({ page, limit }, total, data) {
    const next = page * limit < total ? page + 1 : null
    return { page, limit, total, next, data }
}

/** findAndCountAll de um Model já no formato paginado */
export async function paginate(Model, { page, limit }, options = {}) {
    const { rows, count } = await Model.findAndCountAll({
        order: [['id', 'DESC']],
        ...options,
        limit,
        offset: (page - 1) * limit,
        distinct: true
    })
    return toPage({ page, limit }, count, rows.map((row) => row.toJSON()))
}
