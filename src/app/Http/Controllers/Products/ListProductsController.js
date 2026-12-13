import ProductService from '../../../Services/ProductService.js'
import { pageParams } from '../../../../utils/paginate.js'

/** GET /api/products?page=&limit=: a vitrine paginada, com cache-aside no Redis */
export default async function ListProductsController(request, response) {
    const { data, isHit } = await ProductService.list(pageParams(request.query))
    response.set('X-Cache', isHit ? 'HIT' : 'MISS')
    return response.json(data)
}
