import { useEffect, useState } from "react"
import { isCancel } from "axios"
import { getProductImageApi } from "../api/productApi"

/** Baixa a imagem do produto como blob (a rota exige o cookie) e devolve uma URL local; a limpeza revoga a URL */
export function useProductImage(productId: number, picture: string | null): string | null {
    const [url, setUrl] = useState<string | null>(null)

    useEffect(() => {
        if (!picture) {
            setUrl(null)
            return
        }

        const controller = new AbortController()
        const created = { url: "" }

        const run = async () => {
            try {
                const blob = await getProductImageApi(productId, controller.signal)
                created.url = URL.createObjectURL(blob)
                setUrl(created.url)
            } catch (err) {
                if (!isCancel(err)) {
                    setUrl(null)
                }
            }
        }

        run()

        return () => {
            controller.abort()
            if (created.url) {
                URL.revokeObjectURL(created.url)
            }
        }
    }, [productId, picture])

    return url
}
