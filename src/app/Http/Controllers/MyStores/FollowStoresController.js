import FollowService from '../../../Services/FollowService.js'

/** POST /api/me/stores { storeIds: [1, 2] }: associa o usuário às lojas */
export default async function FollowStoresController(request, response) {
    return response.status(201).json(await FollowService.follow(request.userId, request.body?.storeIds))
}
