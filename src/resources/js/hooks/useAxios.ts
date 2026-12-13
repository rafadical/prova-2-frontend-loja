import { useEffect, useRef, useState } from "react"
import { isCancel } from "axios"
import { getErrorMessage } from "../utils/getErrorMessage"

type UseAxiosResult<T> = {
    data: T | null
    error: string
    isLoading: boolean
    refetch: () => void
    setData: (data: T) => void
}

/**
 * Hook genérico (Aula 09): roda uma função de resources/js/api e guarda os três estados.
 * key === null: fica parado. Mudou a key: cancela a requisição anterior (AbortController) e busca de novo.
 * A função fica numa ref para não entrar nas dependências do efeito.
 */
export function useAxios<T>(key: string | null, load: (signal: AbortSignal) => Promise<T>): UseAxiosResult<T> {
    const [data, setData] = useState<T | null>(null)
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(key !== null)
    const [attempt, setAttempt] = useState(0)
    const loadRef = useRef(load)

    useEffect(() => {
        loadRef.current = load
    })

    useEffect(() => {
        if (key === null) {
            setIsLoading(false)
            return
        }

        const controller = new AbortController()

        const run = async () => {
            setIsLoading(true)
            setError("")
            try {
                setData(await loadRef.current(controller.signal))
            } catch (err) {
                if (isCancel(err)) {
                    return
                }
                setError(getErrorMessage(err, "Não foi possível carregar os dados"))
            }
            setIsLoading(false)
        }

        run()

        return () => controller.abort()
    }, [key, attempt])

    const refetch = () => setAttempt((current) => current + 1)

    return { data, error, isLoading, refetch, setData }
}
