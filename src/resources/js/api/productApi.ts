import clientApi from "./_clientApi"
import { createCrudApi } from "./createCrudApi"
import type { Paginated, Product, ProductInput } from "../types/models"

// GET /api/products (vitrine paginada, com X-Cache)
export const productApi = createCrudApi<Product, ProductInput>("products")

// CRUD de /api/me/products: só os produtos do usuário do cookie
export const myProductApi = createCrudApi<Product, ProductInput>("me/products")

// GET /api/me/products (lista sem paginação)
export const listMyProductsApi = async (signal?: AbortSignal): Promise<Product[]> => {
    const { data } = await clientApi.get<Product[]>("/me/products", { signal })
    return data
}

// POST /api/me/products/:id/image (multipart/form-data)
export const uploadProductImageApi = async (id: number, file: File): Promise<Product> => {
    const form = new FormData()
    form.append("image", file)
    const { data } = await clientApi.post<Product>(`/me/products/${id}/image`, form)
    return data
}

// GET /api/products/:id/image: a rota exige o cookie, então vem como blob e vira uma URL local
export const getProductImageApi = async (id: number, signal?: AbortSignal): Promise<Blob> => {
    const { data } = await clientApi.get<Blob>(`/products/${id}/image`, { responseType: "blob", signal })
    return data
}

// GET /api/search/products?q=
export const searchProductsApi = async (q: string, page: number, signal?: AbortSignal): Promise<Paginated<Product>> => {
    const { data } = await clientApi.get<Paginated<Product>>("/search/products", { params: { q, page, limit: 10 }, signal })
    return data
}
