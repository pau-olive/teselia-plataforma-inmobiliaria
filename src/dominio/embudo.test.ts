import { describe, expect, it } from 'vitest'

import { embudoAcumulado, estadoEnFase, faseDeEstado, proximaAccion } from './embudo'
import type { Cliente } from './tipos'

const ahora = new Date('2026-11-20T10:00:00Z')

const base = (over: Partial<Cliente> = {}): Cliente => ({
	id: 'c1',
	nombre: 'Cliente de prueba',
	empresa: null,
	email: 'cliente@example.com',
	telefono: '+00 000 000 000',
	estado: 'nuevo',
	estadoDesde: '2026-11-19T10:00:00Z',
	creadoEn: '2026-11-19T10:00:00Z',
	gestorId: 'g1',
	confidencialidadFirmada: false,
	primeraLlamadaEn: null,
	ultimoContactoEn: null,
	pideLlamada: false,
	ofertaPresentadaEn: null,
	ofertaAceptada: null,
	activoInteresId: 'a1',
	capital: null,
	preferencias: null,
	...over,
})

describe('faseDeEstado', () => {
	it('agrupa estados finos en cinco fases', () => {
		expect(faseDeEstado('en_conversacion')).toBe('nuevo')
		expect(faseDeEstado('reservado_arras')).toBe('reservado')
		expect(faseDeEstado('caido')).toBeNull()
	})
})

describe('proximaAccion', () => {
	it('operaciones terminadas no tienen acción', () => {
		expect(proximaAccion(base({ estado: 'vendido' }), ahora)).toBeNull()
		expect(proximaAccion(base({ estado: 'caido' }), ahora)).toBeNull()
	})
	it('pedir llamada es lo primero', () => {
		expect(proximaAccion(base({ pideLlamada: true, estado: 'oferta' }), ahora)).toMatchObject({ accion: 'llamar', urgencia: 'alta' })
	})
	it('lead nuevo sin llamar: urgente pasados 15 minutos', () => {
		expect(proximaAccion(base(), ahora)?.urgencia).toBe('alta')
		const reciente = base({ creadoEn: '2026-11-20T09:55:00Z' })
		expect(proximaAccion(reciente, ahora)?.urgencia).toBe('media')
	})
	it('oferta sin respuesta más de dos días: recordar a la cartera', () => {
		const c = base({ estado: 'oferta', primeraLlamadaEn: '2026-11-01T10:00:00Z', ofertaPresentadaEn: '2026-11-15T10:00:00Z' })
		expect(proximaAccion(c, ahora)?.accion).toBe('recordar_cartera')
	})
	it('oferta en plazo: esperar', () => {
		const c = base({ estado: 'oferta', primeraLlamadaEn: '2026-11-01T10:00:00Z', ofertaPresentadaEn: '2026-11-19T10:00:00Z' })
		expect(proximaAccion(c, ahora)?.accion).toBe('esperar_cartera')
	})
	it('oferta aceptada: enviar reserva', () => {
		const c = base({ estado: 'oferta', primeraLlamadaEn: '2026-11-01T10:00:00Z', ofertaAceptada: true })
		expect(proximaAccion(c, ahora)?.accion).toBe('enviar_reserva')
	})
	it('seguimiento según días desde el último contacto', () => {
		const c = base({ estado: 'en_seguimiento', primeraLlamadaEn: '2026-11-01T10:00:00Z', ultimoContactoEn: '2026-11-10T10:00:00Z' })
		expect(proximaAccion(c, ahora)).toMatchObject({ accion: 'seguimiento', urgencia: 'media' })
	})
})

describe('estadoEnFase y embudo', () => {
	it('detecta demora', () => {
		expect(estadoEnFase(base({ estadoDesde: '2026-11-01T10:00:00Z' }), ahora)).toEqual({ dias: 19, demora: true })
	})
	it('embudo acumulado', () => {
		const r = embudoAcumulado([{ estado: 'nuevo' }, { estado: 'oferta' }, { estado: 'vendido' }, { estado: 'caido' }])
		expect(r.map(f => f.total)).toEqual([3, 2, 2, 1, 1])
	})
})
