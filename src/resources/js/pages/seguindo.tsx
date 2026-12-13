import { useState } from "react"
import type { ChangeEvent } from "react"
import { followStoresApi, listMyStoresApi, storeApi, unfollowStoreApi } from "../api/storeApi"
import { useAxios } from "../hooks/useAxios"
import { Page } from "../components/Page"
import { Status } from "../components/Status"
import { getErrorMessage } from "../utils/getErrorMessage"
import { mount } from "../utils/mount"
import type { Store } from "../types/models"

type FollowData = { stores: Store[]; followedIds: number[] }

// Marca ou desmarca uma loja na seleção (o exemplo da 8.1)
const toggleStore = (selectedIds: number[], storeId: number): number[] => {
    const isSelected = selectedIds.includes(storeId)
    if (isSelected) {
        return selectedIds.filter((id) => id !== storeId)
    }
    return [...selectedIds, storeId]
}

// Todas as lojas e as que eu sigo: duas chamadas independentes, ao mesmo tempo
const loadFollowData = async (signal: AbortSignal): Promise<FollowData> => {
    const [all, mine] = await Promise.all([storeApi.list(1, 50, signal), listMyStoresApi(signal)])
    return { stores: all.data.data, followedIds: mine.map((store) => store.id) }
}

// V7 · Relação N×N: caixas de seleção para seguir e deixar de seguir lojas
function FollowStores() {
    const { data, error, isLoading, refetch, setData } = useAxios<FollowData>("follow", loadFollowData)
    const [selectedIds, setSelectedIds] = useState<number[] | null>(null)
    const [message, setMessage] = useState("")
    const [saveError, setSaveError] = useState("")
    const [isSaving, setIsSaving] = useState(false)

    const followedIds = data?.followedIds ?? []
    const selected = selectedIds ?? followedIds
    const toAdd = selected.filter((id) => !followedIds.includes(id))
    const toRemove = followedIds.filter((id) => !selected.includes(id))
    const isDirty = toAdd.length + toRemove.length > 0

    const handleToggle = (event: ChangeEvent<HTMLInputElement>) => {
        setSelectedIds(toggleStore(selected, Number(event.target.value)))
        setMessage("")
    }

    const handleSave = async () => {
        if (!data) {
            return
        }
        setIsSaving(true)
        setSaveError("")
        try {
            // Associar (o array de ids) e desassociar cada uma: independentes, então em paralelo
            await Promise.all([
                toAdd.length > 0 ? followStoresApi(toAdd) : Promise.resolve([]),
                ...toRemove.map((id) => unfollowStoreApi(id))
            ])
            const mine = await listMyStoresApi()
            setData({ ...data, followedIds: mine.map((store) => store.id) })
            setSelectedIds(null)
            setMessage(`Agora você segue ${mine.length} loja(s)`)
        } catch (err) {
            setSaveError(getErrorMessage(err, "Não foi possível salvar"))
        }
        setIsSaving(false)
    }

    if (!data) {
        return <Status isLoading={isLoading} error={error} onRetry={refetch} />
    }

    return (
        <div className="card card-body" style={{ maxWidth: 640 }}>
            <p className="text-muted small">Quem segue uma loja pode entrar no chat dela.</p>
            {data.stores.map((store) => (
                <div className="form-check" key={store.id}>
                    <input className="form-check-input" type="checkbox" id={`store-${store.id}`} value={store.id}
                        checked={selected.includes(store.id)} onChange={handleToggle} />
                    <label className="form-check-label" htmlFor={`store-${store.id}`}>
                        {store.name} <span className="text-muted small">· {store.city ?? ""}</span>
                    </label>
                </div>
            ))}
            {saveError && <div className="alert alert-danger mt-3 mb-0">{saveError}</div>}
            {message && <div className="alert alert-success mt-3 mb-0">{message}</div>}
            <button type="button" className="btn btn-primary mt-3 align-self-start" disabled={!isDirty || isSaving} onClick={handleSave}>
                {isSaving ? "Salvando..." : `Salvar (${toAdd.length} a seguir, ${toRemove.length} a deixar)`}
            </button>
        </div>
    )
}

mount(<Page active="seguindo" title="Lojas que eu sigo">{() => <FollowStores />}</Page>)
