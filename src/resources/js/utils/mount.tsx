import { StrictMode } from "react"
import type { ReactNode } from "react"
import { createRoot } from "react-dom/client"
import "bootstrap/dist/css/bootstrap.min.css"
import "../../css/app.css"

/** Cada view (página do Vite) monta o seu componente no #root */
export const mount = (node: ReactNode): void => {
    const root = document.getElementById("root")
    if (!root) {
        return
    }
    createRoot(root).render(<StrictMode>{node}</StrictMode>)
}
