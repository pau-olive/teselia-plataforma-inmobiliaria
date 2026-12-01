'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

import { IconoEdificio, IconoMapa, IconoPanel, IconoPersonas } from './iconos'

const ENLACES = [
	{ href: '/', texto: 'Panel', Icono: IconoPanel },
	{ href: '/activos', texto: 'Activos', Icono: IconoEdificio },
	{ href: '/mapa', texto: 'Mapa', Icono: IconoMapa },
	{ href: '/clientes', texto: 'Clientes', Icono: IconoPersonas },
]

export const Navegacion = () => {
	const ruta = usePathname()
	return (
		<nav className="flex flex-col gap-1">
			{ENLACES.map(({ href, texto, Icono }) => {
				const activo = href === '/' ? ruta === '/' : ruta.startsWith(href)
				return (
					<Link
						key={href}
						href={href}
						className={`flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition ${
							activo ? 'bg-white/10 text-white' : 'text-slate-400 hover:bg-white/5 hover:text-slate-200'
						}`}
					>
						<Icono />
						{texto}
					</Link>
				)
			})}
		</nav>
	)
}
