import { useState } from "react"
import type { ChangeEvent, FormEvent, MouseEvent } from "react"
import { loginApi, registerApi } from "../api/authApi"
import { saveToken } from "../utils/auth"
import { getErrorMessage } from "../utils/getErrorMessage"
import { mount } from "../utils/mount"

type Mode = "login" | "register"

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

// V1 · Login e cadastro: grava o JWT no cookie auth_token e vai para a vitrine
function LoginPage() {
    const [mode, setMode] = useState<Mode>("login")
    const [form, setForm] = useState({ name: "", email: "", password: "" })
    const [error, setError] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const isRegister = mode === "register"

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        const { name, value } = event.target
        setForm((current) => ({ ...current, [name]: value }))
    }

    const handleToggleMode = (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault()
        setError("")
        setMode(isRegister ? "login" : "register")
    }

    const validate = (): string => {
        if (isRegister && form.name.trim().length < 2) {
            return "Informe o seu nome"
        }
        if (!EMAIL.test(form.email.trim())) {
            return "Informe um e-mail válido"
        }
        if (form.password.length < 6) {
            return "A senha tem pelo menos 6 caracteres"
        }
        return ""
    }

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()
        const problem = validate()
        setError(problem)
        if (problem) {
            return
        }

        setIsLoading(true)
        try {
            if (isRegister) {
                await registerApi({ name: form.name.trim(), email: form.email.trim(), password: form.password })
            }
            const { token, expiresIn } = await loginApi(form.email.trim(), form.password)
            saveToken(token, expiresIn)
            window.location.href = "/produtos"
            return
        } catch (err) {
            setError(getErrorMessage(err, "Não foi possível entrar"))
        }
        setIsLoading(false)
    }

    return (
        <main className="container py-5" style={{ maxWidth: 420 }}>
            <h1 className="h3 text-center mb-4">🛒 Loja</h1>
            <form className="card card-body d-flex flex-column gap-3 shadow-sm" onSubmit={handleSubmit} noValidate>
                <h2 className="h5 m-0">{isRegister ? "Criar conta" : "Entrar"}</h2>

                {isRegister && (
                    <label className="form-label m-0">Nome
                        <input name="name" className="form-control" value={form.name} onChange={handleChange} autoComplete="name" />
                    </label>
                )}

                <label className="form-label m-0">E-mail
                    <input name="email" type="email" className="form-control" value={form.email} onChange={handleChange} autoComplete="email" />
                </label>

                <label className="form-label m-0">Senha
                    <input name="password" type="password" className="form-control" value={form.password} onChange={handleChange}
                        autoComplete={isRegister ? "new-password" : "current-password"} />
                </label>

                {error && <div className="alert alert-danger m-0" role="alert">{error}</div>}

                <button type="submit" className="btn btn-primary" disabled={isLoading}>
                    {isLoading ? "Aguarde..." : (isRegister ? "Criar conta e entrar" : "Entrar")}
                </button>

                <button type="button" className="btn btn-link" onClick={handleToggleMode}>
                    {isRegister ? "Já tenho conta" : "Criar uma conta"}
                </button>
            </form>
        </main>
    )
}

mount(<LoginPage />)
