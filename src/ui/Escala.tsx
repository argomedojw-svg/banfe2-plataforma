import type { ReactNode } from 'react'
import { DATOS, escribirNormalizada, type Normalizada } from '../motor'

/** De −6 a +3 desviaciones: cabe todo lo que imprimen las tablas B, de 10 a 136. */
const DESDE = 10
const HASTA = 145
const DE = 15

const MARCAS = Array.from({ length: (HASTA - DESDE) / DE + 1 }, (_, i) => DESDE + i * DE)

const enEscala = (valor: number): string => `${((valor - DESDE) / (HASTA - DESDE)) * 100}%`

/** Los cuatro niveles, de menor a mayor, con el tramo que ocupan. */
const BANDAS = [...DATOS.clasificacion_totales].reverse().map(({ nivel, min, max }) => ({
  nivel,
  desde: min === null ? DESDE : min - 0.5,
  hasta: max === null ? HASTA : max + 0.5,
  cifras: min === null ? `${max} o menos` : max === null ? `${min} o más` : `${min} a ${max}`,
}))

function Bandas({ conRotulo = false }: { conRotulo?: boolean }) {
  return BANDAS.map(({ nivel, desde, hasta, cifras }) => (
    <span
      key={nivel}
      className="banda"
      data-nivel={nivel}
      style={{ left: enEscala(desde), width: `calc(${enEscala(hasta)} - ${enEscala(desde)})` }}
    >
      {conRotulo && (
        <>
          <b>{nivel}</b>
          <small>{cifras}</small>
        </>
      )}
    </span>
  ))
}

/** Los rótulos de los cuatro niveles, encima de la escala. */
export function RotulosDeEscala() {
  return (
    <div className="escala escala-rotulos" aria-hidden="true">
      <Bandas conRotulo />
    </div>
  )
}

export function CifrasDeEscala() {
  return (
    <div className="escala escala-cifras" aria-hidden="true">
      {MARCAS.map((marca) => (
        <span key={marca} style={{ left: enEscala(marca) }}>
          {marca}
        </span>
      ))}
    </div>
  )
}

export interface PuntoDeEscala {
  id: string
  normalizada: Normalizada
  /** Si hay dos puntos, uno va arriba y otro abajo: así no se tapan. */
  lugar?: 'arriba' | 'abajo'
  marca: (texto: string) => ReactNode
}

/** Una fila de la escala. El propio número en su recuadro señala la posición. */
export function Escala({
  puntos,
  alta = false,
  children,
}: {
  puntos: readonly PuntoDeEscala[]
  /** Con sitio para dos puntos, uno sobre otro. */
  alta?: boolean
  children?: ReactNode
}) {
  return (
    <div className="escala escala-fila" data-alta={alta || undefined}>
      <Bandas />
      <span className="escala-eje" />
      {puntos.map(({ id, normalizada, lugar, marca }) => {
        const { tipo } = normalizada
        const valor = normalizada.tipo === 'exacta' ? normalizada.valor : normalizada.limite
        return (
          <span
            key={id}
            className="escala-punto"
            data-tipo={tipo}
            data-lugar={lugar}
            style={{ left: enEscala(valor) }}
          >
            {marca(escribirNormalizada(normalizada))}
          </span>
        )
      })}
      {children}
    </div>
  )
}
