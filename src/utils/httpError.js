/** Erro com status HTTP: o Service lança, o ErrorMiddleware responde { error } com o status certo */
export class HttpError extends Error {
    constructor(status, message) {
        super(message)
        this.status = status
    }
}
