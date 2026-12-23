import type { Totales } from '../../practica/reto'
import { escribirNumero } from '../../ui/textos'

/** Las casillas que trae el protocolo al pie de cada hoja. */
export function PieDeHoja({
  rotulo,
  casillas,
  totales,
}: {
  /** De qué son, para quien no ve la hoja: «Lista 2». */
  rotulo?: string
  casillas: readonly (readonly [clave: string, nombre: string])[]
  totales: Totales
}) {
  return (
    <dl className="pie-de-hoja" aria-label={rotulo && `Totales. ${rotulo}`}>
      {casillas.map(([clave, nombre]) => {
        const valor = totales[clave] ?? null
        return (
          <div key={clave}>
            <dt>{nombre}</dt>
            <dd className="anotado">{valor === null ? '' : escribirNumero(valor)}</dd>
          </div>
        )
      })}
    </dl>
  )
}
