import UserService from '../../Services/UserService.js'

/**
 * O ÚNICO middleware de autenticação: protege tudo, menos POST /login e POST /users.
 * Lê o JWT do cookie auth_token, distingue ausente, inválido e expirado (sempre 401)
 * e guarda o id do token em request.userId. É daqui que as rotas /me tiram o usuário.
 */
export default function AuthMiddleware(request, response, next) {
    try {
        request.userId = UserService.verifyToken(request.cookies?.auth_token)
        return next()
    } catch (error) {
        return response.status(401).json({ error: error.message })
    }
}
