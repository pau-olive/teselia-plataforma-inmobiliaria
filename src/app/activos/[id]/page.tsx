import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { IconoAtras, IconoInfo } from '@/componentes/iconos'
import { Mapa } from '@/componentes/mapa'
import { PortadaActivo } from '@/componentes/portada-activo'
import { Avatar, ChipCategoria, ChipDisponibilidad, ChipUrgencia, Dato } from '@/componentes/ui'
import { repositorio } from '@/datos'
import { afinidad } from '@/dominio/afinidad'
import { COLOR_MAPA, ETIQUETA_CATEGORIA, ETIQUETA_TIPO, esPrestamo } from '@/dominio/categorias'
import { FASES_EJECUCION, PASOS_EJECUCION, progresoEjecucion, textoMesesRestantes } from '@/dominio/ejecucion-hipotecaria'
import { ETIQUETA_ESTADO } from '@/dominio/embudo'
import { euros, numero, porcentaje } from '@/dominio/formato'
import { costeTotalCompra, escenarioReventa, precioMetroCuadrado, rentabilidadBruta, rentabilidadNeta } from '@/dominio/metricas'
import { calcularPrecio } from '@/dominio/precio'

export const dynamic = 'force-dynamic'

type Props = { params: Promise<{ id: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
	const a = await repositorio().obtenerActivo((await params).id)
	return { title: a ? `${a.referencia} · ${a.titulo}` : 'Activo' }
}

const OCUPACION = { libre: 'Libre', ocupado: 'Ocupado', alquilado: 'Alquilado', desconocida: 'Sin confirmar' }

export default async function FichaActivo({ params }: Props) {
	const { id } = await params
	const repo = repositorio()
	const a = await repo.obtenerActivo(id)
	if (!a) notFound()
	const [carteras, clientes, gestores] = await Promise.all([repo.listarCarteras(), repo.listarClientes(), repo.listarGestores()])
	const cartera = carteras.find(k => k.id === a.carteraId)
	const gestor = new Map(gestores.map(g => [g.id, g]))
	const precio = calcularPrecio({
		categoria: a.categoria,
		precioCartera: a.precioCartera,
		deuda: a.deuda,
		valoracion: a.valoracion,
		precioManual: a.precioManual,
		margenCartera: cartera?.margen,
	})
	const p = precio.precio
	const reventa = escenarioReventa(p, a.valoracion, a.tipo === 'vivienda' ? Math.round(a.superficie * 250) : 0)
	const interesados = clientes.filter(c => c.activoInteresId === a.id)
	const afines = clientes
		.filter(c => c.preferencias && c.activoInteresId !== a.id && c.estado !== 'caido' && c.estado !== 'vendido')
		.map(c => ({ c, af: afinidad(c.preferencias!, a, cartera) }))
		.filter(x => !x.af.descartado && x.af.puntuacion >= 70)
		.sort((x, y) => y.af.puntuacion - x.af.puntuacion)
		.slice(0, 5)
	const prestamo = esPrestamo(a.categoria)
	const progreso = progresoEjecucion(a.pasoEjecucion)

	return (
		<>
			<Link href="/activos" className="mb-4 inline-flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-800">
				<IconoAtras width={15} /> Activos
			</Link>

			<div className="tarjeta mb-6 overflow-hidden">
				<PortadaActivo categoria={a.categoria} tipo={a.tipo} alto="h-28" />
				<div className="flex flex-wrap items-start justify-between gap-6 p-6">
					<div>
						<div className="mb-2 flex flex-wrap items-center gap-2">
							<ChipCategoria categoria={a.categoria} />
							<ChipDisponibilidad valor={a.disponibilidad} />
							<span className="font-mono text-xs text-slate-400">{a.referencia}</span>
						</div>
						<h1 className="text-2xl font-semibold tracking-tight text-slate-900">{a.titulo}</h1>
						<p className="mt-1 text-sm text-slate-500">
							{a.direccion} · {a.municipio} ({a.provincia})
						</p>
					</div>
					<div className="text-right">
						<p className="text-xs tracking-wide text-slate-500 uppercase">Precio publicado</p>
						<p className="text-3xl font-semibold tracking-tight text-slate-900 tabular-nums">{p == null ? 'Consultar' : euros(p)}</p>
						{a.valoracion && p != null && <p className="text-sm text-emerald-700">{porcentaje(1 - p / a.valoracion)} bajo valoración</p>}
					</div>
				</div>
			</div>

			<div className="grid gap-6 xl:grid-cols-3">
				<div className="space-y-6 xl:col-span-2">
					<section className="tarjeta p-5">
						<h2 className="mb-4 font-semibold text-slate-900">Datos del inmueble</h2>
						<dl className="grid grid-cols-2 gap-4 md:grid-cols-4">
							<Dato etiqueta="Tipo" valor={ETIQUETA_TIPO[a.tipo]} />
							<Dato etiqueta="Modalidad" valor={a.categoria ? ETIQUETA_CATEGORIA[a.categoria] : 'Sin clasificar'} />
							<Dato etiqueta="Superficie" valor={`${numero(a.superficie)} m²`} />
							<Dato etiqueta="Habitaciones / baños" valor={a.habitaciones ? `${a.habitaciones} / ${a.banos}` : '—'} />
							<Dato etiqueta="Año" valor={a.anioConstruccion ?? '—'} />
							<Dato etiqueta="Ocupación" valor={OCUPACION[a.ocupacion]} />
							<Dato etiqueta="Cartera" valor={cartera?.nombre ?? '—'} />
							<Dato etiqueta="Precio por m²" valor={euros(precioMetroCuadrado(p, a.superficie))} />
						</dl>
					</section>

					<section className="tarjeta p-5">
						<div className="mb-4 flex items-center gap-2">
							<h2 className="font-semibold text-slate-900">De dónde sale el precio</h2>
							<IconoInfo className="text-slate-400" />
						</div>
						<dl className="mb-4 grid grid-cols-2 gap-4 md:grid-cols-4">
							<Dato etiqueta="Precio de la cartera (interno)" valor={euros(a.precioCartera)} />
							<Dato etiqueta="Deuda" valor={euros(a.deuda)} />
							<Dato etiqueta="Valoración" valor={euros(a.valoracion)} />
							<Dato etiqueta="Margen de la cartera" valor={porcentaje(cartera?.margen)} />
						</dl>
						<ol className="space-y-2 border-l-2 border-marca-100 pl-4 text-sm text-slate-700">
							{precio.pasos.map((paso, i) => (
								<li key={i}>{paso}</li>
							))}
						</ol>
						<p className="mt-3 text-xs text-slate-400">
							Regla aplicada: <span className="font-mono">{precio.regla}</span>. Calculado por el motor único de precio (src/dominio/precio.ts).
						</p>
					</section>

					{prestamo && (
						<section className="tarjeta p-5">
							<div className="mb-4 flex flex-wrap items-center justify-between gap-2">
								<h2 className="font-semibold text-slate-900">Procedimiento de ejecución hipotecaria</h2>
								<span className="text-sm text-slate-600">
									Tiempo estimado hasta la posesión: <strong>{textoMesesRestantes(a.pasoEjecucion)}</strong>
								</span>
							</div>
							{progreso != null && (
								<div className="mb-5 h-1.5 rounded-full bg-slate-100">
									<div className="h-1.5 rounded-full bg-marca-600" style={{ width: `${progreso * 100}%` }} />
								</div>
							)}
							<ol className="grid gap-x-6 gap-y-2.5 md:grid-cols-2">
								{PASOS_EJECUCION.map(paso => {
									const fase = FASES_EJECUCION.find(f => f.clave === paso.fase)!
									const hecho = a.pasoEjecucion != null && paso.id < a.pasoEjecucion
									const actual = paso.id === a.pasoEjecucion
									return (
										<li key={paso.id} className={`flex items-start gap-3 rounded-lg p-2 ${actual ? 'bg-marca-50 ring-1 ring-marca-100' : ''}`}>
											<span
												className={`mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full text-[11px] font-semibold ${
													hecho ? `${fase.color} text-white` : actual ? 'bg-marca-600 text-white' : 'bg-slate-100 text-slate-500'
												}`}
											>
												{paso.id}
											</span>
											<div>
												<p className={`text-sm ${actual ? 'font-semibold text-slate-900' : hecho ? 'text-slate-700' : 'text-slate-500'}`}>{paso.titulo}</p>
												<p className="text-xs text-slate-400">{paso.detalle}</p>
											</div>
										</li>
									)
								})}
							</ol>
						</section>
					)}

					<section className="tarjeta p-5">
						<h2 className="mb-3 font-semibold text-slate-900">Ubicación aproximada</h2>
						<Mapa
							alto="h-72"
							puntos={[{ id: a.id, lat: a.lat, lng: a.lng, color: COLOR_MAPA[a.categoria ?? 'sin'], titulo: a.referencia, subtitulo: a.municipio, href: `/activos/${a.id}` }]}
						/>
					</section>
				</div>

				<div className="space-y-6">
					<section className="tarjeta p-5">
						<h2 className="mb-4 font-semibold text-slate-900">Números de la inversión</h2>
						{p == null ? (
							<p className="text-sm text-slate-500">Sin precio publicado no se calculan métricas.</p>
						) : (
							<dl className="space-y-3">
								<Dato etiqueta="Coste total de compra (con impuestos y gastos)" valor={euros(costeTotalCompra(p))} />
								<Dato etiqueta="Renta mensual estimada" valor={euros(a.rentaMensualEstimada)} />
								<Dato etiqueta="Rentabilidad bruta" valor={porcentaje(rentabilidadBruta(p, a.rentaMensualEstimada))} />
								<Dato etiqueta="Rentabilidad neta estimada" valor={porcentaje(rentabilidadNeta(p, a.rentaMensualEstimada))} />
								{reventa && (
									<>
										<div className="border-t border-slate-100 pt-3" />
										<Dato etiqueta="Reventa: coste con reforma" valor={euros(reventa.coste)} />
										<Dato etiqueta="Reventa: beneficio" valor={<span className={reventa.beneficio >= 0 ? 'text-emerald-700' : 'text-rose-700'}>{euros(reventa.beneficio)}</span>} />
										<Dato etiqueta="Reventa: margen sobre coste" valor={porcentaje(reventa.margen)} />
									</>
								)}
							</dl>
						)}
						{prestamo && <p className="mt-4 text-xs text-slate-400">En un préstamo se compra el crédito: la rentabilidad empieza al obtener la posesión.</p>}
					</section>

					<section className="tarjeta p-5">
						<h2 className="mb-3 font-semibold text-slate-900">Clientes interesados</h2>
						{interesados.length === 0 ? (
							<p className="text-sm text-slate-500">Ninguno todavía.</p>
						) : (
							<ul className="space-y-2">
								{interesados.map(c => (
									<li key={c.id} className="flex items-center gap-2 text-sm">
										<Avatar iniciales={gestor.get(c.gestorId)?.iniciales ?? '?'} titulo={gestor.get(c.gestorId)?.nombre} />
										<Link href={`/clientes/${c.id}`} className="flex-1 font-medium hover:underline">{c.nombre}</Link>
										<span className="text-xs text-slate-500">{ETIQUETA_ESTADO[c.estado]}</span>
									</li>
								))}
							</ul>
						)}
					</section>

					<section className="tarjeta p-5">
						<h2 className="mb-1 font-semibold text-slate-900">Inversores afines</h2>
						<p className="mb-3 text-xs text-slate-500">Según sus preferencias guardadas</p>
						{afines.length === 0 ? (
							<p className="text-sm text-slate-500">Nadie encaja por encima del 70 %.</p>
						) : (
							<ul className="space-y-3">
								{afines.map(({ c, af }) => (
									<li key={c.id} className="text-sm">
										<div className="flex items-center justify-between">
											<Link href={`/clientes/${c.id}`} className="font-medium hover:underline">{c.nombre}</Link>
											<ChipUrgencia urgencia={af.puntuacion >= 90 ? 'baja' : 'media'}>{af.puntuacion} %</ChipUrgencia>
										</div>
										<p className="text-xs text-slate-500">{af.motivos.slice(0, 3).join(' · ')}</p>
									</li>
								))}
							</ul>
						)}
					</section>
				</div>
			</div>
		</>
	)
}
