import { aplicarFiltro, conPrecio } from '../../dominio/filtros'
import type { Repositorio } from '../repositorio'
import { generarDatosDemo } from './semilla'
import type { DatosDemo } from './semilla'

// los datos se regeneran una vez al día: deterministas, pero con fechas relativas a hoy
let cache: { dia: string; datos: DatosDemo } | null = null
const datos = (): DatosDemo => {
	const hoy = new Date()
	const dia = hoy.toISOString().slice(0, 10)
	if (!cache || cache.dia !== dia) {
		hoy.setUTCHours(9, 0, 0, 0)
		cache = { dia, datos: generarDatosDemo(hoy) }
	}
	return cache.datos
}

export const crearRepositorioDemo = (): Repositorio => {
	const activosConPrecio = () => {
		const d = datos()
		const carteras = new Map(d.carteras.map(c => [c.id, c]))
		return d.activos.map(a => conPrecio(a, carteras.get(a.carteraId)))
	}
	return {
		modo: 'demo',
		listarActivos: async (filtro = {}) => aplicarFiltro(activosConPrecio(), filtro),
		obtenerActivo: async id => activosConPrecio().find(a => a.id === id) ?? null,
		listarCarteras: async () => datos().carteras,
		listarGestores: async () => datos().gestores,
		listarClientes: async () => datos().clientes,
		obtenerCliente: async id => datos().clientes.find(c => c.id === id) ?? null,
		listarInteracciones: async (clienteId, limite = 50) =>
			datos()
				.interacciones.filter(i => !clienteId || i.clienteId === clienteId)
				.slice(0, limite),
	}
}
