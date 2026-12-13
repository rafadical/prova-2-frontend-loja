import FollowService from '../../../Services/FollowService.js'

/** DELETE /api/me/stores/:id: desassocia */
export default async function UnfollowStoreController(request, response) {
    return response.json(await FollowService.unfollow(request.userId, Number(request.params.id)))
}
