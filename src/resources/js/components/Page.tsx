import { useEffect } from "react"
import type { ReactNode } from "react"
import { getMeApi } from "../api/meApi"
import { useAxios } from "../hooks/useAxios"
import { hasToken, goToLogin } from "../utils/auth"
import type { User } from "../types/models"
import { Header } from "./Header"
import type { PageName } from "./Header"
import { Status } from "./Status"

type PageProps = {
    active: PageName
    title: string
    children: (user: User) => ReactNode
}

/** Sem token, sem tela: confere o cookie com GET /api/me antes de mostrar a página (401 volta ao login) */
export function Page({ active, title, children }: PageProps) {
    const isLogged = hasToken()
    const { data: user, error, isLoading, refetch } = useAxios<User>(isLogged ? "me" : null, getMeApi)

    useEffect(() => {
        document.title = `${title} · Loja`
        if (!isLogged) {
            goToLogin()
        }
    }, [title, isLogged])

    if (!user) {
        return <main className="container py-5"><Status isLoading={isLoading || !isLogged} error={error} onRetry={refetch} /></main>
    }

    return (
        <>
            <Header user={user} active={active} />
            <main className="container py-4 flex-grow-1">
                <h1 className="h3 mb-4">{title}</h1>
                {children(user)}
            </main>
        </>
    )
}
