import clientApi from "./_clientApi"
import type { LoginResponse, User, UserCreate } from "../types/models"

// POST /api/login (formulário: URLSearchParams)
export const loginApi = async (email: string, password: string): Promise<LoginResponse> => {
    const { data } = await clientApi.post<LoginResponse>("/login", new URLSearchParams({ email, password }))
    return data
}

// POST /api/users: cadastro público
export const registerApi = async (body: UserCreate): Promise<User> => {
    const { data } = await clientApi.post<User>("/users", body)
    return data
}
