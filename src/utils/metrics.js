import { Registry, Histogram, Counter, collectDefaultMetrics } from 'prom-client'

/**
 * Métricas do nodeweb, no formato que o Prometheus lê (GET /metrics).
 * O nodeweb só EXPÕE os números; quem busca (pull) é o Prometheus, quem desenha é o Grafana.
 */
export const register = new Registry()

collectDefaultMetrics({ register })

// Duração e contagem de cada requisição (method, route, status): req/s por rota e taxa de erro saem daqui
export const httpDuration = new Histogram({
    name: 'http_request_duration_seconds',
    help: 'Duração das requisições HTTP em segundos',
    labelNames: ['method', 'route', 'status'],
    buckets: [0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5],
    registers: [register]
})

export const cacheHits = new Counter({
    name: 'cache_hits_total',
    help: 'Listagens respondidas pelo Redis (HIT), por entidade',
    labelNames: ['entity'],
    registers: [register]
})

export const cacheMisses = new Counter({
    name: 'cache_misses_total',
    help: 'Listagens que foram ao Postgres (MISS), por entidade',
    labelNames: ['entity'],
    registers: [register]
})

export const jobsDispatched = new Counter({
    name: 'jobs_dispatched_total',
    help: 'Jobs entregues ao RabbitMQ, por Job e fila',
    labelNames: ['job', 'queue'],
    registers: [register]
})
