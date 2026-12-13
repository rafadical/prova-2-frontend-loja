// Um tipo por entidade, com o que a API realmente devolve (campo que pode faltar é T | null)

export type User = {
    id: number
    name: string
    email: string
    created_at: string
    updated_at: string
}

export type Seller = Pick<User, "id" | "name">

export type Product = {
    id: number
    id_user: number
    name: string
    description: string | null
    price: number
    picture: string | null
    created_at: string
    updated_at: string
    seller?: Seller
}

export type Store = {
    id: number
    name: string
    description: string | null
    city: string | null
    created_at: string
    updated_at: string
}

export type Message = {
    id: number
    roomId: number
    store: string | null
    userId: number
    name: string
    text: string
    sentAt: number
}

// Tipos derivados, não reescritos à mão
type Timestamps = "created_at" | "updated_at"

export type UserCreate = Pick<User, "name" | "email"> & { password: string }
export type UserUpdate = Pick<User, "name" | "email"> & Partial<{ password: string }>
export type ProductInput = Pick<Product, "name" | "description" | "price">
export type StoreInput = Omit<Store, "id" | Timestamps>

// Generics da API
export type Paginated<T> = {
    page: number
    limit: number
    total: number
    next: number | null
    data: T[]
}

export type CacheStatus = "HIT" | "MISS"

// Resposta de uma listagem com cache: os dados e o cabeçalho X-Cache
export type Cached<T> = {
    data: T
    cache: CacheStatus | null
}

export type LoginResponse = {
    token: string
    expiresIn: number
}
