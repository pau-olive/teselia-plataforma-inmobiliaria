import type { Metadata } from 'next'
import Link from 'next/link'

import { IconoReloj } from '@/componentes/iconos'
import { Avatar, Cabecera, ChipUrgencia } from '@/componentes/ui'
import { repositorio } from '@/datos'
import { ETIQUETA_ESTADO, FASES, estadoEnFase, faseDeEstado, proximaAccion } from '@/dominio/embudo'
import { euros } from '@/dominio/formato'

export const metadata: Metadata = { title: 'Clientes' }
export const dynamic = 'force-dynamic'

type Props = { searchParams: Promise<{ gestor?: string }> }

export default async function Clientes({ searchParams }: Props) {
	const { gestor: filtroGestor } = await searchParams
	const repo = repositorio()
	const [clientes, gestores, activos] = await Promise.all([repo.listarClientes(), repo.listarGestores(), repo.listarActivos()])
	const ahora = new Date()
	const gestor = new Map(gestores.map(g => [g.id, g]))
	const activo = new Map(activos.map(a => [a.id, a]))
	const visibles = clientes.filter(c => !filtroGestor || c.gestorId === filtroGestor)
	const caidos = visibles.filter(c => faseDeEstado(c.estado) === null).length

	return (
		<>
			<Cabecera
				titulo="Clientes"
				subtitulo={`${visibles.length} clientes · ${caidos} operaciones caídas fuera del tablero`}
				acciones={
					<div className="flex flex-wrap gap-1 text-sm">
						<Link href="/clientes" className={`rounded-lg px-3 py-1.5 ${!filtroGestor ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
							Todo el equipo
						</Link>
						{gestores.map(g => (
							<Link key={g.id} href={`/clientes?gestor=${g.id}`} className={`rounded-lg px-3 py-1.5 ${filtroGestor === g.id ? 'bg-slate-900 text-white' : 'bg-white text-slate-600 ring-1 ring-slate-200'}`}>
								{g.nombre.split(' ')[0]}
							</Link>
						))}
					</div>
				}
			/>

			<div className="grid grid-cols-1 gap-4 md:grid-cols-3 xl:grid-cols-5">
				{FASES.map(fase => {
					const columna = visibles
						.filter(c => faseDeEstado(c.estado) === fase.clave)
						.sort((a, b) => a.estadoDesde.localeCompare(b.estadoDesde))
					return (
						<section key={fase.clave} className="rounded-xl bg-slate-100/70 p-3">
							<header className="mb-3 flex items-center justify-between px-1">
								<h2 className="text-sm font-semibold text-slate-700">{fase.nombre}</h2>
								<span className="rounded-full bg-white px-2 text-xs text-slate-500 tabular-nums">{columna.length}</span>
							</header>
							<ul className="space-y-2.5">
								{columna.map(c => {
									const accion = proximaAccion(c, ahora)
									const enFase = estadoEnFase(c, ahora)
									const interes = c.activoInteresId ? activo.get(c.activoInteresId) : null
									return (
										<li key={c.id}>
											<Link href={`/clientes/${c.id}`} className="block rounded-lg border border-slate-200 bg-white p-3 shadow-xs transition hover:border-marca-500">
												<div className="flex items-start justify-between gap-2">
													<div className="min-w-0">
														<p className="truncate text-sm font-medium text-slate-900">{c.nombre}</p>
														<p className="truncate text-xs text-slate-500">{c.empresa ?? ETIQUETA_ESTADO[c.estado]}</p>
													</div>
													<Avatar iniciales={gestor.get(c.gestorId)?.iniciales ?? '?'} titulo={gestor.get(c.gestorId)?.nombre} />
												</div>
												{interes && (
													<p className="mt-2 truncate text-xs text-slate-600">
														{interes.referencia} · {interes.precioPublicado ? euros(interes.precioPublicado) : 'Consultar'}
													</p>
												)}
												<div className="mt-2.5 flex items-center justify-between gap-2">
													{accion ? <ChipUrgencia urgencia={accion.urgencia}>{accion.texto}</ChipUrgencia> : <span />}
													{enFase && (
														<span className={`inline-flex shrink-0 items-center gap-1 text-[11px] whitespace-nowrap tabular-nums ${enFase.demora ? 'font-semibold text-rose-600' : 'text-slate-400'}`}>
															<IconoReloj width={12} height={12} />
															{enFase.dias} d
														</span>
													)}
												</div>
											</Link>
										</li>
									)
								})}
							</ul>
						</section>
					)
				})}
			</div>
		</>
	)
}
