import { NOMBRE_COLUMNA, type Columna } from '../../motor'

type Dato = number | string | null

export interface Recorrido {
  suma: Dato
  normalizada: Dato
  nivel: Dato
  /** Qué se lee donde no hay dato. */
  falta?: string
}

const COLUMNAS = [
  ['suma', 'Suma'],
  ['normalizada', 'Normalizada'],
  ['nivel', 'Clasificación'],
] as const

/** A dónde se llegó con los números propios y a dónde había que llegar. */
export function Llegada({
  columnas,
}: {
  columnas: readonly { columna: Columna; tuyo: Recorrido; correcto: Recorrido }[]
}) {
  return (
    <table className="tabla-progreso">
      <thead>
        <tr>
          <th scope="col">Puntuación</th>
          {COLUMNAS.map(([clave, rotulo]) => (
            <th key={clave} scope="col">
              {rotulo}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {columnas.map(({ columna, tuyo, correcto }) => (
          <tr key={columna}>
            <th scope="row">{NOMBRE_COLUMNA[columna]}</th>
            {COLUMNAS.map(([clave, rotulo]) => (
              <td key={clave} data-columna={rotulo}>
                {tuyo[clave] === correcto[clave] ? (
                  correcto[clave]
                ) : (
                  <>
                    <span className="anotado">{tuyo[clave]}</span>{' '}
                    <span className="rotulo-errata">
                      {tuyo[clave] === null ? (tuyo.falta ?? 'Sin dato') : 'distinta'}
                    </span>
                    <br />
                    <span className="menor">Correcta: {correcto[clave]}</span>
                  </>
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
