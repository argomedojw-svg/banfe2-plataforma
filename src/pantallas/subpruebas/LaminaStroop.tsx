import { Fragment } from 'react'
import {
  COLUMNAS_STROOP,
  FILAS_STROOP,
  LAMINAS_STROOP,
  type FormaStroop,
  type PalabraStroop,
} from '../../motor'
import { avisoDe } from '../../practica/stroop/guion'
import { indiceDe } from '../../practica/stroop/casos'

/** Una palabra con su tinta. Solo en la forma A van subrayadas las que piden el color. */
export function PalabraImpresa({
  forma,
  palabra: { palabra, tinta, pideColor },
}: {
  forma: FormaStroop
  palabra: PalabraStroop
}) {
  return (
    <span
      className="palabra-impresa"
      data-tinta={tinta}
      data-subrayada={(forma === 'A' && pideColor) || undefined}
    >
      {palabra}
    </span>
  )
}

const DESCRIPCION: Record<FormaStroop, string> = {
  A: 'Lámina 4: 84 nombres de colores en 14 columnas, siete arriba y siete abajo. Cada uno está impreso en una tinta, que a menudo no es la que nombra. Los que piden decir el color van subrayados.',
  B: 'Lámina 5: 84 nombres de colores en 14 columnas, siete arriba y siete abajo. En las impares, cada nombre está impreso en su color; en las pares, casi siempre en otro.',
}

const MITAD = COLUMNAS_STROOP / 2
const BANDAS = [0, MITAD] as const

/**
 * Las láminas 4 y 5, escritas y no como imagen. Es el estímulo de la prueba: el rosa y el verde
 * no alcanzan el contraste de un texto, y oscurecerlos sería otra lámina.
 */
export function LaminaStroop({
  forma,
  tramo = null,
  avisos = [],
}: {
  forma: FormaStroop
  /** Lo que se está leyendo, de una palabra a otra. */
  tramo?: readonly [desde: number, hasta: number] | null
  /** Columnas que señala el evaluador. */
  avisos?: readonly number[]
}) {
  const columnas = LAMINAS_STROOP[forma]
  const seLee = (indice: number) => tramo !== null && indice >= tramo[0] && indice <= tramo[1]
  return (
    <div
      className="lamina-stroop sobre-lamina"
      data-forma={forma}
      data-una={(tramo !== null && tramo[0] === tramo[1]) || undefined}
      role="img"
      aria-label={DESCRIPCION[forma]}
    >
      {BANDAS.map((primera) => (
        <div key={primera} className="banda-stroop">
          {columnas.slice(primera, primera + MITAD).map((palabras, j) => {
            const columna = primera + j + 1
            return (
              <div key={columna} className="columna-stroop">
                {forma === 'B' && (
                  <span className="aviso-de-columna">
                    {avisos.includes(columna) && avisoDe(columna)}
                  </span>
                )}
                {palabras.map((palabra, i) => {
                  const indice = indiceDe(columna, i + 1)
                  return (
                    <span
                      key={i}
                      data-leida={seLee(indice) || undefined}
                      data-abre={(seLee(indice) && (i === 0 || !seLee(indice - 1))) || undefined}
                      data-cierra={
                        (seLee(indice) && (i === FILAS_STROOP - 1 || !seLee(indice + 1))) ||
                        undefined
                      }
                    >
                      <PalabraImpresa forma={forma} palabra={palabra} />
                    </span>
                  )
                })}
              </div>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/** Dos columnas sueltas de la lámina, para probar en uno mismo. */
export function ColumnasSueltas({
  forma,
  columnas,
}: {
  forma: FormaStroop
  columnas: readonly { numero: number; rotulo: string }[]
}) {
  return (
    <div className="columnas-sueltas sobre-lamina">
      {columnas.map(({ numero, rotulo }) => (
        <div key={numero}>
          <p className="menor secundario">{rotulo}</p>
          <p className="columna-suelta">
            {LAMINAS_STROOP[forma][numero - 1]!.map((palabra, i) => (
              <Fragment key={i}>
                {/* El espacio separa las palabras para quien no ve la columna. */}
                {i > 0 && ' '}
                <PalabraImpresa forma="B" palabra={palabra} />
              </Fragment>
            ))}
          </p>
        </div>
      ))}
    </div>
  )
}
