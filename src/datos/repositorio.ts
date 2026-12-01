// Puerto de datos: las páginas solo hablan con esta interfaz. Hay dos implementaciones:
// - demo: datos inventados en memoria (por defecto, sin configuración)
// - supabase: tablas de supabase/schema.sql a través de PostgREST
import type { ActivoConPrecio, FiltroActivos } from '../dominio/filtros'
import type { Cartera, Cliente, Gestor, Interaccion } from '../dominio/tipos'

export interface Repositorio {
	modo: 'demo' | 'supabase'
	listarActivos(filtro?: FiltroActivos): Promise<ActivoConPrecio[]>
	obtenerActivo(id: string): Promise<ActivoConPrecio | null>
	listarCarteras(): Promise<Cartera[]>
	listarGestores(): Promise<Gestor[]>
	listarClientes(): Promise<Cliente[]>
	obtenerCliente(id: string): Promise<Cliente | null>
	listarInteracciones(clienteId?: string, limite?: number): Promise<Interaccion[]>
}
