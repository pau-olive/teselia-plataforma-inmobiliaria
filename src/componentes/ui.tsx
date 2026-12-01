import type { ReactNode } from 'react'

import { COLOR_CATEGORIA, SIN_CLASIFICAR } from '@/dominio/categorias'
import type { Urgencia } from '@/dominio/embudo'
import type { Categoria, Disponibilidad } from '@/dominio/tipos'

export const Cabecera = ({ titulo, subtitulo, acciones }: { titulo: string; subtitulo?: ReactNode; acciones?: ReactNode }) => (
	<header className="mb-6 flex flex-wrap items-end justify-between gap-4">
		<div>
			<h1 className="text-2xl font-semibold tracking-tight text-slate-900">{titulo}</h1>
			{subtitulo && <p className="mt-1 text-sm text-slate-500">{subtitulo}</p>}
		</div>
		{acciones}
	</header>
)

export const ChipCategoria = ({ categoria }: { categoria: Categoria | null }) =>
	categoria ? (
		<span className={`etiqueta ${COLOR_CATEGORIA[categoria]}`}>{categoria}</span>
	) : (
		<span className="etiqueta bg-slate-100 text-slate-600 ring-slate-200">{SIN_CLASIFICAR}</span>
	)

const DISP: Record<Disponibilidad, [string, string]> = {
	disponible: ['Disponible', 'bg-emerald-50 text-emerald-700 ring-emerald-200'],
	pendiente_confirmar: ['Por confirmar', 'bg-amber-50 text-amber-700 ring-amber-200'],
	reservado: ['Reservado', 'bg-slate-100 text-slate-700 ring-slate-300'],
	vendido: ['Vendido', 'bg-rose-50 text-rose-700 ring-rose-200'],
}

export const ChipDisponibilidad = ({ valor }: { valor: Disponibilidad }) => <span className={`etiqueta ${DISP[valor][1]}`}>{DISP[valor][0]}</span>

const URG: Record<Urgencia, string> = {
	alta: 'bg-rose-50 text-rose-700 ring-rose-200',
	media: 'bg-amber-50 text-amber-700 ring-amber-200',
	baja: 'bg-sky-50 text-sky-700 ring-sky-200',
}

export const ChipUrgencia = ({ urgencia, children }: { urgencia: Urgencia; children: ReactNode }) => (
	<span className={`etiqueta ${URG[urgencia]}`}>{children}</span>
)

export const Kpi = ({ etiqueta, valor, detalle }: { etiqueta: string; valor: ReactNode; detalle?: ReactNode }) => (
	<div className="tarjeta p-5">
		<p className="text-xs font-medium tracking-wide text-slate-500 uppercase">{etiqueta}</p>
		<p className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 tabular-nums">{valor}</p>
		{detalle && <p className="mt-1 text-xs text-slate-500">{detalle}</p>}
	</div>
)

export const Dato = ({ etiqueta, valor }: { etiqueta: string; valor: ReactNode }) => (
	<div>
		<dt className="text-xs text-slate-500">{etiqueta}</dt>
		<dd className="mt-0.5 text-sm font-medium text-slate-900 tabular-nums">{valor}</dd>
	</div>
)

export const Avatar = ({ iniciales, titulo }: { iniciales: string; titulo?: string }) => (
	<span title={titulo} className="inline-flex size-7 items-center justify-center rounded-full bg-marca-100 text-[11px] font-semibold text-marca-700">
		{iniciales}
	</span>
)
