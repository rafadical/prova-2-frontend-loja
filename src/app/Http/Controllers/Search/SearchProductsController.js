import ProductService from '../../../Services/ProductService.js'
import { pageParams } from '../../../../utils/paginate.js'

/** GET /api/search/products?q=: Elasticsearch (multi_match + fuzziness), no formato paginado */
export default async function SearchProductsController(request, response) {
    return response.json(await ProductService.search(request.query.q, pageParams(request.query)))
}
