// Marca inventada para el porfolio: cuatro teselas.
export const Logo = ({ size = 28 }: { size?: number }) => (
	<svg width={size} height={size} viewBox="0 0 32 32" aria-hidden>
		<rect x="2" y="2" width="13" height="13" rx="3" fill="#38bdf8" />
		<rect x="17" y="2" width="13" height="13" rx="3" fill="#0e7490" />
		<rect x="2" y="17" width="13" height="13" rx="3" fill="#0e7490" />
		<rect x="17" y="17" width="13" height="13" rx="3" fill="#e2e8f0" />
	</svg>
)
