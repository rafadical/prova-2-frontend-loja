import ProductService from '../../../Services/ProductService.js'

/** GET /api/products/:id/image: devolve o arquivo; a view baixa com Axios (blob), porque a rota exige o cookie */
export default async function GetProductImageController(request, response) {
    return response.sendFile(await ProductService.picturePath(Number(request.params.id)))
}
