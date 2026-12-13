const money = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" })

export const formatPrice = (value: number): string => money.format(value)

export const formatTime = (time: number): string =>
    new Date(time).toLocaleString("pt-BR", { day: "2-digit", month: "2-digit", hour: "2-digit", minute: "2-digit" })
