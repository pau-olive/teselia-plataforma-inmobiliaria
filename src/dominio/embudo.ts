// Embudo comercial. La base de datos guarda un estado fino por cliente (diez estados); el equipo
// trabaja con cinco fases visuales. Este fichero es el mapeo entre ambos y la regla de «próxima
// acción»: una función PURA que, con los datos que ya existen en la fila del cliente, dice qué
// toca hacer ahora, por qué y con qué urgencia. No escribe nada ni cambia fases.

import { diasEntre } from './formato'
import type { Cliente, EstadoCliente } from './tipos'

export const FASES = [
	{ clave: 'nuevo', nombre: 'Nuevo', diasObjetivo: 3 },
	{ clave: 'contactado', nombre: 'Contactado', diasObjetivo: 7 },
	{ clave: 'oferta', nombre: 'Oferta', diasObjetivo: 7 },
	{ clave: 'reservado', nombre: 'Reservado', diasObjetivo: 14 },
	{ clave: 'escritura', nombre: 'Escritura', diasObjetivo: 21 },
] as const

export type ClaveFase = (typeof FASES)[number]['clave']

const FASE_DE_ESTADO: Record<EstadoCliente, ClaveFase | null> = {
	nuevo: 'nuevo',
	en_conversacion: 'nuevo',
	cualificado: 'nuevo',
	en_seguimiento: 'contactado',
	oferta: 'oferta',
	contrato_enviado: 'reservado',
	reservado_arras: 'reservado',
	escritura: 'escritura',
	vendido: 'escritura',
	// una operación caída no ocupa ninguna columna del tablero
	caido: null,
}

export const faseDeEstado = (estado: EstadoCliente): ClaveFase | null => FASE_DE_ESTADO[estado]

export const ETIQUETA_ESTADO: Record<EstadoCliente, string> = {
	nuevo: 'Nuevo',
	en_conversacion: 'En conversación',
	cualificado: 'Cualificado',
	en_seguimiento: 'En seguimiento',
	oferta: 'Oferta',
	contrato_enviado: 'Contrato enviado',
	reservado_arras: 'Reservado (arras)',
	escritura: 'Escritura',
	vendido: 'Vendido',
	caido: 'Caído',
}

export type Urgencia = 'alta' | 'media' | 'baja'

export interface ProximaAccion {
	accion: 'llamar' | 'confirmar_oferta' | 'recordar_cartera' | 'esperar_cartera' | 'enviar_reserva' | 'ver_documentos' | 'proponer_activo' | 'seguimiento'
	texto: string
	motivo: string
	urgencia: Urgencia
}

const MINUTOS_LLAMADA_URGENTE = 15
const DIAS_RESPUESTA_CARTERA = 2

// Reglas por prioridad: la primera que se cumple gana.
export const proximaAccion = (c: Cliente, ahora: Date): ProximaAccion | null => {
	if (c.estado === 'caido' || c.estado === 'vendido') return null

	const minutosDesdeAlta = (ahora.getTime() - new Date(c.creadoEn).getTime()) / 60_000

	if (c.pideLlamada) {
		return { accion: 'llamar', texto: 'Llamar', motivo: 'Ha pedido que le llamen', urgencia: 'alta' }
	}

	if (faseDeEstado(c.estado) === 'nuevo' && !c.primeraLlamadaEn) {
		return {
			accion: 'llamar',
			texto: 'Primera llamada',
			motivo: c.confidencialidadFirmada ? 'Acuerdo de confidencialidad firmado y sin llamar' : 'Cliente nuevo sin llamar',
			urgencia: minutosDesdeAlta > MINUTOS_LLAMADA_URGENTE ? 'alta' : 'media',
		}
	}

	if (c.estado === 'oferta') {
		if (c.ofertaAceptada === true) {
			return { accion: 'enviar_reserva', texto: 'Llamar y enviar reserva', motivo: 'La cartera ha aceptado la oferta', urgencia: 'alta' }
		}
		if (c.ofertaAceptada === false) {
			return { accion: 'proponer_activo', texto: 'Proponer otro activo', motivo: 'La cartera ha rechazado la oferta', urgencia: 'media' }
		}
		if (c.ofertaPresentadaEn) {
			const dias = diasEntre(c.ofertaPresentadaEn, ahora)
			return dias > DIAS_RESPUESTA_CARTERA
				? { accion: 'recordar_cartera', texto: 'Recordar a la cartera', motivo: `Oferta sin respuesta desde hace ${dias} días`, urgencia: 'media' }
				: { accion: 'esperar_cartera', texto: 'Esperar respuesta', motivo: 'Oferta presentada, aún en plazo', urgencia: 'baja' }
		}
		return { accion: 'confirmar_oferta', texto: 'Confirmar oferta', motivo: 'En fase de oferta sin oferta registrada', urgencia: 'media' }
	}

	if (c.estado === 'contrato_enviado' || c.estado === 'reservado_arras' || c.estado === 'escritura') {
		return { accion: 'ver_documentos', texto: 'Revisar documentación', motivo: 'Operación en cierre', urgencia: 'media' }
	}

	if (!c.activoInteresId) {
		return { accion: 'proponer_activo', texto: 'Proponer activos afines', motivo: 'Sin activo de interés asignado', urgencia: 'baja' }
	}

	const ultimo = c.ultimoContactoEn ?? c.primeraLlamadaEn ?? c.creadoEn
	const dias = diasEntre(ultimo, ahora)
	return {
		accion: 'seguimiento',
		texto: 'Hacer seguimiento',
		motivo: dias === 0 ? 'Contactado hoy' : `Último contacto hace ${dias} días`,
		urgencia: dias > 7 ? 'media' : 'baja',
	}
}

export interface EstadoFase {
	dias: number
	demora: boolean
}

// Días que lleva el cliente en su fase y si supera el objetivo de la fase.
export const estadoEnFase = (c: Cliente, ahora: Date): EstadoFase | null => {
	const fase = faseDeEstado(c.estado)
	if (!fase) return null
	const def = FASES.find(f => f.clave === fase)!
	const dias = diasEntre(c.estadoDesde, ahora)
	return { dias, demora: c.estado !== 'vendido' && dias > def.diasObjetivo }
}

// Embudo acumulado: cuántos clientes han llegado AL MENOS a cada fase (un cliente en «Oferta»
// también cuenta en «Nuevo» y en «Contactado»). Los caídos no cuentan.
export const embudoAcumulado = (clientes: Pick<Cliente, 'estado'>[]): { clave: ClaveFase; nombre: string; total: number }[] => {
	const indices = clientes
		.map(c => faseDeEstado(c.estado))
		.filter((f): f is ClaveFase => f !== null)
		.map(f => FASES.findIndex(x => x.clave === f))
	return FASES.map((f, i) => ({ clave: f.clave, nombre: f.nombre, total: indices.filter(x => x >= i).length }))
}
