import { useEffect, useRef, useState } from "react"
import type { ChangeEvent, FormEvent } from "react"
import { updateMeApi } from "../api/meApi"
import { Page } from "../components/Page"
import { getErrorMessage } from "../utils/getErrorMessage"
import { mount } from "../utils/mount"
import type { User } from "../types/models"

// V3 · Meu perfil: formulário controlado com os dados do PRÓPRIO usuário (GET /me e PUT /me)
function ProfileForm({ user }: { user: User }) {
    const [form, setForm] = useState({ name: user.name, email: user.email, password: "" })
    const [saved, setSaved] = useState<User>(user)
    const [error, setError] = useState("")
    const [success, setSuccess] = useState("")
    const [isSaving, setIsSaving] = useState(false)
    const nameRef = useRef<HTMLInputElement>(null)

    // Foco no nome assim que a tela abre
    useEffect(() => {
        nameRef.current?.focus()
    }, [])

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
        setSuccess("")
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        setError("")
        setSuccess("")

        if (form.name.trim().length < 2) {
            setError("O nome precisa de pelo menos 2 letras")
            nameRef.current?.focus()
            return
        }
        if (form.password && form.password.length < 6) {
            setError("A nova senha precisa de pelo menos 6 caracteres")
            return
        }

        setIsSaving(true)
        try {
            const password = form.password ? { password: form.password } : {}
            const updated = await updateMeApi({ name: form.name.trim(), email: form.email.trim(), ...password })
            setSaved(updated)
            setForm({ name: updated.name, email: updated.email, password: "" })
            setSuccess("Perfil atualizado")
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível salvar"))
        }
        setIsSaving(false)
    }

    return (
        <form className="card card-body d-flex flex-column gap-3" style={{ maxWidth: 520 }} onSubmit={handleSubmit} noValidate>
            <p className="text-muted small m-0">Conta #{saved.id} · criada em {new Date(saved.created_at).toLocaleDateString("pt-BR")}</p>
            <label className="form-label m-0">Nome
                <input ref={nameRef} name="name" className="form-control" value={form.name} onChange={handleChange} />
            </label>
            <label className="form-label m-0">E-mail
                <input name="email" type="email" className="form-control" value={form.email} onChange={handleChange} />
            </label>
            <label className="form-label m-0">Nova senha <span className="text-muted small">(deixe em branco para manter)</span>
                <input name="password" type="password" className="form-control" value={form.password} onChange={handleChange} autoComplete="new-password" />
            </label>
            {error && <div className="alert alert-danger m-0">{error}</div>}
            {success && <div className="alert alert-success m-0">{success}</div>}
            <button type="submit" className="btn btn-primary align-self-start" disabled={isSaving}>{isSaving ? "Salvando..." : "Salvar"}</button>
        </form>
    )
}

mount(<Page active="perfil" title="Meu perfil">{(user) => <ProfileForm user={user} />}</Page>)
