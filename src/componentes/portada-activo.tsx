// Portada ilustrada (sin fotos reales): degradado según la modalidad y un icono según el tipo.
import type { Categoria, TipoInmueble } from '@/dominio/tipos'

const FONDO: Record<Categoria | 'sin', string> = {
	REO: 'from-emerald-600 to-teal-800',
	NPL: 'from-amber-500 to-orange-700',
	CDR: 'from-violet-500 to-indigo-800',
	SUBASTA: 'from-sky-500 to-blue-800',
	sin: 'from-slate-400 to-slate-600',
}

const SILUETA: Record<TipoInmueble, string> = {
	vivienda: 'M6 28V15l10-8 10 8v13H19v-7h-6v7Z',
	local: 'M5 28V12h22v16Zm0-16 2-5h18l2 5M10 28v-8h5v8M18 18h6v4h-6Z',
	nave: 'M3 28V14l7-4v4l7-4v4l7-4 5 3v15ZM8 22h4v6H8Zm10 0h6v3h-6Z',
	oficina: 'M8 28V5h16v23Zm4-19h3m2 0h3m-8 5h3m2 0h3m-8 5h3m2 0h3m-6 9v-4h2v4',
	suelo: 'M3 25 12 14l6 6 4-4 7 9ZM20 8a3 3 0 1 0 0 .1',
	garaje: 'M4 28V13l12-6 12 6v15M9 28v-9h14v9M9 23h14',
}

export const PortadaActivo = ({ categoria, tipo, alto = 'h-36' }: { categoria: Categoria | null; tipo: TipoInmueble; alto?: string }) => (
	<div className={`relative ${alto} overflow-hidden bg-gradient-to-br ${FONDO[categoria ?? 'sin']}`}>
		<svg viewBox="0 0 32 32" className="absolute right-3 bottom-2 h-[80%] opacity-25" fill="none" stroke="white" strokeWidth="1.2" strokeLinejoin="round">
			<path d={SILUETA[tipo]} />
		</svg>
		<div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,.18),transparent_55%)]" />
	</div>
)
