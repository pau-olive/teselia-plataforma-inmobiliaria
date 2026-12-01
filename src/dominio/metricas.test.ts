import { describe, expect, it } from 'vitest'

import { costeTotalCompra, escenarioReventa, precioMetroCuadrado, rentabilidadBruta, rentabilidadNeta } from './metricas'

describe('métricas', () => {
	it('coste total con gastos por defecto (10,5 %)', () => {
		expect(costeTotalCompra(100_000)).toBe(110_500)
	})
	it('rentabilidad bruta y neta', () => {
		expect(rentabilidadBruta(100_000, 650)).toBeCloseTo(7_800 / 110_500)
		expect(rentabilidadNeta(100_000, 650)).toBeCloseTo((7_800 / 110_500) * 0.75)
		expect(rentabilidadBruta(null, 650)).toBeNull()
		expect(rentabilidadBruta(100_000, 0)).toBeNull()
	})
	it('escenario de reventa', () => {
		const e = escenarioReventa(100_000, 160_000, 15_000)
		expect(e?.coste).toBe(125_500)
		expect(e?.beneficio).toBe(29_700)
		expect(e?.margen).toBeCloseTo(29_700 / 125_500)
	})
	it('precio por metro cuadrado', () => {
		expect(precioMetroCuadrado(150_000, 75)).toBe(2000)
		expect(precioMetroCuadrado(150_000, 0)).toBeNull()
	})
})
