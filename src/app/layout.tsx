import type { Metadata } from 'next'
import type { ReactNode } from 'react'

import { Logo } from '@/componentes/logo'
import { Navegacion } from '@/componentes/navegacion'
import { repositorio } from '@/datos'

import './globals.css'

export const metadata: Metadata = {
	title: { default: 'Teselia', template: '%s · Teselia' },
	description: 'Gestión de activos inmobiliarios y CRM de inversores',
}

export default function RootLayout({ children }: { children: ReactNode }) {
	const modo = repositorio().modo
	return (
		<html lang="es">
			<body>
				<div className="flex min-h-screen">
					<aside className="w-60 shrink-0 bg-tinta">
						<div className="sticky top-0 flex h-screen flex-col px-4 py-6">
							<div className="mb-8 flex items-center gap-2.5 px-2">
								<Logo />
								<div>
									<p className="text-[15px] leading-tight font-semibold text-white">Teselia</p>
									<p className="text-[11px] text-slate-400">Activos e inversores</p>
								</div>
							</div>
							<Navegacion />
							<div className="mt-auto rounded-lg border border-white/10 p-3 text-xs text-slate-400">
								{modo === 'demo' ? (
									<>
										<p className="font-semibold text-sky-300">Modo demo</p>
										<p className="mt-1">Datos inventados generados al vuelo. Configura Supabase en .env para usar los tuyos.</p>
									</>
								) : (
									<p className="font-semibold text-emerald-300">Conectado a Supabase</p>
								)}
							</div>
						</div>
					</aside>
					<main className="min-w-0 flex-1 px-8 py-7">{children}</main>
				</div>
			</body>
		</html>
	)
}
