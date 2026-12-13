import ProductService from '../../../Services/ProductService.js'

export default async function UpdateMyProductController(request, response) {
    return response.json(await ProductService.updateMine(request.userId, Number(request.params.id), request.body ?? {}))
}
