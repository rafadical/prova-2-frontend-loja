import ProductService from '../../../Services/ProductService.js'

/** POST /api/me/products/:id/image (multipart/form-data, campo image): só nos produtos do próprio usuário */
export default async function UploadMyProductImageController(request, response) {
    return response.json(await ProductService.savePicture(request.userId, Number(request.params.id), request.files?.image))
}
