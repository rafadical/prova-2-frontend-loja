import StoreService from '../../../Services/StoreService.js'
import { pageParams } from '../../../../utils/paginate.js'

/** GET /api/stores?page=&limit=: com cache-aside no Redis */
export default async function ListStoresController(request, response) {
    const { data, isHit } = await StoreService.list(pageParams(request.query))
    response.set('X-Cache', isHit ? 'HIT' : 'MISS')
    return response.json(data)
}
