import FollowService from '../../../Services/FollowService.js'

/** GET /api/me/stores: as lojas que o usuário do token segue (a N×N) */
export default async function ListMyStoresController(request, response) {
    return response.json(await FollowService.listStores(request.userId))
}
