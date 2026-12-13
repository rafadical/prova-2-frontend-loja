import type { MouseEvent } from "react"
import type { User } from "../types/models"
import { goToLogin } from "../utils/auth"

export type PageName = "produtos" | "busca" | "meus-produtos" | "imagem" | "lojas" | "seguindo" | "chat" | "perfil"

const LINKS: { page: PageName; label: string }[] = [
    { page: "produtos", label: "Vitrine" },
    { page: "busca", label: "Busca" },
    { page: "meus-produtos", label: "Meus produtos" },
    { page: "imagem", label: "Foto do produto" },
    { page: "lojas", label: "Lojas" },
    { page: "seguindo", label: "Lojas que sigo" },
    { page: "chat", label: "Chat" },
    { page: "perfil", label: "Meu perfil" }
]

type HeaderProps = {
    user: User
    active: PageName
}

// O menu comum a todas as páginas logadas, com o botão de sair
export function Header({ user, active }: HeaderProps) {
    const handleLogout = (event: MouseEvent<HTMLButtonElement>) => {
        event.preventDefault()
        goToLogin()
    }

    return (
        <header className="navbar navbar-expand-lg navbar-dark bg-primary shadow-sm">
            <div className="container">
                <a className="navbar-brand fw-bold" href="/produtos">🛒 Loja</a>
                <nav className="navbar-nav flex-row flex-wrap gap-2 me-auto">
                    {LINKS.map(({ page, label }) => (
                        <a key={page} href={`/${page}`} className={`nav-link ${page === active ? "active fw-bold" : ""}`}>{label}</a>
                    ))}
                </nav>
                <div className="d-flex align-items-center gap-3 text-white">
                    <span className="small">{user.name}</span>
                    <button type="button" className="btn btn-light btn-sm" onClick={handleLogout}>Sair</button>
                </div>
            </div>
        </header>
    )
}
