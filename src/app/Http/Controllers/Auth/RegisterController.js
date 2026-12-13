import UserService from '../../../Services/UserService.js'

/** POST /api/users: cadastro público (sem token); a senha vira hash bcrypt no Service */
export default async function RegisterController(request, response) {
    return response.status(201).json(await UserService.create(request.body ?? {}))
}
