import { useState } from "react"
import { productApi } from "../api/productApi"
import { useAxios } from "../hooks/useAxios"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { Pagination } from "../components/Pagination"
import { CacheBadge } from "../components/CacheBadge"
import { formatPrice } from "../utils/format"
import { mount } from "../utils/mount"
import type { Cached, Paginated, Product } from "../types/models"

const LIMIT = 8

// V2 · Lista paginada: a vitrine com Anterior/Próxima e o selo HIT/MISS do Redis
function ProductList() {
    const [page, setPage] = useState(1)
    const { data, error, isLoading, refetch } = useAxios<Cached<Paginated<Product>>>(
        `products:${page}`,
        (signal) => productApi.list(page, LIMIT, signal)
    )

    return (
        <>
            <div className="d-flex align-items-center gap-3 mb-3">
                <CacheBadge cache={data?.cache ?? null} />
                <button type="button" className="btn btn-outline-secondary btn-sm" onClick={refetch}>Recarregar</button>
            </div>

            <Status isLoading={isLoading} error={error} onRetry={refetch} />

            {data && !isLoading && (
                <>
                    {data.data.data.length === 0 && <p className="text-muted">Nenhum produto cadastrado ainda.</p>}
                    <div className="table-responsive">
                        <table className="table table-hover bg-white align-middle">
                            <thead><tr><th>#</th><th>Produto</th><th>Vendedor</th><th className="text-end">Preço</th></tr></thead>
                            <tbody>
                                {data.data.data.map((product) => (
                                    <tr key={product.id}>
                                        <td>{product.id}</td>
                                        <td><strong>{product.name}</strong><div className="small text-muted">{product.description ?? ""}</div></td>
                                        <td>{product.seller?.name ?? "—"}</td>
                                        <td className="text-end">{formatPrice(product.price)}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <Pagination page={data.data} onChange={setPage} />
                </>
            )}
        </>
    )
}

mount(<Page active="produtos" title="Vitrine">{() => <ProductList />}</Page>)
