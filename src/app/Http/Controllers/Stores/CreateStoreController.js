import StoreService from '../../../Services/StoreService.js'

export default async function CreateStoreController(request, response) {
    return response.status(201).json(await StoreService.create(request.body ?? {}))
}
