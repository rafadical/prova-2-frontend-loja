import type { CacheStatus } from "../types/models"

// O selo do cabeçalho X-Cache: HIT veio do Redis, MISS foi ao Postgres
export function CacheBadge({ cache }: { cache: CacheStatus | null }) {
    if (!cache) {
        return null
    }
    const color = cache === "HIT" ? "text-bg-success" : "text-bg-warning"
    return <span className={`badge ${color}`} title="Cabeçalho X-Cache da resposta">cache {cache}</span>
}
