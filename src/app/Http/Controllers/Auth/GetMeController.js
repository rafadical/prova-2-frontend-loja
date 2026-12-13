import UserService from '../../../Services/UserService.js'

/** GET /api/me: o id vem do token do cookie, nunca da URL */
export default async function GetMeController(request, response) {
    return response.json(await UserService.findById(request.userId))
}
