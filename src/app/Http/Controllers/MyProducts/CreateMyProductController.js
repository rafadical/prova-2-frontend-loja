import ProductService from '../../../Services/ProductService.js'

/** POST /api/me/products: o dono é o usuário do token (id de dono no corpo é ignorado) */
export default async function CreateMyProductController(request, response) {
    return response.status(201).json(await ProductService.createMine(request.userId, request.body ?? {}))
}
