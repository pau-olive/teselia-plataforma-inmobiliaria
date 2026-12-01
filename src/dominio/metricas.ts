// Métricas de inversión que enseña la ficha. Funciones puras: reciben cifras y devuelven cifras.
// Los porcentajes de gastos son orientativos y configurables (cada comunidad autónoma aplica
// su propio tipo de ITP).

export interface GastosCompra {
	// impuesto de transmisiones patrimoniales
	itp: number
	notariaRegistro: number
	// gestoría, tasaciones y otros
	otros: number
}

export const GASTOS_POR_DEFECTO: GastosCompra = { itp: 0.08, notariaRegistro: 0.015, otros: 0.01 }

export const costeTotalCompra = (precio: number, gastos: GastosCompra = GASTOS_POR_DEFECTO): number =>
	Math.round(precio * (1 + gastos.itp + gastos.notariaRegistro + gastos.otros))

// Rentabilidad bruta anual del alquiler sobre el coste total de compra.
export const rentabilidadBruta = (
	precio: number | null,
	rentaMensual: number | null,
	gastos: GastosCompra = GASTOS_POR_DEFECTO,
): number | null => {
	if (!precio || !rentaMensual || precio <= 0 || rentaMensual <= 0) return null
	return (rentaMensual * 12) / costeTotalCompra(precio, gastos)
}

// Rentabilidad neta: descuenta un porcentaje de la renta para comunidad, IBI, seguro y vacío.
export const rentabilidadNeta = (
	precio: number | null,
	rentaMensual: number | null,
	gastosAnualesSobreRenta = 0.25,
	gastos: GastosCompra = GASTOS_POR_DEFECTO,
): number | null => {
	const bruta = rentabilidadBruta(precio, rentaMensual, gastos)
	return bruta == null ? null : bruta * (1 - gastosAnualesSobreRenta)
}

export interface EscenarioReventa {
	coste: number
	beneficio: number
	margen: number
}

// Compra, reforma y reventa a valor de mercado («flipping»), con comisión de venta.
export const escenarioReventa = (
	precio: number | null,
	valoracion: number | null,
	reforma = 0,
	comisionVenta = 0.03,
	gastos: GastosCompra = GASTOS_POR_DEFECTO,
): EscenarioReventa | null => {
	if (!precio || !valoracion) return null
	const coste = costeTotalCompra(precio, gastos) + reforma
	const ingreso = valoracion * (1 - comisionVenta)
	const beneficio = Math.round(ingreso - coste)
	return { coste, beneficio, margen: beneficio / coste }
}

export const precioMetroCuadrado = (precio: number | null, superficie: number | null): number | null =>
	precio && superficie && superficie > 0 ? Math.round(precio / superficie) : null
