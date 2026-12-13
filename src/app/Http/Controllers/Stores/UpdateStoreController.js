import StoreService from '../../../Services/StoreService.js'

export default async function UpdateStoreController(request, response) {
    return response.json(await StoreService.update(Number(request.params.id), request.body ?? {}))
}
