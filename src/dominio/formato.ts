const eur = new Intl.NumberFormat('es-ES', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0 })
const num = new Intl.NumberFormat('es-ES', { maximumFractionDigits: 0 })
const pct = new Intl.NumberFormat('es-ES', { style: 'percent', maximumFractionDigits: 1 })

export const euros = (n: number | null | undefined): string => (n == null ? '—' : eur.format(n))
export const numero = (n: number | null | undefined): string => (n == null ? '—' : num.format(n))
export const porcentaje = (n: number | null | undefined): string => (n == null ? '—' : pct.format(n))

export const fechaCorta = (iso: string | null | undefined): string =>
	iso ? new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }) : '—'

export const diasEntre = (desdeIso: string, ahora: Date): number =>
	Math.max(0, Math.floor((ahora.getTime() - new Date(desdeIso).getTime()) / 86_400_000))
