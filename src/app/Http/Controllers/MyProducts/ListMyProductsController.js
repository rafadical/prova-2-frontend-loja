import ProductService from '../../../Services/ProductService.js'

/** GET /api/me/products: só os produtos do usuário do token */
export default async function ListMyProductsController(request, response) {
    return response.json(await ProductService.listMine(request.userId))
}
