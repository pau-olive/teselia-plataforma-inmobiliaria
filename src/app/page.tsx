import Link from 'next/link'

import { Avatar, Cabecera, ChipUrgencia, Kpi } from '@/componentes/ui'
import { IconoInteraccion } from '@/componentes/interacciones'
import { repositorio } from '@/datos'
import { ETIQUETA_CATEGORIA } from '@/dominio/categorias'
import { embudoAcumulado, faseDeEstado, proximaAccion } from '@/dominio/embudo'
import type { Urgencia } from '@/dominio/embudo'
import { contarPorCategoria } from '@/dominio/filtros'
import { euros, numero, porcentaje } from '@/dominio/formato'
import { CATEGORIAS } from '@/dominio/tipos'

export const dynamic = 'force-dynamic'

const ORDEN_URGENCIA: Record<Urgencia, number> = { alta: 0, media: 1, baja: 2 }
const COLOR_BARRA: Record<string, string> = { REO: 'bg-emerald-500', NPL: 'bg-amber-500', CDR: 'bg-violet-500', SUBASTA: 'bg-sky-500' }

export default async function Panel() {
	const repo = repositorio()
	const [activos, clientes, gestores, actividad] = await Promise.all([
		repo.listarActivos(),
		repo.listarClientes(),
		repo.listarGestores(),
		repo.listarInteracciones(undefined, 8),
	])
	const ahora = new Date()
	const gestor = new Map(gestores.map(g => [g.id, g]))
	const nombreCliente = new Map(clientes.map(c => [c.id, c.nombre]))

	const disponibles = activos.filter(a => a.disponibilidad === 'disponible')
	const valorPublicado = disponibles.reduce((s, a) => s + (a.precioPublicado ?? 0), 0)
	const descuentos = disponibles.map(a => a.descuento).filter((d): d is number => d != null)
	const descuentoMedio = descuentos.length ? descuentos.reduce((s, d) => s + d, 0) / descuentos.length : null
	const vivos = clientes.filter(c => faseDeEstado(c.estado) && c.estado !== 'vendido')
	const enCierre = clientes.filter(c => ['contrato_enviado', 'reservado_arras', 'escritura'].includes(c.estado))
	const embudo = embudoAcumulado(clientes)
	const porCategoria = contarPorCategoria(disponibles)

	const hoyToca = clientes
		.map(c => ({ c, accion: proximaAccion(c, ahora) }))
		.filter((x): x is { c: typeof x.c; accion: NonNullable<typeof x.accion> } => x.accion !== null)
		.sort((x, y) => ORDEN_URGENCIA[x.accion.urgencia] - ORDEN_URGENCIA[y.accion.urgencia])
		.slice(0, 8)

	return (
		<>
			<Cabecera titulo="Panel" subtitulo={`Resumen de la cartera y del embudo comercial · ${ahora.toLocaleDateString('es-ES', { dateStyle: 'full' })}`} />

			<section className="grid grid-cols-2 gap-4 xl:grid-cols-4">
				<Kpi etiqueta="Activos disponibles" valor={numero(disponibles.length)} detalle={`de ${numero(activos.length)} en catálogo`} />
				<Kpi etiqueta="Valor publicado" valor={euros(valorPublicado)} detalle="Suma de precios de los disponibles" />
				<Kpi etiqueta="Descuento medio" valor={porcentaje(descuentoMedio)} detalle="Precio publicado frente a valoración" />
				<Kpi etiqueta="Clientes en curso" valor={numero(vivos.length)} detalle={`${enCierre.length} operaciones en cierre`} />
			</section>

			<section className="mt-6 grid gap-6 xl:grid-cols-3">
				<div className="tarjeta p-5 xl:col-span-2">
					<div className="mb-4 flex items-center justify-between">
						<h2 className="font-semibold text-slate-900">Hoy toca</h2>
						<Link href="/clientes" className="text-sm text-marca-600 hover:underline">Ver tablero</Link>
					</div>
					<ul className="divide-y divide-slate-100">
						{hoyToca.map(({ c, accion }) => (
							<li key={c.id} className="flex items-center gap-3 py-2.5">
								<Avatar iniciales={gestor.get(c.gestorId)?.iniciales ?? '?'} titulo={gestor.get(c.gestorId)?.nombre} />
								<div className="min-w-0 flex-1">
									<Link href={`/clientes/${c.id}`} className="text-sm font-medium text-slate-900 hover:underline">{c.nombre}</Link>
									<p className="truncate text-xs text-slate-500">{accion.motivo}</p>
								</div>
								<ChipUrgencia urgencia={accion.urgencia}>{accion.texto}</ChipUrgencia>
							</li>
						))}
					</ul>
				</div>

				<div className="tarjeta p-5">
					<h2 className="mb-4 font-semibold text-slate-900">Embudo acumulado</h2>
					<ul className="space-y-3">
						{embudo.map((f, i) => {
							const max = embudo[0].total || 1
							const conv = i > 0 && embudo[i - 1].total ? f.total / embudo[i - 1].total : null
							return (
								<li key={f.clave}>
									<div className="mb-1 flex justify-between text-xs">
										<span className="font-medium text-slate-700">{f.nombre}</span>
										<span className="text-slate-500 tabular-nums">
											{f.total}
											{conv != null && <span className="ml-2 text-slate-400">{porcentaje(conv)}</span>}
										</span>
									</div>
									<div className="h-2 rounded-full bg-slate-100">
										<div className="h-2 rounded-full bg-marca-600" style={{ width: `${(f.total / max) * 100}%` }} />
									</div>
								</li>
							)
						})}
					</ul>
					<p className="mt-4 text-xs text-slate-400">Cada fase incluye a los clientes que han llegado al menos hasta ella.</p>
				</div>
			</section>

			<section className="mt-6 grid gap-6 xl:grid-cols-3">
				<div className="tarjeta p-5">
					<h2 className="mb-4 font-semibold text-slate-900">Disponibles por modalidad</h2>
					<ul className="space-y-3">
						{CATEGORIAS.map(cat => (
							<li key={cat}>
								<div className="mb-1 flex justify-between text-xs">
									<span className="text-slate-700">{ETIQUETA_CATEGORIA[cat]}</span>
									<span className="text-slate-500 tabular-nums">{porCategoria[cat]}</span>
								</div>
								<div className="h-2 rounded-full bg-slate-100">
									<div className={`h-2 rounded-full ${COLOR_BARRA[cat]}`} style={{ width: `${(porCategoria[cat] / (disponibles.length || 1)) * 100}%` }} />
								</div>
							</li>
						))}
					</ul>
				</div>

				<div className="tarjeta p-5 xl:col-span-2">
					<h2 className="mb-4 font-semibold text-slate-900">Actividad reciente</h2>
					<ul className="space-y-3">
						{actividad.map(i => (
							<li key={i.id} className="flex items-start gap-3 text-sm">
								<IconoInteraccion tipo={i.tipo} />
								<div className="min-w-0 flex-1">
									<p className="text-slate-800">
										<Link href={`/clientes/${i.clienteId}`} className="font-medium hover:underline">{nombreCliente.get(i.clienteId)}</Link>
										<span className="text-slate-500"> · {i.resumen}</span>
									</p>
									<p className="text-xs text-slate-400">
										{gestor.get(i.gestorId)?.nombre} · {new Date(i.fecha).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}
									</p>
								</div>
							</li>
						))}
					</ul>
				</div>
			</section>
		</>
	)
}
