import clientApi from "./_clientApi"
import type { User, UserUpdate } from "../types/models"

// GET /api/me: quem sou eu vem do cookie
export const getMeApi = async (signal?: AbortSignal): Promise<User> => {
    const { data } = await clientApi.get<User>("/me", { signal })
    return data
}

// PUT /api/me
export const updateMeApi = async (body: UserUpdate): Promise<User> => {
    const { data } = await clientApi.put<User>("/me", body)
    return data
}
