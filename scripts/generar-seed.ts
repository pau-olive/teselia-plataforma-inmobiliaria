// Genera supabase/seed.sql con los MISMOS datos inventados del modo demo.
// Uso: npm run seed:sql
import { generarDatosDemo } from '../src/datos/demo/semilla.ts'

const lit = (v: unknown): string => {
	if (v === null || v === undefined) return 'null'
	if (typeof v === 'number' || typeof v === 'boolean') return String(v)
	if (typeof v === 'object') return `'${JSON.stringify(v).replace(/'/g, "''")}'::jsonb`
	return `'${String(v).replace(/'/g, "''")}'`
}
const snake = (k: string) => k.replace(/[A-Z]/g, m => `_${m.toLowerCase()}`)

const insert = (tabla: string, filas: object[]) => {
	if (!filas.length) return ''
	const cols = Object.keys(filas[0])
	const valores = filas.map(f => `\t(${cols.map(c => lit((f as Record<string, unknown>)[c])).join(', ')})`).join(',\n')
	return `insert into ${tabla} (${cols.map(snake).join(', ')}) values\n${valores};\n\n`
}

const d = generarDatosDemo()
process.stdout.write('-- Datos de demostración inventados. Generado por scripts/generar-seed.ts\n\n')
process.stdout.write(insert('carteras', d.carteras))
process.stdout.write(insert('gestores', d.gestores))
process.stdout.write(insert('activos', d.activos))
process.stdout.write(insert('clientes', d.clientes))
process.stdout.write(insert('interacciones', d.interacciones))
