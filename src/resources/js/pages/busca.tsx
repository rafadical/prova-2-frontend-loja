import { useEffect, useRef, useState } from "react"
import type { ChangeEvent } from "react"
import { searchProductsApi } from "../api/productApi"
import { useAxios } from "../hooks/useAxios"
import { useDebounce } from "../hooks/useDebounce"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { Pagination } from "../components/Pagination"
import { formatPrice } from "../utils/format"
import { mount } from "../utils/mount"
import type { Paginated, Product } from "../types/models"

// V8 · Busca: debounce de 300 ms; cada tecla nova cancela a busca anterior (limpeza do efeito no useAxios)
function Search() {
    const [term, setTerm] = useState("")
    const [page, setPage] = useState(1)
    const debounced = useDebounce(term.trim(), 300)
    const inputRef = useRef<HTMLInputElement>(null)
    const { data, error, isLoading, refetch } = useAxios<Paginated<Product>>(
        debounced ? `search:${debounced}:${page}` : null,
        (signal) => searchProductsApi(debounced, page, signal)
    )

    useEffect(() => {
        inputRef.current?.focus()
    }, [])

    const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
        setTerm(event.target.value)
        setPage(1)
    }

    return (
        <>
            <input ref={inputRef} className="form-control form-control-lg mb-3" placeholder="Procure um produto (aceita erro de digitação: notbook, tenis...)"
                value={term} onChange={handleChange} maxLength={100} />

            <Status isLoading={isLoading} error={error} onRetry={refetch} />

            {!debounced && <p className="text-muted">Digite algo para buscar no Elasticsearch.</p>}

            {debounced && data && !isLoading && (
                <>
                    <p className="small text-muted">{data.total} resultado(s) para “{debounced}”</p>
                    <ul className="list-group">
                        {data.data.map((product) => (
                            <li key={product.id} className="list-group-item d-flex justify-content-between">
                                <span><strong>{product.name}</strong> <span className="text-muted small">· {product.seller?.name ?? ""}</span>
                                    <span className="d-block small text-muted">{product.description ?? ""}</span></span>
                                <span>{formatPrice(product.price)}</span>
                            </li>
                        ))}
                    </ul>
                    {data.total > 0 && <Pagination page={data} onChange={setPage} />}
                </>
            )}
        </>
    )
}

mount(<Page active="busca" title="Busca de produtos">{() => <Search />}</Page>)
