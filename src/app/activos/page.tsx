import type { Metadata } from 'next'
import Link from 'next/link'

import { PortadaActivo } from '@/componentes/portada-activo'
import { Cabecera, ChipCategoria, ChipDisponibilidad } from '@/componentes/ui'
import { repositorio } from '@/datos'
import { ETIQUETA_CATEGORIA, ETIQUETA_TIPO } from '@/dominio/categorias'
import { contarPorCategoria, filtroDesdeParams } from '@/dominio/filtros'
import type { ActivoConPrecio } from '@/dominio/filtros'
import { euros, numero, porcentaje } from '@/dominio/formato'
import { CATEGORIAS, TIPOS_INMUEBLE } from '@/dominio/tipos'

export const metadata: Metadata = { title: 'Activos' }
export const dynamic = 'force-dynamic'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

const aParams = (sp: Record<string, string | string[] | undefined>) => {
	const p = new URLSearchParams()
	for (const [k, v] of Object.entries(sp)) {
		if (Array.isArray(v)) p.set(k, v.join(','))
		else if (v) p.set(k, v)
	}
	return p
}

const Precio = ({ a }: { a: ActivoConPrecio }) =>
	a.precioPublicado == null ? <span className="text-slate-500">Consultar</span> : <span>{euros(a.precioPublicado)}</span>

const Tarjeta = ({ a }: { a: ActivoConPrecio }) => (
	<Link href={`/activos/${a.id}`} className="tarjeta group overflow-hidden transition hover:-translate-y-0.5 hover:shadow-md">
		<div className="relative">
			<PortadaActivo categoria={a.categoria} tipo={a.tipo} />
			<div className="absolute top-3 left-3 flex gap-1.5">
				<ChipCategoria categoria={a.categoria} />
			</div>
			{a.descuento != null && a.descuento > 0.05 && (
				<span className="absolute top-3 right-3 rounded-md bg-white/90 px-2 py-0.5 text-xs font-semibold text-slate-900">-{porcentaje(a.descuento)}</span>
			)}
		</div>
		<div className="p-4">
			<p className="text-xs text-slate-500">
				{a.referencia} · {a.municipio}, {a.provincia}
			</p>
			<h3 className="mt-1 line-clamp-1 font-medium text-slate-900 group-hover:text-marca-700">{a.titulo}</h3>
			<div className="mt-3 flex items-end justify-between">
				<p className="text-lg font-semibold text-slate-900 tabular-nums">
					<Precio a={a} />
				</p>
				<ChipDisponibilidad valor={a.disponibilidad} />
			</div>
			<p className="mt-2 text-xs text-slate-500">
				{numero(a.superficie)} m²{a.habitaciones ? ` · ${a.habitaciones} hab.` : ''}
				{a.valoracion ? ` · valoración ${euros(a.valoracion)}` : ''}
			</p>
		</div>
	</Link>
)

export default async function Activos({ searchParams }: Props) {
	const sp = await searchParams
	const params = aParams(sp)
	const filtro = filtroDesdeParams(params)
	const vista = params.get('vista') === 'lista' ? 'lista' : 'tarjetas'
	const repo = repositorio()
	const [todos, activos] = await Promise.all([repo.listarActivos(), repo.listarActivos(filtro)])
	const provincias = [...new Set(todos.map(a => a.provincia))].sort((a, b) => a.localeCompare(b, 'es'))
	const cuenta = contarPorCategoria(activos)
	const conVista = (v: string) => {
		const p = new URLSearchParams(params)
		p.set('vista', v)
		return `/activos?${p}`
	}

	return (
		<>
			<Cabecera
				titulo="Activos"
				subtitulo={`${activos.length} de ${todos.length} activos · ${CATEGORIAS.map(c => `${cuenta[c]} ${c}`).join(' · ')}`}
				acciones={
					<div className="flex rounded-lg border border-slate-200 bg-white p-0.5 text-sm">
						{(['tarjetas', 'lista'] as const).map(v => (
							<Link key={v} href={conVista(v)} className={`rounded-md px-3 py-1.5 capitalize ${vista === v ? 'bg-slate-900 text-white' : 'text-slate-600'}`}>
								{v}
							</Link>
						))}
					</div>
				}
			/>

			<form className="tarjeta mb-6 grid grid-cols-2 gap-3 p-4 md:grid-cols-4 xl:grid-cols-8" action="/activos">
				<input type="hidden" name="vista" value={vista} />
				<label className="col-span-2 text-xs text-slate-500">
					Buscar
					<input name="q" defaultValue={filtro.texto} placeholder="Referencia, municipio, calle..." className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900" />
				</label>
				<label className="text-xs text-slate-500">
					Modalidad
					<select name="categoria" defaultValue={filtro.categorias?.[0] ?? ''} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm text-slate-900">
						<option value="">Todas</option>
						{CATEGORIAS.map(c => (
							<option key={c} value={c}>{ETIQUETA_CATEGORIA[c]}</option>
						))}
					</select>
				</label>
				<label className="text-xs text-slate-500">
					Tipo
					<select name="tipo" defaultValue={filtro.tipos?.[0] ?? ''} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm text-slate-900">
						<option value="">Todos</option>
						{TIPOS_INMUEBLE.map(t => (
							<option key={t} value={t}>{ETIQUETA_TIPO[t]}</option>
						))}
					</select>
				</label>
				<label className="text-xs text-slate-500">
					Provincia
					<select name="provincia" defaultValue={filtro.provincia ?? ''} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm text-slate-900">
						<option value="">Todas</option>
						{provincias.map(p => (
							<option key={p}>{p}</option>
						))}
					</select>
				</label>
				<label className="text-xs text-slate-500">
					Precio máx.
					<input name="max" type="number" step="10000" min="0" defaultValue={filtro.precioMax} placeholder="Sin límite" className="mt-1 w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900" />
				</label>
				<label className="text-xs text-slate-500">
					Ordenar
					<select name="orden" defaultValue={filtro.orden} className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-2 py-2 text-sm text-slate-900">
						<option value="recientes">Más recientes</option>
						<option value="precio_asc">Precio ascendente</option>
						<option value="precio_desc">Precio descendente</option>
						<option value="descuento">Mayor descuento</option>
					</select>
				</label>
				<div className="flex items-end gap-2">
					<label className="mb-2 flex items-center gap-1.5 text-xs text-slate-600">
						<input type="checkbox" name="disponibles" value="1" defaultChecked={filtro.soloDisponibles} /> Disponibles
					</label>
				</div>
				<div className="col-span-2 flex items-end gap-2 md:col-span-4 xl:col-span-8">
					<button className="rounded-lg bg-marca-600 px-4 py-2 text-sm font-medium text-white hover:bg-marca-700">Aplicar filtros</button>
					<Link href={`/activos?vista=${vista}`} className="rounded-lg px-3 py-2 text-sm text-slate-600 hover:bg-slate-100">Limpiar</Link>
				</div>
			</form>

			{activos.length === 0 ? (
				<p className="tarjeta p-10 text-center text-sm text-slate-500">Ningún activo cumple los filtros.</p>
			) : vista === 'tarjetas' ? (
				<div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
					{activos.map(a => (
						<Tarjeta key={a.id} a={a} />
					))}
				</div>
			) : (
				<div className="tarjeta overflow-x-auto">
					<table className="w-full text-sm">
						<thead className="border-b border-slate-200 bg-slate-50 text-left text-xs text-slate-500">
							<tr>
								<th className="px-4 py-3 font-medium">Referencia</th>
								<th className="px-4 py-3 font-medium">Activo</th>
								<th className="px-4 py-3 font-medium">Modalidad</th>
								<th className="px-4 py-3 text-right font-medium">Superficie</th>
								<th className="px-4 py-3 text-right font-medium">Valoración</th>
								<th className="px-4 py-3 text-right font-medium">Precio</th>
								<th className="px-4 py-3 text-right font-medium">Descuento</th>
								<th className="px-4 py-3 font-medium">Estado</th>
							</tr>
						</thead>
						<tbody className="divide-y divide-slate-100">
							{activos.map(a => (
								<tr key={a.id} className="hover:bg-slate-50">
									<td className="px-4 py-2.5 font-mono text-xs text-slate-500">{a.referencia}</td>
									<td className="px-4 py-2.5">
										<Link href={`/activos/${a.id}`} className="font-medium text-slate-900 hover:underline">{a.titulo}</Link>
										<p className="text-xs text-slate-500">{a.provincia}</p>
									</td>
									<td className="px-4 py-2.5"><ChipCategoria categoria={a.categoria} /></td>
									<td className="px-4 py-2.5 text-right tabular-nums">{numero(a.superficie)} m²</td>
									<td className="px-4 py-2.5 text-right tabular-nums">{euros(a.valoracion)}</td>
									<td className="px-4 py-2.5 text-right font-medium tabular-nums"><Precio a={a} /></td>
									<td className="px-4 py-2.5 text-right tabular-nums">{porcentaje(a.descuento)}</td>
									<td className="px-4 py-2.5"><ChipDisponibilidad valor={a.disponibilidad} /></td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</>
	)
}
