import type { Metadata } from 'next'

import { Mapa } from '@/componentes/mapa'
import { Cabecera } from '@/componentes/ui'
import { repositorio } from '@/datos'
import { COLOR_MAPA, ETIQUETA_CATEGORIA } from '@/dominio/categorias'
import { euros } from '@/dominio/formato'
import { CATEGORIAS } from '@/dominio/tipos'

export const metadata: Metadata = { title: 'Mapa' }
export const dynamic = 'force-dynamic'

export default async function PaginaMapa() {
	const activos = await repositorio().listarActivos({ soloDisponibles: true })
	const puntos = activos.map(a => ({
		id: a.id,
		lat: a.lat,
		lng: a.lng,
		color: COLOR_MAPA[a.categoria ?? 'sin'],
		titulo: `${a.referencia} · ${a.titulo}`,
		subtitulo: a.precioPublicado ? euros(a.precioPublicado) : 'Consultar precio',
		href: `/activos/${a.id}`,
	}))
	return (
		<>
			<Cabecera
				titulo="Mapa de activos"
				subtitulo={`${activos.length} activos disponibles. Ubicaciones aproximadas.`}
				acciones={
					<ul className="flex flex-wrap gap-3 text-xs text-slate-600">
						{CATEGORIAS.map(c => (
							<li key={c} className="flex items-center gap-1.5">
								<span className="size-2.5 rounded-full" style={{ background: COLOR_MAPA[c] }} />
								{ETIQUETA_CATEGORIA[c]}
							</li>
						))}
					</ul>
				}
			/>
			<Mapa puntos={puntos} />
		</>
	)
}
