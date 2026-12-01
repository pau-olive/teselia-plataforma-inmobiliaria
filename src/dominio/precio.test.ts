import { describe, expect, it } from 'vitest'

import { calcularPrecio, descuentoSobreValoracion, rematar } from './precio'

describe('rematar', () => {
	it('redondea al millar inferior y resta 100', () => {
		expect(rematar(125_312)).toBe(124_900)
		expect(rematar(80_000)).toBe(79_900)
	})
	it('respeta el suelo redondeando a la centena superior', () => {
		expect(rematar(100_050, 100_000)).toBe(100_100)
		expect(rematar(113_000 * 1.1, 113_000 * 1.1)).toBe(124_300)
	})
})

describe('calcularPrecio', () => {
	it('el precio manual gana a todo', () => {
		const r = calcularPrecio({ categoria: 'REO', precioCartera: 90_000, deuda: null, valoracion: 150_000, precioManual: 99_000 })
		expect(r).toMatchObject({ precio: 99_000, regla: 'manual' })
	})

	it('REO: cartera + margen cuando queda por debajo de la valoración', () => {
		const r = calcularPrecio({ categoria: 'REO', precioCartera: 100_000, deuda: null, valoracion: 200_000, precioManual: null })
		expect(r.regla).toBe('cartera_con_margen')
		expect(r.precio).toBe(107_900)
	})

	it('REO: nunca por encima de la valoración', () => {
		const r = calcularPrecio({ categoria: 'REO', precioCartera: 100_000, deuda: null, valoracion: 104_000, precioManual: null })
		expect(r.regla).toBe('cartera_con_tope_valoracion')
		expect(r.precio).toBe(103_900)
	})

	it('REO: si la valoración está por debajo del coste, no se vende a pérdidas', () => {
		const r = calcularPrecio({ categoria: 'REO', precioCartera: 100_000, deuda: null, valoracion: 80_000, precioManual: null })
		expect(r.precio).toBeGreaterThanOrEqual(100_000)
	})

	it('usa el margen propio de la cartera', () => {
		const r = calcularPrecio({ categoria: 'CDR', precioCartera: 100_000, deuda: 300_000, valoracion: 300_000, precioManual: null, margenCartera: 0.12 })
		expect(r.precio).toBe(111_900)
	})

	it('NPL: menor entre deuda y valoración con descuento', () => {
		const r = calcularPrecio({ categoria: 'NPL', precioCartera: null, deuda: 200_000, valoracion: 160_000, precioManual: null })
		expect(r.regla).toBe('npl_deuda_valoracion')
		expect(r.precio).toBe(135_900)
	})

	it('NPL: nunca por debajo de la cartera más margen', () => {
		const r = calcularPrecio({ categoria: 'NPL', precioCartera: 130_000, deuda: 200_000, valoracion: 160_000, precioManual: null })
		expect(r.precio).toBeGreaterThanOrEqual(140_400)
	})

	it('cifras implausibles cuentan como ausentes', () => {
		const r = calcularPrecio({ categoria: 'REO', precioCartera: 219, deuda: null, valoracion: 150_000, precioManual: null })
		expect(r).toMatchObject({ precio: null, regla: 'consultar' })
	})

	it('subasta y sin clasificar van a consultar', () => {
		expect(calcularPrecio({ categoria: 'SUBASTA', precioCartera: 90_000, deuda: null, valoracion: 1e5, precioManual: null }).precio).toBeNull()
		expect(calcularPrecio({ categoria: null, precioCartera: 90_000, deuda: null, valoracion: 1e5, precioManual: null }).precio).toBeNull()
	})

	it('siempre explica los pasos', () => {
		const r = calcularPrecio({ categoria: 'NPL', precioCartera: null, deuda: 200_000, valoracion: null, precioManual: null })
		expect(r.pasos.length).toBeGreaterThanOrEqual(3)
	})
})

describe('descuentoSobreValoracion', () => {
	it('calcula el descuento', () => {
		expect(descuentoSobreValoracion(75_000, 100_000)).toBeCloseTo(0.25)
		expect(descuentoSobreValoracion(null, 100_000)).toBeNull()
	})
})
