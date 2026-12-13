import clientApi from "./_clientApi"
import type { Cached, CacheStatus, Paginated } from "../types/models"

const readCache = (value: unknown): CacheStatus | null => (value === "HIT" || value === "MISS" ? value : null)

/**
 * Fábrica genérica: o mesmo código tipado atende qualquer entidade com CRUD.
 * T é o Model que a API devolve, TInput é o corpo de criação e edição.
 */
export const createCrudApi = <T extends { id: number }, TInput>(resource: string) => ({
    list: async (page: number, limit: number, signal?: AbortSignal): Promise<Cached<Paginated<T>>> => {
        const response = await clientApi.get<Paginated<T>>(`/${resource}`, { params: { page, limit }, signal })
        return { data: response.data, cache: readCache(response.headers["x-cache"]) }
    },
    create: async (body: TInput): Promise<T> => {
        const { data } = await clientApi.post<T>(`/${resource}`, body)
        return data
    },
    update: async (id: number, body: TInput): Promise<T> => {
        const { data } = await clientApi.put<T>(`/${resource}/${id}`, body)
        return data
    },
    remove: async (id: number): Promise<void> => {
        await clientApi.delete(`/${resource}/${id}`)
    }
})
