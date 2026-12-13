import { register } from '../../../utils/metrics.js'

/** GET /metrics: só o Prometheus, pela data-network. O Nginx só repassa /api/, então de fora não existe */
export default async function MetricsController(request, response) {
    response.set('Content-Type', register.contentType)
    return response.end(await register.metrics())
}
