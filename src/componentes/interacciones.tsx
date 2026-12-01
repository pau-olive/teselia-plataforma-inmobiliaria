import type { TipoInteraccion } from '@/dominio/tipos'

import { IconoCorreo, IconoMensaje, IconoNota, IconoTelefono, IconoVisita } from './iconos'

const ICONOS = { llamada: IconoTelefono, correo: IconoCorreo, whatsapp: IconoMensaje, visita: IconoVisita, nota: IconoNota }

export const IconoInteraccion = ({ tipo }: { tipo: TipoInteraccion }) => {
	const I = ICONOS[tipo]
	return (
		<span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-slate-100 text-slate-600">
			<I width={15} height={15} />
		</span>
	)
}
