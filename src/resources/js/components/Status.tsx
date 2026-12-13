type StatusProps = {
    isLoading: boolean
    error: string
    onRetry?: () => void
}

/** Os estados de carregando e erro, iguais em todas as telas (o sucesso é o conteúdo da tela) */
export function Status({ isLoading, error, onRetry }: StatusProps) {
    if (isLoading) {
        return (
            <div className="d-flex align-items-center gap-2 text-muted my-3" role="status">
                <span className="spinner-border spinner-border-sm" aria-hidden="true"></span>
                Carregando...
            </div>
        )
    }

    if (!error) {
        return null
    }

    return (
        <div className="alert alert-danger d-flex justify-content-between align-items-center" role="alert">
            <span>{error}</span>
            {onRetry && <button type="button" className="btn btn-outline-danger btn-sm" onClick={onRetry}>Tentar de novo</button>}
        </div>
    )
}
