// Generador de datos de demostración. TODO es inventado: carteras, direcciones, personas, precios.
// Es determinista (misma semilla, mismos datos) para que las capturas y los tests sean estables;
// las fechas se calculan relativas a «ahora» para que el panel siempre parezca vivo.

import type {
	Activo,
	Cartera,
	Categoria,
	Cliente,
	Disponibilidad,
	EstadoCliente,
	Gestor,
	Interaccion,
	Ocupacion,
	TipoInmueble,
	TipoInteraccion,
} from '../../dominio/tipos'

const mulberry32 = (semilla: number) => () => {
	semilla |= 0
	semilla = (semilla + 0x6d2b79f5) | 0
	let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla)
	t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
	return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

const PROVINCIAS: { nombre: string; lat: number; lng: number; municipios: string[]; eurM2: number }[] = [
	{ nombre: 'Madrid', lat: 40.4168, lng: -3.7038, municipios: ['Madrid', 'Getafe', 'Alcalá de Henares', 'Móstoles'], eurM2: 3400 },
	{ nombre: 'Barcelona', lat: 41.3874, lng: 2.1686, municipios: ['Barcelona', 'Sabadell', 'Terrassa', 'Mataró'], eurM2: 3200 },
	{ nombre: 'Valencia', lat: 39.4699, lng: -0.3763, municipios: ['Valencia', 'Gandia', 'Sagunto', 'Torrent'], eurM2: 1900 },
	{ nombre: 'Alicante', lat: 38.3452, lng: -0.481, municipios: ['Alicante', 'Elche', 'Torrevieja', 'Benidorm'], eurM2: 1800 },
	{ nombre: 'Málaga', lat: 36.7213, lng: -4.4214, municipios: ['Málaga', 'Marbella', 'Vélez-Málaga', 'Fuengirola'], eurM2: 2900 },
	{ nombre: 'Sevilla', lat: 37.3891, lng: -5.9845, municipios: ['Sevilla', 'Dos Hermanas', 'Utrera', 'Écija'], eurM2: 1700 },
	{ nombre: 'Murcia', lat: 37.9922, lng: -1.1307, municipios: ['Murcia', 'Cartagena', 'Lorca', 'Molina de Segura'], eurM2: 1300 },
	{ nombre: 'Zaragoza', lat: 41.6488, lng: -0.8891, municipios: ['Zaragoza', 'Calatayud', 'Utebo', 'Ejea de los Caballeros'], eurM2: 1700 },
	{ nombre: 'Toledo', lat: 39.8628, lng: -4.0273, municipios: ['Toledo', 'Talavera de la Reina', 'Illescas', 'Seseña'], eurM2: 1100 },
	{ nombre: 'Almería', lat: 36.834, lng: -2.4637, municipios: ['Almería', 'Roquetas de Mar', 'El Ejido', 'Níjar'], eurM2: 1200 },
]

// calles genéricas inventadas para la demo
const CALLES = ['Calle del Olivo', 'Avenida de los Almendros', 'Calle Mayor', 'Calle de la Fuente', 'Paseo del Río', 'Calle de las Acacias', 'Avenida del Mar', 'Calle del Molino', 'Plaza de la Estación', 'Calle de los Tilos', 'Camino del Pinar', 'Calle Nueva']

export const CARTERAS: Cartera[] = [
	{ id: 'k-alfa', nombre: 'Cartera Alfa', margen: 0.08 },
	{ id: 'k-beta', nombre: 'Cartera Beta', margen: 0.1 },
	{ id: 'k-gamma', nombre: 'Cartera Gamma', margen: 0.06 },
	{ id: 'k-delta', nombre: 'Cartera Delta', margen: 0.12 },
]

export const GESTORES: Gestor[] = [
	{ id: 'g-1', nombre: 'Marta Vidal', iniciales: 'MV' },
	{ id: 'g-2', nombre: 'Diego Navarro', iniciales: 'DN' },
	{ id: 'g-3', nombre: 'Sara Domínguez', iniciales: 'SD' },
	{ id: 'g-4', nombre: 'Hugo Castell', iniciales: 'HC' },
]

const NOMBRES = ['Lucía', 'Javier', 'Elena', 'Marcos', 'Irene', 'Raúl', 'Nuria', 'Óscar', 'Carmen', 'Iván', 'Beatriz', 'Tomás', 'Silvia', 'Gonzalo', 'Paula', 'Rubén', 'Alicia', 'Víctor', 'Rocío', 'Andrés', 'Noelia', 'Samuel', 'Inés', 'Mario']
const APELLIDOS = ['Romero', 'Molina', 'Ortega', 'Delgado', 'Castro', 'Rubio', 'Marín', 'Sanz', 'Iglesias', 'Medina', 'Garrido', 'Cortés', 'Lozano', 'Guerrero', 'Prieto', 'Méndez']
const EMPRESAS = ['Inversiones Horizonte SL', 'Patrimonio Cierzo SL', 'Rentas del Sur SL', 'Grupo Lienzo Capital', null, null, null, null]

const TIPOS_PESO: [TipoInmueble, number][] = [['vivienda', 60], ['local', 12], ['nave', 8], ['oficina', 6], ['suelo', 6], ['garaje', 8]]
const CATEGORIAS_PESO: [Categoria | null, number][] = [['REO', 45], ['NPL', 28], ['CDR', 14], ['SUBASTA', 9], [null, 4]]

export interface DatosDemo {
	carteras: Cartera[]
	gestores: Gestor[]
	activos: Activo[]
	clientes: Cliente[]
	interacciones: Interaccion[]
}

export const generarDatosDemo = (ahora = new Date(), semilla = 20261101): DatosDemo => {
	const r = mulberry32(semilla)
	const entre = (a: number, b: number) => a + r() * (b - a)
	const entero = (a: number, b: number) => Math.floor(entre(a, b + 1))
	const elegir = <T>(xs: readonly T[]): T => xs[Math.floor(r() * xs.length)]
	const ponderado = <T>(xs: [T, number][]): T => {
		const total = xs.reduce((s, [, p]) => s + p, 0)
		let x = r() * total
		for (const [v, p] of xs) if ((x -= p) < 0) return v
		return xs[xs.length - 1][0]
	}
	const hace = (dias: number) => new Date(ahora.getTime() - dias * 86_400_000).toISOString()
	const redondo = (n: number, paso = 500) => Math.round(n / paso) * paso

	const activos: Activo[] = []
	for (let i = 1; i <= 72; i++) {
		const prov = elegir(PROVINCIAS)
		const municipio = elegir(prov.municipios)
		const tipo = ponderado(TIPOS_PESO)
		const categoria = ponderado(CATEGORIAS_PESO)
		const superficie =
			tipo === 'vivienda' ? entero(45, 140) : tipo === 'nave' ? entero(300, 1800) : tipo === 'suelo' ? entero(400, 5000) : tipo === 'garaje' ? entero(10, 25) : entero(40, 300)
		const factorTipo = { vivienda: 1, local: 0.8, nave: 0.25, oficina: 0.9, suelo: 0.08, garaje: 0.6 }[tipo]
		const valoracion = redondo(superficie * prov.eurM2 * factorTipo * entre(0.75, 1.2), 1000)
		const precioCartera = categoria === 'SUBASTA' ? null : redondo(valoracion * entre(0.45, 0.85))
		const deuda = categoria === 'NPL' || categoria === 'CDR' ? redondo(valoracion * entre(0.7, 1.4), 1000) : null
		const disponibilidad: Disponibilidad = ponderado([
			['disponible', 74],
			['pendiente_confirmar', 10],
			['reservado', 10],
			['vendido', 6],
		])
		const ocupacion: Ocupacion =
			categoria === 'REO' ? ponderado([['libre', 55], ['ocupado', 20], ['alquilado', 15], ['desconocida', 10]]) : ponderado([['desconocida', 50], ['libre', 30], ['ocupado', 20]])
		const creado = entero(1, 120)
		const etiquetaTipo = { vivienda: 'Vivienda', local: 'Local comercial', nave: 'Nave industrial', oficina: 'Oficina', suelo: 'Suelo urbano', garaje: 'Plaza de garaje' }[tipo]
		activos.push({
			id: `a-${String(i).padStart(3, '0')}`,
			referencia: `TS-${String(1000 + i * 7)}`,
			titulo: tipo === 'vivienda' ? `${etiquetaTipo} de ${entero(1, 4)} dormitorios en ${municipio}` : `${etiquetaTipo} en ${municipio}`,
			categoria,
			tipo,
			provincia: prov.nombre,
			municipio,
			direccion: `${elegir(CALLES)}, ${entero(1, 120)}`,
			lat: +(prov.lat + entre(-0.25, 0.25)).toFixed(5),
			lng: +(prov.lng + entre(-0.3, 0.3)).toFixed(5),
			superficie,
			habitaciones: tipo === 'vivienda' ? entero(1, 4) : null,
			banos: tipo === 'vivienda' ? entero(1, 2) : null,
			anioConstruccion: tipo === 'suelo' ? null : entero(1965, 2015),
			carteraId: elegir(CARTERAS).id,
			precioCartera,
			deuda,
			valoracion,
			precioManual: r() < 0.05 && precioCartera ? redondo(precioCartera * 1.05, 1000) - 100 : null,
			rentaMensualEstimada: tipo === 'suelo' ? null : redondo((valoracion * entre(0.045, 0.075)) / 12, 10),
			disponibilidad,
			ocupacion,
			pasoEjecucion: categoria === 'NPL' || categoria === 'CDR' ? entero(0, categoria === 'CDR' ? 9 : 7) : null,
			creadoEn: hace(creado),
			actualizadoEn: hace(Math.max(0, creado - entero(0, 30))),
		})
	}

	const ESTADOS_PESO: [EstadoCliente, number][] = [
		['nuevo', 7],
		['en_conversacion', 4],
		['cualificado', 4],
		['en_seguimiento', 8],
		['oferta', 6],
		['contrato_enviado', 2],
		['reservado_arras', 3],
		['escritura', 2],
		['vendido', 3],
		['caido', 3],
	]

	const clientes: Cliente[] = []
	const interacciones: Interaccion[] = []
	const disponibles = activos.filter(a => a.disponibilidad !== 'vendido')
	for (let i = 1; i <= 42; i++) {
		const nombre = `${elegir(NOMBRES)} ${elegir(APELLIDOS)}`
		const estado = ponderado(ESTADOS_PESO)
		const alta = entre(0.005, 90)
		const enFase = Math.min(alta, entre(0, 25))
		const llamado = estado !== 'nuevo' || r() < 0.3
		const empresa = elegir(EMPRESAS)
		const id = `c-${String(i).padStart(3, '0')}`
		const gestor = elegir(GESTORES)
		const interes = r() < 0.85 ? elegir(disponibles) : null
		const presupuestoMax = redondo(entre(60_000, 600_000), 10_000)
		clientes.push({
			id,
			nombre,
			empresa,
			email: `${nombre.split(' ')[0].normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase()}.${i}@example.com`,
			telefono: `+00 555 01 ${String(i).padStart(2, '0')}`,
			estado,
			estadoDesde: hace(enFase),
			creadoEn: hace(alta),
			gestorId: gestor.id,
			confidencialidadFirmada: estado !== 'nuevo' || r() < 0.4,
			primeraLlamadaEn: llamado ? hace(Math.max(0, alta - entre(0, 2))) : null,
			ultimoContactoEn: llamado ? hace(entre(0, Math.min(alta, 14))) : null,
			pideLlamada: r() < 0.08,
			ofertaPresentadaEn: estado === 'oferta' && r() < 0.7 ? hace(entre(0, 6)) : null,
			ofertaAceptada: estado === 'oferta' ? ponderado<boolean | null>([[null, 6], [true, 2], [false, 1]]) : null,
			activoInteresId: interes?.id ?? null,
			capital: redondo(presupuestoMax * entre(0.3, 1.2), 10_000),
			preferencias:
				r() < 0.85
					? {
							provincias: [...new Set([interes?.provincia ?? elegir(PROVINCIAS).nombre, elegir(PROVINCIAS).nombre])],
							tipos: [...new Set<TipoInmueble>([interes?.tipo ?? 'vivienda', ...(r() < 0.4 ? (['local'] as TipoInmueble[]) : [])])],
							categorias: r() < 0.5 ? ['REO'] : r() < 0.5 ? ['REO', 'NPL'] : ['NPL', 'CDR'],
							presupuestoMin: r() < 0.5 ? redondo(presupuestoMax * 0.3, 10_000) : null,
							presupuestoMax,
							rentabilidadMin: r() < 0.5 ? +entre(0.04, 0.07).toFixed(3) : null,
							aceptaOcupado: r() < 0.4,
						}
					: null,
		})
		const nInter = llamado ? entero(1, 5) : 0
		const TIPOS_I: TipoInteraccion[] = ['llamada', 'correo', 'whatsapp', 'visita', 'nota']
		const RESUMENES: Record<TipoInteraccion, string[]> = {
			llamada: ['Primera llamada: busca rentabilidad en alquiler', 'Pide más fotos y nota simple', 'Confirma interés y quiere visitar', 'Comenta que financia con su banco'],
			correo: ['Enviado dosier del activo', 'Enviado acuerdo de confidencialidad', 'Recibida documentación de fondos'],
			whatsapp: ['Pregunta por el estado de ocupación', 'Envía oferta orientativa', 'Pide llamada por la tarde'],
			visita: ['Visita exterior con el gestor', 'Visita con su arquitecto'],
			nota: ['Perfil inversor con experiencia en NPL', 'Prefiere operaciones con posesión rápida'],
		}
		for (let j = 0; j < nInter; j++) {
			const tipo = elegir(TIPOS_I)
			interacciones.push({
				id: `${id}-i${j}`,
				clienteId: id,
				gestorId: gestor.id,
				tipo,
				resumen: elegir(RESUMENES[tipo]),
				fecha: hace(entre(0, Math.min(alta, 30))),
			})
		}
	}
	interacciones.sort((a, b) => b.fecha.localeCompare(a.fecha))
	return { carteras: CARTERAS, gestores: GESTORES, activos, clientes, interacciones }
}
