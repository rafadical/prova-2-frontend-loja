import clientApi from "./_clientApi"
import { createCrudApi } from "./createCrudApi"
import type { Message, Store, StoreInput } from "../types/models"

// CRUD de /api/stores (com X-Cache na listagem)
export const storeApi = createCrudApi<Store, StoreInput>("stores")

// GET /api/me/stores: as lojas que eu sigo (a N×N)
export const listMyStoresApi = async (signal?: AbortSignal): Promise<Store[]> => {
    const { data } = await clientApi.get<Store[]>("/me/stores", { signal })
    return data
}

// POST /api/me/stores { storeIds }: associa
export const followStoresApi = async (storeIds: number[]): Promise<Store[]> => {
    const { data } = await clientApi.post<Store[]>("/me/stores", { storeIds })
    return data
}

// DELETE /api/me/stores/:id: desassocia
export const unfollowStoreApi = async (storeId: number): Promise<Store[]> => {
    const { data } = await clientApi.delete<Store[]>(`/me/stores/${storeId}`)
    return data
}

// GET /api/stores/:id/messages: histórico do chat da loja
export const listStoreMessagesApi = async (storeId: number, signal?: AbortSignal): Promise<Message[]> => {
    const { data } = await clientApi.get<Message[]>(`/stores/${storeId}/messages`, { signal })
    return data
}
