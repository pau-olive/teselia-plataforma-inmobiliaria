'use client'

import 'maplibre-gl/dist/maplibre-gl.css'

import maplibregl from 'maplibre-gl'
import { useEffect, useRef } from 'react'

export interface PuntoMapa {
	id: string
	lat: number
	lng: number
	color: string
	titulo: string
	subtitulo: string
	href: string
}

// Estilo vectorial libre y sin clave (OpenFreeMap). Se puede cambiar por otro compatible.
const ESTILO = process.env.NEXT_PUBLIC_MAP_STYLE ?? 'https://tiles.openfreemap.org/styles/positron'

const escapar = (t: string) =>
	t.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] as string)

export const Mapa = ({ puntos, zoom, alto = 'h-[640px]' }: { puntos: PuntoMapa[]; zoom?: number; alto?: string }) => {
	const ref = useRef<HTMLDivElement>(null)

	useEffect(() => {
		if (!ref.current) return
		const mapa = new maplibregl.Map({
			container: ref.current,
			style: ESTILO,
			center: puntos.length === 1 ? [puntos[0].lng, puntos[0].lat] : [-3.7, 40.2],
			zoom: zoom ?? (puntos.length === 1 ? 12 : 5.2),
			attributionControl: { compact: true },
		})
		mapa.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')
		for (const p of puntos) {
			const el = document.createElement('div')
			el.style.cssText = `width:16px;height:16px;border-radius:9999px;background:${p.color};border:2.5px solid white;box-shadow:0 1px 4px rgba(0,0,0,.35);cursor:pointer`
			const popup = new maplibregl.Popup({ offset: 12, closeButton: false }).setHTML(
				`<a href="${escapar(p.href)}" style="font:500 13px system-ui;color:#0f172a;text-decoration:none">${escapar(p.titulo)}</a><div style="font:12px system-ui;color:#64748b;margin-top:2px">${escapar(p.subtitulo)}</div>`,
			)
			new maplibregl.Marker({ element: el }).setLngLat([p.lng, p.lat]).setPopup(popup).addTo(mapa)
		}
		if (puntos.length > 1) {
			const b = new maplibregl.LngLatBounds()
			puntos.forEach(p => b.extend([p.lng, p.lat]))
			mapa.fitBounds(b, { padding: 60, animate: false })
		}
		// El contenedor puede cambiar de tamaño tras montar (rejilla, fuentes): reajusta el lienzo.
		const observador = new ResizeObserver(() => mapa.resize())
		observador.observe(ref.current)
		mapa.once('load', () => {
			mapa.resize()
			if (puntos.length === 1) mapa.setCenter([puntos[0].lng, puntos[0].lat])
		})
		return () => {
			observador.disconnect()
			mapa.remove()
		}
	}, [puntos, zoom])

	return <div ref={ref} className={`${alto} w-full overflow-hidden rounded-xl border border-slate-200`} />
}
