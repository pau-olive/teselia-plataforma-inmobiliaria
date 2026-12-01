import { describe, expect, it } from 'vitest'

import { PASOS_EJECUCION, progresoEjecucion, textoMesesRestantes } from './ejecucion-hipotecaria'

describe('ejecución hipotecaria', () => {
	it('los pasos son consecutivos y los meses no crecen', () => {
		PASOS_EJECUCION.forEach((p, i) => {
			expect(p.id).toBe(i)
			if (i > 0) expect(p.mesesRestantes[1]).toBeLessThanOrEqual(PASOS_EJECUCION[i - 1].mesesRestantes[1])
		})
	})
	it('progreso de 0 a 1', () => {
		expect(progresoEjecucion(0)).toBe(0)
		expect(progresoEjecucion(9)).toBe(1)
		expect(progresoEjecucion(null)).toBeNull()
		expect(progresoEjecucion(42)).toBeNull()
	})
	it('texto de meses restantes', () => {
		expect(textoMesesRestantes(5)).toBe('7–10 meses')
		expect(textoMesesRestantes(9)).toBe('Posesión obtenida')
		expect(textoMesesRestantes(undefined)).toBe('Sin datos del procedimiento')
	})
})
