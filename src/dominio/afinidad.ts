// Afinidad entre un inversor y un activo: puntuación de 0 a 100 con los motivos que la explican.
// Los requisitos duros (presupuesto, ocupación) descartan; el resto suma puntos ponderados.
// Así la lista de «activos afines» de cada cliente se puede justificar frase a frase.

import { calcularPrecio } from './precio'
import { rentabilidadBruta } from './metricas'
import type { Activo, Cartera, PreferenciasInversor } from './tipos'

export interface Afinidad {
	puntuacion: number
	descartado: boolean
	motivos: string[]
}

const PESOS = { provincia: 30, tipo: 25, categoria: 20, presupuesto: 15, rentabilidad: 10 }

export const afinidad = (p: PreferenciasInversor, a: Activo, cartera?: Cartera): Afinidad => {
	const motivos: string[] = []
	const { precio } = calcularPrecio({
		categoria: a.categoria,
		precioCartera: a.precioCartera,
		deuda: a.deuda,
		valoracion: a.valoracion,
		precioManual: a.precioManual,
		margenCartera: cartera?.margen,
	})

	if (a.disponibilidad === 'vendido' || a.disponibilidad === 'reservado') {
		return { puntuacion: 0, descartado: true, motivos: ['No está disponible'] }
	}
	if (!p.aceptaOcupado && a.ocupacion === 'ocupado') {
		return { puntuacion: 0, descartado: true, motivos: ['El inversor no acepta inmuebles ocupados'] }
	}
	if (precio != null && p.presupuestoMax != null && precio > p.presupuestoMax * 1.1) {
		return { puntuacion: 0, descartado: true, motivos: ['Supera el presupuesto en más de un 10 %'] }
	}

	let puntos = 0
	let posibles = 0

	const criterio = (peso: number, aplica: boolean, cumple: boolean, si: string, no: string) => {
		if (!aplica) return
		posibles += peso
		if (cumple) {
			puntos += peso
			motivos.push(si)
		} else motivos.push(no)
	}

	criterio(PESOS.provincia, p.provincias.length > 0, p.provincias.includes(a.provincia), `En ${a.provincia}`, `Fuera de sus provincias (${a.provincia})`)
	criterio(PESOS.tipo, p.tipos.length > 0, p.tipos.includes(a.tipo), 'Tipo de inmueble buscado', 'Otro tipo de inmueble')
	criterio(
		PESOS.categoria,
		p.categorias.length > 0,
		a.categoria != null && p.categorias.includes(a.categoria),
		`Modalidad ${a.categoria}`,
		'Modalidad que no busca',
	)
	criterio(
		PESOS.presupuesto,
		precio != null && (p.presupuestoMin != null || p.presupuestoMax != null),
		precio != null && (p.presupuestoMin == null || precio >= p.presupuestoMin) && (p.presupuestoMax == null || precio <= p.presupuestoMax),
		'Dentro de presupuesto',
		'Al límite del presupuesto',
	)
	const renta = rentabilidadBruta(precio, a.rentaMensualEstimada)
	criterio(
		PESOS.rentabilidad,
		p.rentabilidadMin != null && renta != null,
		renta != null && p.rentabilidadMin != null && renta >= p.rentabilidadMin,
		'Cumple la rentabilidad mínima',
		'Rentabilidad por debajo de su mínimo',
	)

	const puntuacion = posibles === 0 ? 50 : Math.round((puntos / posibles) * 100)
	return { puntuacion, descartado: false, motivos }
}

export const activosAfines = <A extends Activo>(
	p: PreferenciasInversor,
	activos: A[],
	carteras: Map<string, Cartera>,
	limite = 6,
): { activo: A; afinidad: Afinidad }[] =>
	activos
		.map(activo => ({ activo, afinidad: afinidad(p, activo, carteras.get(activo.carteraId)) }))
		.filter(x => !x.afinidad.descartado && x.afinidad.puntuacion >= 50)
		.sort((x, y) => y.afinidad.puntuacion - x.afinidad.puntuacion || x.activo.referencia.localeCompare(y.activo.referencia))
		.slice(0, limite)
