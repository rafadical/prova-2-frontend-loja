import type { Paginated } from "../types/models"

type PaginationProps<T> = {
    page: Paginated<T>
    onChange: (page: number) => void
}

// Genérico: serve para a página de qualquer entidade. "Próxima" depende do next da API
export function Pagination<T>({ page, onChange }: PaginationProps<T>) {
    const handlePrevious = () => onChange(page.page - 1)
    const handleNext = () => onChange(page.next ?? page.page)
    const lastPage = Math.max(1, Math.ceil(page.total / page.limit))

    return (
        <div className="d-flex align-items-center gap-3 mt-3">
            <button type="button" className="btn btn-outline-primary btn-sm" disabled={page.page <= 1} onClick={handlePrevious}>Anterior</button>
            <span className="small text-muted">Página {page.page} de {lastPage} · {page.total} no total</span>
            <button type="button" className="btn btn-outline-primary btn-sm" disabled={page.next === null} onClick={handleNext}>Próxima</button>
        </div>
    )
}
