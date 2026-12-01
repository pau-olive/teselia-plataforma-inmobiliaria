import { describe, expect, it } from 'vitest'

import { afinidad } from './afinidad'
import { aplicarFiltro, conPrecio, contarPorCategoria, filtroDesdeParams } from './filtros'
import type { Activo, PreferenciasInversor } from './tipos'

const activo = (over: Partial<Activo>): Activo => ({
	id: 'a',
	referencia: 'TS-0001',
	titulo: 'Piso de prueba',
	categoria: 'REO',
	tipo: 'vivienda',
	provincia: 'Valencia',
	municipio: 'Gandia',
	direccion: 'Calle Inventada 1',
	lat: 39,
	lng: -0.2,
	superficie: 80,
	habitaciones: 3,
	banos: 1,
	anioConstruccion: 1990,
	carteraId: 'k1',
	precioCartera: 100_000,
	deuda: null,
	valoracion: 150_000,
	precioManual: null,
	rentaMensualEstimada: 800,
	disponibilidad: 'disponible',
	ocupacion: 'libre',
	pasoEjecucion: null,
	creadoEn: '2026-10-01T00:00:00Z',
	actualizadoEn: '2026-10-01T00:00:00Z',
	...over,
})

describe('filtroDesdeParams', () => {
	it('lee y valida parámetros', () => {
		const f = filtroDesdeParams(new URLSearchParams('q=gandía&categoria=REO,XXX&tipo=vivienda&min=50000&max=-3&orden=descuento'))
		expect(f).toMatchObject({ texto: 'gandía', categorias: ['REO'], tipos: ['vivienda'], precioMin: 50_000, precioMax: undefined, orden: 'descuento' })
	})
})

describe('aplicarFiltro', () => {
	const lista = [
		activo({ id: '1', referencia: 'TS-1', municipio: 'Gandía', precioCartera: 100_000, creadoEn: '2026-10-01' }),
		activo({ id: '2', referencia: 'TS-2', categoria: 'SUBASTA', provincia: 'Murcia', creadoEn: '2026-10-03' }),
		activo({ id: '3', referencia: 'TS-3', precioCartera: 200_000, valoracion: 400_000, disponibilidad: 'reservado', creadoEn: '2026-10-02' }),
	].map(a => conPrecio(a))

	it('busca sin acentos', () => {
		expect(aplicarFiltro(lista, { texto: 'gandia' }).map(a => a.id)).toContain('1')
	})
	it('los activos sin precio no entran en filtros de precio', () => {
		expect(aplicarFiltro(lista, { precioMin: 1 }).map(a => a.id)).not.toContain('2')
	})
	it('ordena por precio con nulos al final', () => {
		expect(aplicarFiltro(lista, { orden: 'precio_desc' }).map(a => a.id)).toEqual(['3', '1', '2'])
		expect(aplicarFiltro(lista, { orden: 'recientes' }).map(a => a.id)).toEqual(['2', '3', '1'])
	})
	it('solo disponibles', () => {
		expect(aplicarFiltro(lista, { soloDisponibles: true }).map(a => a.id)).toEqual(['2', '1'])
	})
	it('cuenta por categoría', () => {
		expect(contarPorCategoria([{ categoria: 'REO' }, { categoria: null }, { categoria: 'REO' }])).toMatchObject({ REO: 2, sin: 1 })
	})
})

describe('afinidad', () => {
	const prefs: PreferenciasInversor = {
		provincias: ['Valencia'],
		tipos: ['vivienda'],
		categorias: ['REO'],
		presupuestoMin: 50_000,
		presupuestoMax: 150_000,
		rentabilidadMin: 0.05,
		aceptaOcupado: false,
	}
	it('encaje perfecto = 100', () => {
		expect(afinidad(prefs, activo({})).puntuacion).toBe(100)
	})
	it('descarta ocupados si no los acepta', () => {
		expect(afinidad(prefs, activo({ ocupacion: 'ocupado' })).descartado).toBe(true)
	})
	it('descarta si supera el presupuesto en más de un 10 %', () => {
		expect(afinidad(prefs, activo({ precioCartera: 200_000, valoracion: 300_000 })).descartado).toBe(true)
	})
	it('puntúa parcialmente y explica', () => {
		const r = afinidad(prefs, activo({ provincia: 'Murcia' }))
		expect(r.puntuacion).toBe(70)
		expect(r.motivos.some(m => m.includes('Murcia'))).toBe(true)
	})
})
