// Motor de precio publicado. Es la ÚNICA implementación de las reglas: la ficha, el explorador,
// la API y los informes llaman a esta función, así que todos enseñan la misma cifra.
//
// Las reglas y los parámetros de esta versión son ilustrativos (inventados para el porfolio),
// pero la estructura es la del motor original: entrada declarativa, reglas por categoría con
// prioridad explícita, umbrales de plausibilidad y una explicación paso a paso que la interfaz
// enseña en el diálogo «¿De dónde sale este precio?».

import type { Categoria } from './tipos'

// Por debajo de este importe una cifra no es un precio de mercado: suelen ser importes en miles,
// porcentajes o columnas mal mapeadas de una hoja de cálculo. Se trata como ausente.
export const PRECIO_MIN_PLAUSIBLE = 5_000

// Margen por defecto sobre el precio de la cartera cuando la cartera no define el suyo.
export const MARGEN_POR_DEFECTO = 0.08

// En NPL el precio se calcula sobre lo menor entre deuda y valoración, con descuento:
// el inversor asume el riesgo y el tiempo del procedimiento judicial.
export const DESCUENTO_NPL = 0.15

export interface EntradaPrecio {
	categoria: Categoria | null
	precioCartera: number | null
	deuda: number | null
	valoracion: number | null
	precioManual: number | null
	margenCartera?: number | null
}

export type ReglaPrecio =
	| 'manual'
	| 'cartera_con_tope_valoracion'
	| 'cartera_con_margen'
	| 'npl_deuda_valoracion'
	| 'consultar'

export interface ResultadoPrecio {
	// null = «Consultar precio»
	precio: number | null
	regla: ReglaPrecio
	pasos: string[]
}

const plausible = (n: number | null | undefined): number | null =>
	n != null && Number.isFinite(n) && n >= PRECIO_MIN_PLAUSIBLE ? n : null

// Remate comercial: redondea hacia abajo al millar y resta 100 (124.900 en vez de 125.312).
// Si el remate dejase el precio por debajo del suelo, se redondea hacia arriba a la centena.
export const rematar = (n: number, suelo = 0): number => {
	const r = Math.floor(n / 1000) * 1000 - 100
	// el redondeo a céntimos evita que 113.000 × 1,10 = 124.300,0000001 suba a 124.400
	return r >= suelo && r > 0 ? r : Math.ceil(Math.round(n * 100) / 10_000) * 100
}

const fmt = (n: number) => n.toLocaleString('es-ES', { maximumFractionDigits: 0 }) + ' €'

export const calcularPrecio = (e: EntradaPrecio): ResultadoPrecio => {
	const pasos: string[] = []

	const manual = plausible(e.precioManual)
	if (manual) {
		pasos.push(`Precio fijado a mano por el equipo: ${fmt(manual)}. Gana a todas las reglas.`)
		return { precio: manual, regla: 'manual', pasos }
	}

	const cartera = plausible(e.precioCartera)
	const valoracion = plausible(e.valoracion)
	const deuda = plausible(e.deuda)
	const margen = e.margenCartera ?? MARGEN_POR_DEFECTO

	if (e.categoria === null) {
		pasos.push('Categoría sin clasificar: no se publica precio hasta que se establezca.')
		return { precio: null, regla: 'consultar', pasos }
	}

	if (e.categoria === 'SUBASTA') {
		pasos.push('Subasta judicial: el precio lo fija la puja, no se publica.')
		return { precio: null, regla: 'consultar', pasos }
	}

	if (e.categoria === 'NPL') {
		const base = deuda != null && valoracion != null ? Math.min(deuda, valoracion) : (deuda ?? valoracion)
		if (base == null) {
			pasos.push('NPL sin deuda ni valoración plausibles: a consultar.')
			return { precio: null, regla: 'consultar', pasos }
		}
		pasos.push(
			deuda != null && valoracion != null
				? `Base: el menor entre deuda (${fmt(deuda)}) y valoración (${fmt(valoracion)}) = ${fmt(base)}.`
				: `Base: ${deuda != null ? 'deuda' : 'valoración'} = ${fmt(base)} (falta el otro dato).`,
		)
		let precio = base * (1 - DESCUENTO_NPL)
		pasos.push(`Descuento NPL del ${DESCUENTO_NPL * 100} %: ${fmt(precio)}.`)
		const suelo = cartera != null ? cartera * (1 + margen) : 0
		if (precio < suelo) {
			precio = suelo
			pasos.push(`Suelo: precio de la cartera + ${Math.round(margen * 100)} % = ${fmt(suelo)}.`)
		}
		const final = rematar(precio, suelo)
		pasos.push(`Remate comercial: ${fmt(final)}.`)
		return { precio: final, regla: 'npl_deuda_valoracion', pasos }
	}

	// REO y CDR: se parte del precio de la cartera
	if (cartera == null) {
		pasos.push('Sin precio de la cartera plausible: a consultar (la valoración sola no fija precio).')
		return { precio: null, regla: 'consultar', pasos }
	}
	const conMargen = cartera * (1 + margen)
	pasos.push(`Precio de la cartera ${fmt(cartera)} + margen ${Math.round(margen * 100)} % = ${fmt(conMargen)}.`)
	if (valoracion != null && conMargen > valoracion) {
		// nunca se publica por encima del mercado, pero tampoco por debajo del coste
		const tope = Math.max(valoracion, cartera)
		pasos.push(`Tope: no se publica por encima de la valoración (${fmt(valoracion)}).`)
		const final = rematar(tope, cartera)
		pasos.push(`Remate comercial: ${fmt(final)}.`)
		return { precio: final, regla: 'cartera_con_tope_valoracion', pasos }
	}
	const final = rematar(conMargen, cartera)
	pasos.push(`Remate comercial: ${fmt(final)}.`)
	return { precio: final, regla: 'cartera_con_margen', pasos }
}

// Descuento del precio publicado frente a la valoración de mercado (0,25 = 25 % por debajo).
export const descuentoSobreValoracion = (precio: number | null, valoracion: number | null): number | null => {
	const v = plausible(valoracion)
	if (precio == null || v == null) return null
	return Math.max(-1, Math.min(1, 1 - precio / v))
}
