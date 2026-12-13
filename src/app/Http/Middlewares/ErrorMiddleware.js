/** Último middleware: o Service lança HttpError(status, mensagem) e aqui vira { error } com o status certo */
export default function ErrorMiddleware(error, request, response, next) {
    const status = error.status ?? 500

    if (status === 500) {
        console.error(error)
    }

    return response.status(status).json({ error: status === 500 ? 'Erro interno do servidor' : error.message })
}
