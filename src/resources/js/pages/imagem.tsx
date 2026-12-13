import { useEffect, useRef, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { listMyProductsApi, uploadProductImageApi } from "../api/productApi"
import { useAxios } from "../hooks/useAxios"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { ProductImage } from "../components/ProductImage"
import { getErrorMessage } from "../utils/getErrorMessage"
import { mount } from "../utils/mount"
import type { Product } from "../types/models"

const EXTENSIONS = ["jpg", "jpeg", "png", "gif", "webp"]
const MAX_BYTES = 5 * 1024 * 1024

const extensionOf = (name: string): string => name.split(".").pop()?.toLowerCase() ?? ""

// V4 · Upload de imagem: escolhe o produto e o arquivo, vê o preview, envia e mostra a imagem que a API devolve
function ImageUpload() {
    const { data: products, error: loadError, isLoading, refetch, setData } = useAxios<Product[]>("my-products", listMyProductsApi)
    const [productId, setProductId] = useState(0)
    const [file, setFile] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isSending, setIsSending] = useState(false)
    const fileRef = useRef<HTMLInputElement>(null)

    const selected = products?.find((product) => product.id === productId) ?? products?.[0] ?? null

    // O preview é uma URL local do arquivo escolhido; a limpeza libera a memória
    useEffect(() => {
        if (!file) {
            setPreview(null)
            return
        }
        const url = URL.createObjectURL(file)
        setPreview(url)
        return () => URL.revokeObjectURL(url)
    }, [file])

    const clearFile = () => {
        setFile(null)
        if (fileRef.current) {
            fileRef.current.value = ""
        }
    }

    const handleSelectProduct = (event: ChangeEvent<HTMLSelectElement>) => {
        setProductId(Number(event.target.value))
        setSuccess("")
        clearFile()
    }

    const handleChooseFile = (event: ChangeEvent<HTMLInputElement>) => {
        const chosen = event.target.files?.[0] ?? null
        setError("")
        setSuccess("")

        if (!chosen) {
            setFile(null)
            return
        }
        if (!EXTENSIONS.includes(extensionOf(chosen.name))) {
            setError(`Extensão inválida. Aceitas: ${EXTENSIONS.join(", ")}`)
            clearFile()
            return
        }
        if (chosen.size > MAX_BYTES) {
            setError("A imagem pode ter no máximo 5 MB")
            clearFile()
            return
        }
        setFile(chosen)
    }

    const handleOpenPicker = () => fileRef.current?.click()

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (!selected || !file) {
            setError("Escolha um produto e uma imagem")
            return
        }

        setIsSending(true)
        setError("")
        try {
            const updated = await uploadProductImageApi(selected.id, file)
            setData((products ?? []).map((product) => (product.id === updated.id ? updated : product)))
            setSuccess("Imagem enviada")
            clearFile()
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível enviar a imagem"))
        }
        setIsSending(false)
    }

    if (isLoading || loadError) {
        return <Status isLoading={isLoading} error={loadError} onRetry={refetch} />
    }

    if (!products || !selected) {
        return <p className="text-muted">Você ainda não tem produtos. Cadastre um em <a href="/meus-produtos">Meus produtos</a>.</p>
    }

    return (
        <form className="card card-body d-flex flex-column gap-3" style={{ maxWidth: 640 }} onSubmit={handleSubmit}>
            <label className="form-label m-0">Produto
                <select className="form-select" value={selected.id} onChange={handleSelectProduct}>
                    {products.map((product) => <option key={product.id} value={product.id}>{product.name}</option>)}
                </select>
            </label>

            <div className="d-flex gap-4 flex-wrap">
                <div>
                    <p className="small text-muted mb-1">Imagem atual (vem da API)</p>
                    <ProductImage productId={selected.id} picture={selected.picture} size={180} />
                </div>
                <div>
                    <p className="small text-muted mb-1">Preview antes de enviar</p>
                    {preview
                        ? <img src={preview} alt="Preview" className="rounded border" style={{ width: 180, height: 180, objectFit: "cover" }} />
                        : <div className="bg-light border rounded d-flex align-items-center justify-content-center text-muted small" style={{ width: 180, height: 180 }}>nenhum arquivo</div>}
                </div>
            </div>

            <input ref={fileRef} type="file" accept=".jpg,.jpeg,.png,.gif,.webp" className="d-none" onChange={handleChooseFile} />
            <div className="d-flex gap-2 align-items-center">
                <button type="button" className="btn btn-outline-primary" onClick={handleOpenPicker}>Escolher arquivo</button>
                <span className="small text-muted">{file?.name ?? "jpg, jpeg, png, gif ou webp, até 5 MB"}</span>
            </div>

            {error && <div className="alert alert-danger m-0">{error}</div>}
            {success && <div className="alert alert-success m-0">{success}</div>}

            <button type="submit" className="btn btn-primary align-self-start" disabled={!file || isSending}>{isSending ? "Enviando..." : "Enviar imagem"}</button>
        </form>
    )
}

mount(<Page active="imagem" title="Foto do produto">{() => <ImageUpload />}</Page>)
