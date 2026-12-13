import ProductService from '../../../Services/ProductService.js'

export default async function DeleteMyProductController(request, response) {
    await ProductService.removeMine(request.userId, Number(request.params.id))
    return response.status(204).send()
}
