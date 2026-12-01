import { CATEGORIAS } from './tipos'
import type { Categoria, TipoInmueble } from './tipos'

// Una categoría desconocida se queda desconocida: nunca se rellena con un valor por defecto.
// Llamar REO a algo que no lo es afirma quién es el dueño del inmueble, y ese error no se ve.
export const normalizarCategoria = (raw: string | null | undefined): Categoria | null => {
	const c = (raw ?? '').trim().toUpperCase()
	return (CATEGORIAS as readonly string[]).includes(c) ? (c as Categoria) : null
}

export const ETIQUETA_CATEGORIA: Record<Categoria, string> = {
	REO: 'Inmueble adjudicado (REO)',
	NPL: 'Venta de crédito (NPL)',
	CDR: 'Cesión de remate (CDR)',
	SUBASTA: 'Subasta judicial',
}

export const COLOR_CATEGORIA: Record<Categoria, string> = {
	REO: 'bg-emerald-100 text-emerald-800 ring-emerald-200',
	NPL: 'bg-amber-100 text-amber-800 ring-amber-200',
	CDR: 'bg-violet-100 text-violet-800 ring-violet-200',
	SUBASTA: 'bg-sky-100 text-sky-800 ring-sky-200',
}

export const SIN_CLASIFICAR = 'Sin clasificar'

export const ETIQUETA_TIPO: Record<TipoInmueble, string> = {
	vivienda: 'Vivienda',
	local: 'Local',
	nave: 'Nave',
	oficina: 'Oficina',
	suelo: 'Suelo',
	garaje: 'Garaje',
}

// los préstamos (NPL y CDR) se compran como crédito: el inversor no adquiere el inmueble hasta
// el final del procedimiento, y eso cambia qué métricas tienen sentido en la ficha
export const esPrestamo = (c: Categoria | null): boolean => c === 'NPL' || c === 'CDR'

// colores de los marcadores del mapa (hex: los usa MapLibre fuera de Tailwind)
export const COLOR_MAPA: Record<Categoria | 'sin', string> = { REO: '#059669', NPL: '#d97706', CDR: '#7c3aed', SUBASTA: '#0284c7', sin: '#64748b' }
