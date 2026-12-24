import type { Columna, ResultadoConBaremo } from '../../motor'
import { CifrasDeEscala, Escala, RotulosDeEscala } from '../../ui/Escala'
import { explicarFalta } from '../../ui/resumen'
import { Puntaje } from './origen'

/** Con los nombres y el orden de la hoja de resumen. */
export const FILAS_DE_TOTALES: readonly { columna: Columna; rotulo: string }[] = [
  { columna: 'OM', rotulo: 'Orbitomedial' },
  { columna: 'PFA', rotulo: 'Prefrontal anterior' },
  { columna: 'DL', rotulo: 'Dorsolateral' },
  { columna: 'TOTAL', rotulo: 'Total de la batería' },
]

export function Totales({ resultado }: { resultado: ResultadoConBaremo }) {
  return (
    <table className="totales">
      <thead>
        <tr>
          <th scope="col">
            <span className="solo-lector">Puntuación</span>
          </th>
          <th scope="col">Natural</th>
          <th scope="col">
            <span className="solo-lector">Normalizada</span>
            <RotulosDeEscala />
          </th>
          <th scope="col">Nivel</th>
        </tr>
      </thead>
      <tbody>
        {FILAS_DE_TOTALES.map(({ columna, rotulo }) => {
          const fila = columna === 'TOTAL' ? resultado.total : resultado.areas[columna]
          const { natural, normalizada, niveles } = fila
          return (
            <tr key={columna}>
              <th scope="row">{rotulo}</th>
              <td className="total-natural">
                {natural !== null ? (
                  <Puntaje puntuacion={columna} nombre={`${rotulo}, natural`} repetido>
                    {natural}
                  </Puntaje>
                ) : (
                  '–'
                )}
              </td>
              <td className="total-escala">
                <Escala
                  puntos={
                    normalizada
                      ? [
                          {
                            id: columna,
                            normalizada,
                            marca: (texto) => (
                              <Puntaje
                                puntuacion={columna}
                                nombre={`${rotulo}, normalizada`}
                                clase="recuadro"
                              >
                                {texto}
                              </Puntaje>
                            ),
                          },
                        ]
                      : []
                  }
                >
                  {!normalizada && (
                    <span className="escala-aviso">
                      <Puntaje puntuacion={columna} nombre={rotulo} clase="puntaje-texto">
                        {explicarFalta(resultado, fila)}
                      </Puntaje>
                    </span>
                  )}
                </Escala>
              </td>
              <td className="total-nivel">{niveles.join(' o ') || '–'}</td>
            </tr>
          )
        })}
      </tbody>
      <tfoot aria-hidden="true">
        <tr>
          <td colSpan={2} className="nota">
            Media 100, DE 15
          </td>
          <td>
            <CifrasDeEscala />
          </td>
          <td />
        </tr>
      </tfoot>
    </table>
  )
}
