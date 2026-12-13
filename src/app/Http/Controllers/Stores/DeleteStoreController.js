import StoreService from '../../../Services/StoreService.js'

export default async function DeleteStoreController(request, response) {
    await StoreService.remove(Number(request.params.id))
    return response.status(204).send()
}
