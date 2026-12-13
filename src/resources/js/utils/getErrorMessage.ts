import { AxiosError } from "axios"

/** A mensagem que a API mandou em { error }, ou um texto padrão legível */
export const getErrorMessage = (error: unknown, fallback = "Algo deu errado. Tente de novo."): string => {
    if (!(error instanceof AxiosError)) {
        return fallback
    }
    const data: { error?: string } | undefined = error.response?.data
    return data?.error ?? (error.response ? fallback : "Sem conexão com o servidor")
}
