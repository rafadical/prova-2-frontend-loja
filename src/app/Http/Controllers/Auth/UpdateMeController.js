import UserService from '../../../Services/UserService.js'

/** PUT /api/me: edita o próprio perfil (o cookie diz quem é) */
export default async function UpdateMeController(request, response) {
    return response.json(await UserService.update(request.userId, request.body ?? {}))
}
