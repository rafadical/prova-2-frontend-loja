import { useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import type { ProductInput } from "../types/models"

type ProductFormProps = {
    initial: ProductInput
    submitLabel: string
    onSubmit: (input: ProductInput) => Promise<void>
    onCancel?: () => void
}

const toForm = ({ name, description, price }: ProductInput) => ({ name, description: description ?? "", price: String(price) })

// Formulário controlado de produto, usado para criar e para editar (o estado da lista fica no pai)
export function ProductForm({ initial, submitLabel, onSubmit, onCancel }: ProductFormProps) {
    const [form, setForm] = useState(toForm(initial))
    const [error, setError] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const price = Number(form.price.replace(",", "."))

        if (form.name.trim().length < 2) {
            setError("Informe o nome do produto")
            return
        }
        if (!Number.isFinite(price) || price < 0) {
            setError("Informe um preço válido")
            return
        }

        setError("")
        setIsSaving(true)
        try {
            await onSubmit({ name: form.name.trim(), description: form.description.trim() || null, price })
            setForm(toForm(initial))
        } catch (err) {
            setError(err instanceof Error ? err.message : "Não foi possível salvar")
        }
        setIsSaving(false)
    }

    return (
        <form className="row g-2 align-items-start" onSubmit={handleSubmit} noValidate>
            <div className="col-md-4"><input name="name" className="form-control" placeholder="Nome" value={form.name} onChange={handleChange} /></div>
            <div className="col-md-4"><input name="description" className="form-control" placeholder="Descrição" value={form.description} onChange={handleChange} /></div>
            <div className="col-md-2"><input name="price" className="form-control" placeholder="Preço" inputMode="decimal" value={form.price} onChange={handleChange} /></div>
            <div className="col-md-2 d-flex gap-1">
                <button type="submit" className="btn btn-primary" disabled={isSaving}>{isSaving ? "..." : submitLabel}</button>
                {onCancel && <button type="button" className="btn btn-outline-secondary" onClick={onCancel}>Cancelar</button>}
            </div>
            {error && <div className="col-12"><div className="alert alert-danger py-2 m-0">{error}</div></div>}
        </form>
    )
}
