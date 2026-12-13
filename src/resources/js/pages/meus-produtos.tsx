import { useState } from "react"
import type { MouseEvent } from "react"
import { listMyProductsApi, myProductApi } from "../api/productApi"
import { useAxios } from "../hooks/useAxios"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { ProductForm } from "../components/ProductForm"
import { ProductImage } from "../components/ProductImage"
import { formatPrice } from "../utils/format"
import { getErrorMessage } from "../utils/getErrorMessage"
import { mount } from "../utils/mount"
import type { Product, ProductInput } from "../types/models"

const EMPTY: ProductInput = { name: "", description: null, price: 0 }

// Transforma o erro do Axios em Error com a mensagem da API (o formulário mostra o texto)
const rethrow = (err: unknown): never => {
    throw new Error(getErrorMessage(err, "Não foi possível salvar"))
}

// V5 · Meus produtos: lista, cria, edita e exclui o que pertence ao usuário do cookie (/me/products)
function MyProducts() {
    const { data: products, error, isLoading, refetch, setData } = useAxios<Product[]>("my-products", listMyProductsApi)
    const [editingId, setEditingId] = useState(0)
    const [actionError, setActionError] = useState("")
    const list = products ?? []

    const handleCreate = async (input: ProductInput) => {
        const created = await myProductApi.create(input).catch(rethrow)
        setData([created, ...list])
    }

    const handleUpdate = async (input: ProductInput) => {
        const updated = await myProductApi.update(editingId, input).catch(rethrow)
        setData(list.map((product) => (product.id === updated.id ? updated : product)))
        setEditingId(0)
    }

    const handleEdit = (event: MouseEvent<HTMLButtonElement>) => setEditingId(Number(event.currentTarget.dataset.id))
    const handleCancelEdit = () => setEditingId(0)

    const handleDelete = async (event: MouseEvent<HTMLButtonElement>) => {
        const id = Number(event.currentTarget.dataset.id)
        if (!window.confirm("Excluir este produto?")) {
            return
        }
        setActionError("")
        try {
            await myProductApi.remove(id)
            setData(list.filter((product) => product.id !== id))
        } catch (err) {
            setActionError(getErrorMessage(err, "Não foi possível excluir"))
        }
    }

    return (
        <>
            <section className="card card-body mb-4">
                <h2 className="h6">Novo produto</h2>
                <ProductForm initial={EMPTY} submitLabel="Criar" onSubmit={handleCreate} />
            </section>

            <Status isLoading={isLoading} error={error} onRetry={refetch} />
            {actionError && <div className="alert alert-danger">{actionError}</div>}
            {products && list.length === 0 && <p className="text-muted">Você ainda não tem produtos.</p>}

            <ul className="list-group">
                {list.map((product) => (
                    <li key={product.id} className="list-group-item">
                        {editingId === product.id
                            ? <ProductForm initial={product} submitLabel="Salvar" onSubmit={handleUpdate} onCancel={handleCancelEdit} />
                            : (
                                <div className="d-flex align-items-center gap-3">
                                    <ProductImage productId={product.id} picture={product.picture} size={56} />
                                    <div className="flex-grow-1">
                                        <strong>{product.name}</strong> · {formatPrice(product.price)}
                                        <div className="small text-muted">{product.description ?? "sem descrição"}</div>
                                    </div>
                                    <button type="button" className="btn btn-outline-primary btn-sm" data-id={product.id} onClick={handleEdit}>Editar</button>
                                    <button type="button" className="btn btn-outline-danger btn-sm" data-id={product.id} onClick={handleDelete}>Excluir</button>
                                </div>
                            )}
                    </li>
                ))}
            </ul>
        </>
    )
}

mount(<Page active="meus-produtos" title="Meus produtos">{() => <MyProducts />}</Page>)
