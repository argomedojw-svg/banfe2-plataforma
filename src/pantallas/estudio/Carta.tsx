import { dibujarCarta, LIENZO, nombrarCarta } from '../../contenido/laminas/cartas'
import type { Carta as DatosDeCarta } from '../../motor'

const TINTA_DEL_BORDE = '#141414'

/** Una tarjeta con sus colores originales, también en modo oscuro: el color es un criterio. */
export function Carta({ carta, decorativa = false }: { carta: DatosDeCarta; decorativa?: boolean }) {
  const { tinta, puntos, centros } = dibujarCarta(carta)
  const { ancho, alto } = LIENZO
  return (
    <svg
      className="carta"
      viewBox={`0 0 ${ancho} ${alto}`}
      {...(decorativa ? { 'aria-hidden': true } : { role: 'img', 'aria-label': nombrarCarta(carta) })}
    >
      <rect width={ancho} height={alto} fill="#fff" />
      <rect
        x="7"
        y="7"
        width={ancho - 14}
        height={alto - 14}
        fill="none"
        stroke={TINTA_DEL_BORDE}
        strokeWidth="10"
      />
      <g fill={tinta} stroke={TINTA_DEL_BORDE} strokeWidth="6">
        {centros.map(({ x, y }) => (
          <polygon key={`${x},${y}`} points={puntos} transform={`translate(${x} ${y})`} />
        ))}
      </g>
    </svg>
  )
}
