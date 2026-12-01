// Implementación sobre Supabase (PostgREST). Solo se usa en el servidor: la clave de servicio
// nunca llega al navegador. Las tablas y columnas son las de supabase/schema.sql.
import { createClient } from '@supabase/supabase-js'

import { aplicarFiltro, conPrecio } from '../../dominio/filtros'
import type { Activo, Cartera, Cliente, Gestor, Interaccion } from '../../dominio/tipos'
import type { Repositorio } from '../repositorio'

type Fila = Record<string, unknown>

const n = (v: unknown): number | null => (v == null ? null : Number(v))

const activoDeFila = (f: Fila): Activo => ({
	id: String(f.id),
	referencia: String(f.referencia),
	titulo: String(f.titulo),
	categoria: (f.categoria as Activo['categoria']) ?? null,
	tipo: f.tipo as Activo['tipo'],
	provincia: String(f.provincia),
	municipio: String(f.municipio),
	direccion: String(f.direccion),
	lat: Number(f.lat),
	lng: Number(f.lng),
	superficie: Number(f.superficie),
	habitaciones: n(f.habitaciones),
	banos: n(f.banos),
	anioConstruccion: n(f.anio_construccion),
	carteraId: String(f.cartera_id),
	precioCartera: n(f.precio_cartera),
	deuda: n(f.deuda),
	valoracion: n(f.valoracion),
	precioManual: n(f.precio_manual),
	rentaMensualEstimada: n(f.renta_mensual_estimada),
	disponibilidad: f.disponibilidad as Activo['disponibilidad'],
	ocupacion: f.ocupacion as Activo['ocupacion'],
	pasoEjecucion: n(f.paso_ejecucion),
	creadoEn: String(f.creado_en),
	actualizadoEn: String(f.actualizado_en),
})

const clienteDeFila = (f: Fila): Cliente => ({
	id: String(f.id),
	nombre: String(f.nombre),
	empresa: (f.empresa as string) ?? null,
	email: String(f.email),
	telefono: String(f.telefono),
	estado: f.estado as Cliente['estado'],
	estadoDesde: String(f.estado_desde),
	creadoEn: String(f.creado_en),
	gestorId: String(f.gestor_id),
	confidencialidadFirmada: Boolean(f.confidencialidad_firmada),
	primeraLlamadaEn: (f.primera_llamada_en as string) ?? null,
	ultimoContactoEn: (f.ultimo_contacto_en as string) ?? null,
	pideLlamada: Boolean(f.pide_llamada),
	ofertaPresentadaEn: (f.oferta_presentada_en as string) ?? null,
	ofertaAceptada: (f.oferta_aceptada as boolean | null) ?? null,
	activoInteresId: (f.activo_interes_id as string) ?? null,
	capital: n(f.capital),
	preferencias: (f.preferencias as Cliente['preferencias']) ?? null,
})

const interaccionDeFila = (f: Fila): Interaccion => ({
	id: String(f.id),
	clienteId: String(f.cliente_id),
	gestorId: String(f.gestor_id),
	tipo: f.tipo as Interaccion['tipo'],
	resumen: String(f.resumen),
	fecha: String(f.fecha),
})

export const crearRepositorioSupabase = (url: string, clave: string): Repositorio => {
	const db = createClient(url, clave, { auth: { persistSession: false } })

	const consulta = async <T>(p: PromiseLike<{ data: unknown; error: { message: string } | null }>, mapa: (f: Fila) => T): Promise<T[]> => {
		const { data, error } = await p
		if (error) throw new Error(`Supabase: ${error.message}`)
		return ((data as Fila[]) ?? []).map(mapa)
	}

	const carteras = () =>
		consulta(db.from('carteras').select('id, nombre, margen').order('nombre'), f => ({ id: String(f.id), nombre: String(f.nombre), margen: Number(f.margen) }) as Cartera)

	const activos = async () => {
		const [filas, ks] = await Promise.all([consulta(db.from('activos').select('*'), activoDeFila), carteras()])
		const mapa = new Map(ks.map(k => [k.id, k]))
		// el precio publicado se calcula aquí, con el mismo motor que el modo demo
		return filas.map(a => conPrecio(a, mapa.get(a.carteraId)))
	}

	return {
		modo: 'supabase',
		listarActivos: async (filtro = {}) => aplicarFiltro(await activos(), filtro),
		obtenerActivo: async id => (await activos()).find(a => a.id === id) ?? null,
		listarCarteras: carteras,
		listarGestores: () =>
			consulta(db.from('gestores').select('id, nombre, iniciales').order('nombre'), f => ({ id: String(f.id), nombre: String(f.nombre), iniciales: String(f.iniciales) }) as Gestor),
		listarClientes: () => consulta(db.from('clientes').select('*').order('creado_en', { ascending: false }), clienteDeFila),
		obtenerCliente: async id => (await consulta(db.from('clientes').select('*').eq('id', id).limit(1), clienteDeFila))[0] ?? null,
		listarInteracciones: (clienteId, limite = 50) => {
			let q = db.from('interacciones').select('*').order('fecha', { ascending: false }).limit(limite)
			if (clienteId) q = q.eq('cliente_id', clienteId)
			return consulta(q, interaccionDeFila)
		},
	}
}
