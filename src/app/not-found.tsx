import Link from 'next/link'

export default function NoEncontrado() {
	return (
		<div className="tarjeta mx-auto mt-20 max-w-md p-10 text-center">
			<p className="text-sm text-slate-500">No existe esa página.</p>
			<Link href="/" className="mt-4 inline-block text-sm text-marca-600 hover:underline">Volver al panel</Link>
		</div>
	)
}
