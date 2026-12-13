import axios from "axios"
import { goToLogin } from "../utils/auth"

// O ÚNICO cliente: /api passa pelo Nginx até o Node, e o cookie auth_token vai junto (withCredentials)
const clientApi = axios.create({
    baseURL: "/api",
    withCredentials: true
})

// Qualquer 401 (token ausente, inválido ou expirado) apaga o cookie e volta ao login. No próprio login, o 401 é "senha errada"
clientApi.interceptors.response.use(undefined, (error) => {
    const isLoginRequest = error.config?.url === "/login"
    if (error.response?.status === 401 && !isLoginRequest) {
        goToLogin()
    }
    return Promise.reject(error)
})

export default clientApi
