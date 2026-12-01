import { NextResponse } from 'next/server'

import { repositorio } from '@/datos'
import { filtroDesdeParams } from '@/dominio/filtros'

// GET /api/activos?q=&categoria=REO,NPL&tipo=vivienda&provincia=&min=&max=&disponibles=1&orden=descuento
export async function GET(req: Request) {
	const filtro = filtroDesdeParams(new URL(req.url).searchParams)
	const activos = await repositorio().listarActivos(filtro)
	// el precio de la cartera es interno: la API pública no lo expone
	const publicos = activos.map(({ precioCartera: _interno, ...a }) => a)
	return NextResponse.json({ total: publicos.length, filtro, activos: publicos })
}
