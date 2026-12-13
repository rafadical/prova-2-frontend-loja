const COOKIE = "auth_token"

// O token vive SÓ no cookie (nada de localStorage): o navegador manda sozinho em cada requisição
export const saveToken = (token: string, maxAgeSeconds: number): void => {
    document.cookie = `${COOKIE}=${token}; path=/; max-age=${maxAgeSeconds}; SameSite=Strict`
}

export const clearToken = (): void => {
    document.cookie = `${COOKIE}=; path=/; max-age=0; SameSite=Strict`
}

export const hasToken = (): boolean => document.cookie.split(";").some((part) => part.trim().startsWith(`${COOKIE}=`))

export const goToLogin = (): void => {
    clearToken()
    window.location.href = "/login"
}
