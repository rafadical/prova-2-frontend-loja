import UserService from '../../../Services/UserService.js'

/** POST /api/login: devolve o JWT; o frontend grava no cookie auth_token */
export default async function LoginController(request, response) {
    const { email, password } = request.body ?? {}
    return response.json(await UserService.authenticate(email, password))
}
