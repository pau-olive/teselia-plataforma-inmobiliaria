// Iconos SVG en línea (sin dependencias ni emojis).
import type { SVGProps } from 'react'

const base = (p: SVGProps<SVGSVGElement>) => ({
	viewBox: '0 0 24 24',
	fill: 'none',
	stroke: 'currentColor',
	strokeWidth: 1.8,
	strokeLinecap: 'round' as const,
	strokeLinejoin: 'round' as const,
	width: 18,
	height: 18,
	'aria-hidden': true,
	...p,
})

export const IconoPanel = (p: SVGProps<SVGSVGElement>) => (
	<svg {...base(p)}><rect x="3" y="3" width="7" height="9" rx="1.5" /><rect x="14" y="3" width="7" height="5" rx="1.5" /><rect x="14" y="12" width="7" height="9" rx="1.5" /><rect x="3" y="16" width="7" height="5" rx="1.5" /></svg>
)
export const IconoEdificio = (p: SVGProps<SVGSVGElement>) => (
	<svg {...base(p)}><path d="M4 21V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v16" /><path d="M16 9h2a2 2 0 0 1 2 2v10" /><path d="M8 7h4M8 11h4M8 15h4M3 21h18" /></svg>
)
export const IconoPersonas = (p: SVGProps<SVGSVGElement>) => (
	<svg {...base(p)}><circle cx="9" cy="8" r="3.5" /><path d="M2.5 20a6.5 6.5 0 0 1 13 0" /><path d="M16 4.5a3.5 3.5 0 0 1 0 7M18.5 20a6.5 6.5 0 0 0-3-5.5" /></svg>
)
export const IconoMapa = (p: SVGProps<SVGSVGElement>) => (
	<svg {...base(p)}><path d="M9 4 3 6.5v13L9 17l6 2.5 6-2.5v-13L15 6.5 9 4Z" /><path d="M9 4v13M15 6.5v13" /></svg>
)
export const IconoTelefono = (p: SVGProps<SVGSVGElement>) => (
	<svg {...base(p)}><path d="M5 4h3l2 5-2.5 1.5a11 11 0 0 0 6 6L15 14l5 2v3a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" /></svg>
)
export const IconoCorreo = (p: SVGProps<SVGSVGElement>) => (
	<svg {...base(p)}><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></svg>
)
export const IconoMensaje = (p: SVGProps<SVGSVGElement>) => (
	<svg {...base(p)}><path d="M4 5h16v11H8l-4 4V5Z" /></svg>
)
export const IconoVisita = (p: SVGProps<SVGSVGElement>) => (
	<svg {...base(p)}><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z" /><circle cx="12" cy="9.5" r="2.5" /></svg>
)
export const IconoNota = (p: SVGProps<SVGSVGElement>) => (
	<svg {...base(p)}><path d="M6 3h9l4 4v14H6z" /><path d="M14 3v5h5M9 13h7M9 17h5" /></svg>
)
export const IconoFlecha = (p: SVGProps<SVGSVGElement>) => (
	<svg {...base(p)}><path d="M5 12h14M13 6l6 6-6 6" /></svg>
)
export const IconoAtras = (p: SVGProps<SVGSVGElement>) => (
	<svg {...base(p)}><path d="M19 12H5M11 6l-6 6 6 6" /></svg>
)
export const IconoInfo = (p: SVGProps<SVGSVGElement>) => (
	<svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M12 11v6M12 7.5v.01" /></svg>
)
export const IconoReloj = (p: SVGProps<SVGSVGElement>) => (
	<svg {...base(p)}><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
)
