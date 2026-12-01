// Cronología de una ejecución hipotecaria en España (Ley de Enjuiciamiento Civil). Los pasos son
// conocimiento de dominio y son fijos; lo único variable es EN QUÉ paso está cada activo. Los meses
// indican, de forma orientativa, el tiempo que RESTA hasta tener la posesión en un escenario
// favorable (sin oposición, inmueble libre, juzgado con carga media).

export type FaseEjecucion = 'previo' | 'inicial' | 'subasta' | 'final'

export interface PasoEjecucion {
	id: number
	titulo: string
	detalle: string
	mesesRestantes: [number, number]
	fase: FaseEjecucion
}

export const FASES_EJECUCION: { clave: FaseEjecucion; nombre: string; color: string }[] = [
	{ clave: 'previo', nombre: 'Previo a la compra', color: 'bg-slate-400' },
	{ clave: 'inicial', nombre: 'Fase inicial', color: 'bg-amber-500' },
	{ clave: 'subasta', nombre: 'Rumbo a subasta', color: 'bg-sky-500' },
	{ clave: 'final', nombre: 'Recta final', color: 'bg-emerald-500' },
]

export const PASOS_EJECUCION: PasoEjecucion[] = [
	{ id: 0, titulo: 'Compra del crédito', detalle: 'Cesión del préstamo y sucesión procesal', mesesRestantes: [18, 24], fase: 'previo' },
	{ id: 1, titulo: 'Demanda ejecutiva', detalle: 'Presentación de la demanda (art. 685 LEC)', mesesRestantes: [16, 22], fase: 'inicial' },
	{ id: 2, titulo: 'Despacho de ejecución', detalle: 'Auto que admite la demanda', mesesRestantes: [14, 20], fase: 'inicial' },
	{ id: 3, titulo: 'Requerimiento de pago', detalle: 'Notificación al deudor (art. 686 LEC)', mesesRestantes: [12, 18], fase: 'inicial' },
	{ id: 4, titulo: 'Certificación de cargas', detalle: 'El registro informa de titularidad y cargas (art. 688 LEC)', mesesRestantes: [10, 15], fase: 'inicial' },
	{ id: 5, titulo: 'Convocatoria de subasta', detalle: 'Publicación del edicto en el portal oficial', mesesRestantes: [7, 10], fase: 'subasta' },
	{ id: 6, titulo: 'Celebración de la subasta', detalle: 'Veinte días naturales de pujas electrónicas', mesesRestantes: [5, 8], fase: 'subasta' },
	{ id: 7, titulo: 'Decreto de adjudicación', detalle: 'Aprobación del remate o adjudicación al acreedor', mesesRestantes: [3, 5], fase: 'final' },
	{ id: 8, titulo: 'Testimonio e inscripción', detalle: 'Inscripción en el registro y cancelación de cargas', mesesRestantes: [1, 3], fase: 'final' },
	{ id: 9, titulo: 'Toma de posesión', detalle: 'Entrega de llaves o lanzamiento', mesesRestantes: [0, 0], fase: 'final' },
]

export const pasoPorId = (id: number | null | undefined): PasoEjecucion | null =>
	id == null ? null : (PASOS_EJECUCION.find(p => p.id === id) ?? null)

// Progreso de 0 a 1 en el procedimiento.
export const progresoEjecucion = (id: number | null | undefined): number | null => {
	const paso = pasoPorId(id)
	if (!paso) return null
	return paso.id / (PASOS_EJECUCION.length - 1)
}

export const textoMesesRestantes = (id: number | null | undefined): string => {
	const paso = pasoPorId(id)
	if (!paso) return 'Sin datos del procedimiento'
	const [a, b] = paso.mesesRestantes
	if (b === 0) return 'Posesión obtenida'
	return a === b ? `${a} meses` : `${a}–${b} meses`
}
