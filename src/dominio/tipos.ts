// Tipos de dominio compartidos por toda la aplicación. No dependen de la fuente de datos:
// el repositorio de demo y el de Supabase devuelven exactamente estas formas.

export const CATEGORIAS = ['REO', 'NPL', 'CDR', 'SUBASTA'] as const
export type Categoria = (typeof CATEGORIAS)[number]

export const TIPOS_INMUEBLE = ['vivienda', 'local', 'nave', 'oficina', 'suelo', 'garaje'] as const
export type TipoInmueble = (typeof TIPOS_INMUEBLE)[number]

export type Disponibilidad = 'disponible' | 'reservado' | 'vendido' | 'pendiente_confirmar'

export type Ocupacion = 'libre' | 'ocupado' | 'alquilado' | 'desconocida'

export interface Cartera {
	id: string
	nombre: string
	// margen comercial que aplica la plataforma sobre el precio de la cartera (0,08 = 8 %)
	margen: number
}

export interface Activo {
	id: string
	referencia: string
	titulo: string
	categoria: Categoria | null
	tipo: TipoInmueble
	provincia: string
	municipio: string
	direccion: string
	lat: number
	lng: number
	superficie: number
	habitaciones: number | null
	banos: number | null
	anioConstruccion: number | null
	carteraId: string
	// precio que pide la cartera (coste para la plataforma; nunca se enseña al inversor)
	precioCartera: number | null
	// deuda pendiente del préstamo (solo NPL/CDR)
	deuda: number | null
	// valoración de mercado (portal o tasación)
	valoracion: number | null
	// precio fijado a mano por el equipo: gana a todas las reglas
	precioManual: number | null
	rentaMensualEstimada: number | null
	disponibilidad: Disponibilidad
	ocupacion: Ocupacion
	// paso actual del procedimiento de ejecución hipotecaria (solo NPL/CDR), ver ejecucion-hipotecaria.ts
	pasoEjecucion: number | null
	creadoEn: string
	actualizadoEn: string
}

export const ESTADOS_CLIENTE = [
	'nuevo',
	'en_conversacion',
	'cualificado',
	'en_seguimiento',
	'oferta',
	'contrato_enviado',
	'reservado_arras',
	'escritura',
	'vendido',
	'caido',
] as const
export type EstadoCliente = (typeof ESTADOS_CLIENTE)[number]

export interface PreferenciasInversor {
	provincias: string[]
	tipos: TipoInmueble[]
	categorias: Categoria[]
	presupuestoMin: number | null
	presupuestoMax: number | null
	// rentabilidad bruta mínima que busca (0,06 = 6 %)
	rentabilidadMin: number | null
	aceptaOcupado: boolean
}

export interface Cliente {
	id: string
	nombre: string
	empresa: string | null
	email: string
	telefono: string
	estado: EstadoCliente
	estadoDesde: string
	creadoEn: string
	gestorId: string
	confidencialidadFirmada: boolean
	primeraLlamadaEn: string | null
	ultimoContactoEn: string | null
	pideLlamada: boolean
	ofertaPresentadaEn: string | null
	ofertaAceptada: boolean | null
	activoInteresId: string | null
	capital: number | null
	preferencias: PreferenciasInversor | null
}

export interface Gestor {
	id: string
	nombre: string
	iniciales: string
}

export type TipoInteraccion = 'llamada' | 'correo' | 'whatsapp' | 'visita' | 'nota'

export interface Interaccion {
	id: string
	clienteId: string
	gestorId: string
	tipo: TipoInteraccion
	resumen: string
	fecha: string
}
