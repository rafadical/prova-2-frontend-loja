import { useState } from "react"
import type { ChangeEvent, FormEvent, MouseEvent } from "react"
import { storeApi } from "../api/storeApi"
import { useAxios } from "../hooks/useAxios"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { Pagination } from "../components/Pagination"
import { CacheBadge } from "../components/CacheBadge"
import { getErrorMessage } from "../utils/getErrorMessage"
import { mount } from "../utils/mount"
import type { Cached, Paginated, Store, StoreInput } from "../types/models"

const EMPTY = { name: "", description: "", city: "" }
const LIMIT = 5

// V6 · Lojas: CRUD completo da terceira entidade, com o mesmo hook, a mesma paginação e o mesmo createCrudApi
function Stores() {
    const [page, setPage] = useState(1)
    const { data, error, isLoading, refetch } = useAxios<Cached<Paginated<Store>>>(`stores:${page}`, (signal) => storeApi.list(page, LIMIT, signal))
    const [form, setForm] = useState(EMPTY)
    const [editingId, setEditingId] = useState(0)
    const [formError, setFormError] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const resetForm = () => {
        setForm(EMPTY)
        setEditingId(0)
        setFormError("")
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        if (form.name.trim().length < 2) {
            setFormError("Informe o nome da loja")
            return
        }

        const input: StoreInput = { name: form.name.trim(), description: form.description.trim() || null, city: form.city.trim() || null }
        setIsSaving(true)
        try {
            const save = editingId ? storeApi.update(editingId, input) : storeApi.create(input)
            await save
            resetForm()
            refetch()
        } catch (err) {
            setFormError(getErrorMessage(err, "Não foi possível salvar a loja"))
        }
        setIsSaving(false)
    }

    const handleEdit = (event: MouseEvent<HTMLButtonElement>) => {
        const store = data?.data.data.find((item) => item.id === Number(event.currentTarget.dataset.id))
        if (!store) {
            return
        }
        setEditingId(store.id)
        setForm({ name: store.name, description: store.description ?? "", city: store.city ?? "" })
        setFormError("")
    }

    const handleDelete = async (event: MouseEvent<HTMLButtonElement>) => {
        const id = Number(event.currentTarget.dataset.id)
        if (!window.confirm("Excluir esta loja? O chat e os seguidores dela também somem.")) {
            return
        }
        try {
            await storeApi.remove(id)
            refetch()
        } catch (err) {
            setFormError(getErrorMessage(err, "Não foi possível excluir"))
        }
    }

    return (
        <>
            <form className="card card-body mb-4 row g-2 flex-row" onSubmit={handleSubmit} noValidate>
                <h2 className="h6 col-12">{editingId ? `Editando a loja #${editingId}` : "Nova loja"}</h2>
                <div className="col-md-3"><input name="name" className="form-control" placeholder="Nome" value={form.name} onChange={handleChange} /></div>
                <div className="col-md-4"><input name="description" className="form-control" placeholder="Descrição" value={form.description} onChange={handleChange} /></div>
                <div className="col-md-3"><input name="city" className="form-control" placeholder="Cidade" value={form.city} onChange={handleChange} /></div>
                <div className="col-md-2 d-flex gap-1">
                    <button type="submit" className="btn btn-primary" disabled={isSaving}>{editingId ? "Salvar" : "Criar"}</button>
                    {editingId > 0 && <button type="button" className="btn btn-outline-secondary" onClick={resetForm}>Cancelar</button>}
                </div>
                {formError && <div className="col-12"><div className="alert alert-danger py-2 m-0">{formError}</div></div>}
            </form>

            <div className="mb-2"><CacheBadge cache={data?.cache ?? null} /></div>
            <Status isLoading={isLoading} error={error} onRetry={refetch} />

            {data && !isLoading && (
                <>
                    <ul className="list-group">
                        {data.data.data.map((store) => (
                            <li key={store.id} className="list-group-item d-flex align-items-center gap-3">
                                <div className="flex-grow-1">
                                    <strong>{store.name}</strong> <span className="text-muted small">· {store.city ?? "sem cidade"}</span>
                                    <div className="small text-muted">{store.description ?? ""}</div>
                                </div>
                                <button type="button" className="btn btn-outline-primary btn-sm" data-id={store.id} onClick={handleEdit}>Editar</button>
                                <button type="button" className="btn btn-outline-danger btn-sm" data-id={store.id} onClick={handleDelete}>Excluir</button>
                            </li>
                        ))}
                    </ul>
                    <Pagination page={data.data} onChange={setPage} />
                </>
            )}
        </>
    )
}

mount(<Page active="lojas" title="Lojas">{() => <Stores />}</Page>)
