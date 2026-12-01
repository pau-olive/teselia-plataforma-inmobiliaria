// Filtros y ordenación del explorador de activos. El mismo objeto de filtro viaja en la URL
// (searchParams), lo usa la API /api/activos y lo aplica el repositorio de demo en memoria.

import { calcularPrecio } from './precio'
import { CATEGORIAS, TIPOS_INMUEBLE } from './tipos'
import type { Activo, Cartera, Categoria, TipoInmueble } from './tipos'

export type Orden = 'recientes' | 'precio_asc' | 'precio_desc' | 'descuento'

export interface FiltroActivos {
	texto?: string
	categorias?: Categoria[]
	tipos?: TipoInmueble[]
	provincia?: string
	precioMin?: number
	precioMax?: number
	soloDisponibles?: boolean
	orden?: Orden
}

const sinAcentos = (s: string) => s.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()

const lista = <T extends string>(raw: string | null, validos: readonly T[]): T[] | undefined => {
	if (!raw) return undefined
	const v = raw.split(',').filter((x): x is T => (validos as readonly string[]).includes(x))
	return v.length ? v : undefined
}

const numero = (raw: string | null): number | undefined => {
	if (!raw) return undefined
	const n = Number(raw)
	return Number.isFinite(n) && n >= 0 ? n : undefined
}

export const filtroDesdeParams = (sp: URLSearchParams): FiltroActivos => ({
	texto: sp.get('q')?.trim() || undefined,
	categorias: lista(sp.get('categoria'), CATEGORIAS),
	tipos: lista(sp.get('tipo'), TIPOS_INMUEBLE),
	provincia: sp.get('provincia') || undefined,
	precioMin: numero(sp.get('min')),
	precioMax: numero(sp.get('max')),
	soloDisponibles: sp.get('disponibles') === '1',
	orden: (['recientes', 'precio_asc', 'precio_desc', 'descuento'] as const).find(o => o === sp.get('orden')) ?? 'recientes',
})

export interface ActivoConPrecio extends Activo {
	precioPublicado: number | null
	descuento: number | null
}

export const conPrecio = (a: Activo, cartera?: Cartera): ActivoConPrecio => {
	const { precio } = calcularPrecio({
		categoria: a.categoria,
		precioCartera: a.precioCartera,
		deuda: a.deuda,
		valoracion: a.valoracion,
		precioManual: a.precioManual,
		margenCartera: cartera?.margen,
	})
	const descuento = precio != null && a.valoracion ? 1 - precio / a.valoracion : null
	return { ...a, precioPublicado: precio, descuento }
}

export const aplicarFiltro = (activos: ActivoConPrecio[], f: FiltroActivos): ActivoConPrecio[] => {
	const q = f.texto ? sinAcentos(f.texto) : null
	const r = activos.filter(a => {
		if (q && !sinAcentos(`${a.referencia} ${a.titulo} ${a.municipio} ${a.provincia} ${a.direccion}`).includes(q)) return false
		if (f.categorias && (a.categoria == null || !f.categorias.includes(a.categoria))) return false
		if (f.tipos && !f.tipos.includes(a.tipo)) return false
		if (f.provincia && a.provincia !== f.provincia) return false
		// un activo «a consultar» no tiene precio: no entra en un filtro de precio
		if (f.precioMin != null && (a.precioPublicado == null || a.precioPublicado < f.precioMin)) return false
		if (f.precioMax != null && (a.precioPublicado == null || a.precioPublicado > f.precioMax)) return false
		if (f.soloDisponibles && a.disponibilidad !== 'disponible') return false
		return true
	})
	const nulosAlFinal = (x: number | null, y: number | null, dir: 1 | -1) =>
		x == null ? (y == null ? 0 : 1) : y == null ? -1 : (x - y) * dir
	switch (f.orden) {
		case 'precio_asc':
			return r.sort((a, b) => nulosAlFinal(a.precioPublicado, b.precioPublicado, 1))
		case 'precio_desc':
			return r.sort((a, b) => nulosAlFinal(a.precioPublicado, b.precioPublicado, -1))
		case 'descuento':
			return r.sort((a, b) => nulosAlFinal(a.descuento, b.descuento, -1))
		default:
			return r.sort((a, b) => b.creadoEn.localeCompare(a.creadoEn))
	}
}

export const contarPorCategoria = (activos: Pick<Activo, 'categoria'>[]): Record<Categoria | 'sin', number> => {
	const r = { REO: 0, NPL: 0, CDR: 0, SUBASTA: 0, sin: 0 }
	for (const a of activos) r[a.categoria ?? 'sin']++
	return r
}
