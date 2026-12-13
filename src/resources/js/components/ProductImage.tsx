import { useProductImage } from "../hooks/useProductImage"

type ProductImageProps = {
    productId: number
    picture: string | null
    size: number
}

export function ProductImage({ productId, picture, size }: ProductImageProps) {
    const url = useProductImage(productId, picture)
    const style = { width: size, height: size, objectFit: "cover" as const }

    if (!url) {
        return <div className="bg-light border rounded d-flex align-items-center justify-content-center text-muted small" style={style}>sem foto</div>
    }

    return <img src={url} alt="Foto do produto" className="rounded border" style={style} />
}
