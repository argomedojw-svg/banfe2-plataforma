import {
  NOMBRE_COLUMNA,
  type Columna,
  type ResultadoConBaremo,
  type ResultadoDeColumna,
} from '../../motor'
import { CifrasDeEscala, Escala, RotulosDeEscala } from '../../ui/Escala'
import { contar, enumerar } from '../../ui/textos'
import { Puntaje } from './origen'

/** Con los nombres y el orden de la hoja de resumen. */
export const FILAS_DE_TOTALES: readonly { columna: Columna; rotulo: string }[] = [
  { columna: 'OM', rotulo: 'Orbitomedial' },
  { columna: 'PFA', rotulo: 'Prefrontal anterior' },
  { columna: 'DL', rotulo: 'Dorsolateral' },
  { columna: 'TOTAL', rotulo: 'Total de la batería' },
]

/** Por qué una columna no tiene normalizada. */
export function explicarFalta(
  { areas }: ResultadoConBaremo,
  { columna, estado }: ResultadoDeColumna,
): string {
  if (estado === 'pendiente') return 'Falta una decisión tuya'
  if (estado === 'sin-valor') return 'La dejaste sin normalizada'
  if (columna === 'TOTAL') {
    const incompletas = (['OM', 'PFA', 'DL'] as const).filter(
      (area) => areas[area].estado === 'incompleta',
    )
    const nombres = enumerar(incompletas.map((area) => NOMBRE_COLUMNA[area].toLowerCase()))
    return `Incompleta: ${incompletas.length === 1 ? 'falta el área' : 'faltan las áreas'} ${nombres}`
  }
  const { sumandos } = areas[columna]
  const cuantas = (ausencia: string) => sumandos.filter((s) => s.estado === ausencia).length
  const motivos = (
    [
      [cuantas('sin-registrar'), 'puntuación sin registrar', 'puntuaciones sin registrar'],
      [cuantas('no-aplicada'), 'puntuación no aplicada', 'puntuaciones no aplicadas'],
      [cuantas('imposible'), 'valor que no puede ser', 'valores que no pueden ser'],
      [cuantas('sin-valor'), 'puntuación sin código', 'puntuaciones sin código'],
    ] as const
  ).filter(([cantidad]) => cantidad > 0)
  return `Incompleta: ${enumerar(motivos.map(([cantidad, uno, varios]) => contar(cantidad, uno, varios)))}`
}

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
