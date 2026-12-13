import StoreService from '../../../Services/StoreService.js'

export default async function GetStoreController(request, response) {
    return response.json(await StoreService.find(Number(request.params.id)))
}
