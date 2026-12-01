import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { IconoAtras } from '@/componentes/iconos'
import { IconoInteraccion } from '@/componentes/interacciones'
import { PortadaActivo } from '@/componentes/portada-activo'
import { Avatar, ChipCategoria, ChipUrgencia, Dato } from '@/componentes/ui'
import { repositorio } from '@/datos'
import { activosAfines } from '@/dominio/afinidad'
import { ETIQUETA_TIPO } from '@/dominio/categorias'
import { ETIQUETA_ESTADO, FASES, estadoEnFase, faseDeEstado, proximaAccion } from '@/dominio/embudo'
import { euros, fechaCorta, porcentaje } from '@/dominio/formato'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const c = await repositorio().obtenerCliente((await params).id)
	return { title: c?.nombre ?? 'Cliente' }
}

export default async function FichaCliente({ params }: Props) {
	const { id } = await params
	const repo = repositorio()
	const c = await repo.obtenerCliente(id)
	if (!c) notFound()
	const [interacciones, gestores, activos, carteras] = await Promise.all([repo.listarInteracciones(c.id), repo.listarGestores(), repo.listarActivos(), repo.listarCarteras()])
	const ahora = new Date()
	const gestor = new Map(gestores.map(g => [g.id, g]))
	const accion = proximaAccion(c, ahora)
	const enFase = estadoEnFase(c, ahora)
	const fase = faseDeEstado(c.estado)
	const indiceFase = FASES.findIndex(f => f.clave === fase)
	const interes = activos.find(a => a.id === c.activoInteresId)
	const afines = c.preferencias ? activosAfines(c.preferencias, activos, new Map(carteras.map(k => [k.id, k]))) : []
	const pref = c.preferencias

	return (
		<>
			<Link href="/clientes" className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800">
				<IconoAtras width={15} /> Clientes
			</Link>

			<div className="tarjeta mb-6 p-6">
				<div className="flex flex-wrap items-start justify-between gap-4">
					<div>
						<h1 className="text-2xl font-semibold tracking-tight text-slate-900">{c.nombre}</h1>
						<p className="mt-1 text-sm text-slate-500">
							{c.empresa ? `${c.empresa} · ` : ''}
							{c.email} · {c.telefono}
						</p>
					</div>
					{accion && (
						<div className="rounded-lg bg-slate-50 p-3 text-right ring-1 ring-slate-200">
							<p className="text-xs text-slate-500">Próxima acción</p>
							<div className="mt-1">
								<ChipUrgencia urgencia={accion.urgencia}>{accion.texto}</ChipUrgencia>
							</div>
							<p className="mt-1 text-xs text-slate-500">{accion.motivo}</p>
						</div>
					)}
				</div>
				<ol className="mt-6 flex gap-1">
					{FASES.map((f, i) => (
						<li key={f.clave} className="flex-1">
							<div className={`h-1.5 rounded-full ${i <= indiceFase ? 'bg-marca-600' : 'bg-slate-200'}`} />
							<p className={`mt-1.5 text-xs ${i === indiceFase ? 'font-semibold text-slate-900' : 'text-slate-400'}`}>{f.nombre}</p>
						</li>
					))}
				</ol>
				<dl className="mt-5 grid grid-cols-2 gap-4 md:grid-cols-5">
					<Dato etiqueta="Estado" valor={ETIQUETA_ESTADO[c.estado]} />
					<Dato etiqueta="En la fase" valor={enFase ? <span className={enFase.demora ? 'text-rose-600' : ''}>{enFase.dias} días{enFase.demora ? ' (con demora)' : ''}</span> : '—'} />
					<Dato etiqueta="Gestor" valor={gestor.get(c.gestorId)?.nombre ?? '—'} />
					<Dato etiqueta="Alta" valor={fechaCorta(c.creadoEn)} />
					<Dato etiqueta="Confidencialidad" valor={c.confidencialidadFirmada ? 'Firmada' : 'Pendiente'} />
				</dl>
			</div>

			<div className="grid gap-6 xl:grid-cols-3">
				<div className="space-y-6 xl:col-span-2">
					<section className="tarjeta p-5">
						<h2 className="mb-1 font-semibold text-slate-900">Activos afines</h2>
						<p className="mb-4 text-xs text-slate-500">Puntuación de afinidad calculada con sus preferencias (src/dominio/afinidad.ts)</p>
						{afines.length === 0 ? (
							<p className="text-sm text-slate-500">{pref ? 'Ningún activo disponible encaja ahora mismo.' : 'Sin preferencias guardadas.'}</p>
						) : (
							<ul className="grid gap-3 md:grid-cols-2">
								{afines.map(({ activo: a, afinidad: af }) => (
									<li key={a.id}>
										<Link href={`/activos/${a.id}`} className="flex overflow-hidden rounded-lg border border-slate-200 transition hover:border-marca-500">
											<div className="w-20 shrink-0">
												<PortadaActivo categoria={a.categoria} tipo={a.tipo} alto="h-full" />
											</div>
											<div className="min-w-0 flex-1 p-3">
												<div className="flex items-center justify-between gap-2">
													<p className="truncate text-sm font-medium text-slate-900">{a.titulo}</p>
													<span className="text-sm font-semibold text-marca-700 tabular-nums">{af.puntuacion}</span>
												</div>
												<p className="text-xs text-slate-500">
													{a.precioPublicado ? euros(a.precioPublicado) : 'Consultar'} · <ChipCategoria categoria={a.categoria} />
												</p>
												<p className="mt-1 truncate text-[11px] text-slate-400">{af.motivos.join(' · ')}</p>
											</div>
										</Link>
									</li>
								))}
							</ul>
						)}
					</section>

					<section className="tarjeta p-5">
						<h2 className="mb-4 font-semibold text-slate-900">Historial</h2>
						{interacciones.length === 0 ? (
							<p className="text-sm text-slate-500">Sin interacciones registradas.</p>
						) : (
							<ul className="space-y-4">
								{interacciones.map(i => (
									<li key={i.id} className="flex gap-3">
										<IconoInteraccion tipo={i.tipo} />
										<div>
											<p className="text-sm text-slate-800">{i.resumen}</p>
											<p className="text-xs text-slate-400">
												<span className="capitalize">{i.tipo}</span> · {gestor.get(i.gestorId)?.nombre} · {new Date(i.fecha).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}
											</p>
										</div>
									</li>
								))}
							</ul>
						)}
					</section>
				</div>

				<div className="space-y-6">
					<section className="tarjeta p-5">
						<h2 className="mb-3 font-semibold text-slate-900">Activo de interés</h2>
						{interes ? (
							<Link href={`/activos/${interes.id}`} className="block text-sm">
								<p className="font-medium text-slate-900 hover:underline">{interes.titulo}</p>
								<p className="text-xs text-slate-500">
									{interes.referencia} · {interes.precioPublicado ? euros(interes.precioPublicado) : 'Consultar'}
								</p>
							</Link>
						) : (
							<p className="text-sm text-slate-500">Sin activo asignado.</p>
						)}
						{c.ofertaPresentadaEn && (
							<p className="mt-3 text-xs text-slate-500">
								Oferta presentada el {fechaCorta(c.ofertaPresentadaEn)}
								{c.ofertaAceptada === true ? ' · aceptada' : c.ofertaAceptada === false ? ' · rechazada' : ' · sin respuesta'}
							</p>
						)}
					</section>

					<section className="tarjeta p-5">
						<h2 className="mb-3 font-semibold text-slate-900">Preferencias de inversión</h2>
						{pref ? (
							<dl className="space-y-3">
								<Dato etiqueta="Provincias" valor={pref.provincias.join(', ') || 'Cualquiera'} />
								<Dato etiqueta="Tipos" valor={pref.tipos.map(t => ETIQUETA_TIPO[t]).join(', ') || 'Cualquiera'} />
								<Dato etiqueta="Modalidades" valor={pref.categorias.join(', ') || 'Cualquiera'} />
								<Dato etiqueta="Presupuesto" valor={`${pref.presupuestoMin ? euros(pref.presupuestoMin) : '0 €'} – ${euros(pref.presupuestoMax)}`} />
								<Dato etiqueta="Rentabilidad mínima" valor={porcentaje(pref.rentabilidadMin)} />
								<Dato etiqueta="Acepta ocupados" valor={pref.aceptaOcupado ? 'Sí' : 'No'} />
								<Dato etiqueta="Capital disponible" valor={euros(c.capital)} />
							</dl>
						) : (
							<p className="text-sm text-slate-500">Todavía no ha rellenado sus preferencias.</p>
						)}
					</section>
					<div className="flex items-center gap-2 text-xs text-slate-400">
						<Avatar iniciales={gestor.get(c.gestorId)?.iniciales ?? '?'} /> Gestor asignado
					</div>
				</div>
			</div>
		</>
	)
}
