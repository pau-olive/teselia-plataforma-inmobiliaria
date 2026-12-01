import 'server-only'

import { crearRepositorioDemo } from './demo/repositorio-demo'
import type { Repositorio } from './repositorio'
import { crearRepositorioSupabase } from './supabase/repositorio-supabase'

let repo: Repositorio | null = null

// Sin credenciales (o con TESELIA_DEMO=1) la aplicación funciona en modo demo.
export const repositorio = (): Repositorio => {
	if (repo) return repo
	const url = process.env.SUPABASE_URL
	const clave = process.env.SUPABASE_SERVICE_ROLE_KEY
	repo = url && clave && process.env.TESELIA_DEMO !== '1' ? crearRepositorioSupabase(url, clave) : crearRepositorioDemo()
	return repo
}
