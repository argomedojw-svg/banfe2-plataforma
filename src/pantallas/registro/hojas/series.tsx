import { conCasilla } from '../../../detalle/casillas'
import { calificarSerie, type Serie } from '../../../motor'
import { PieDeHoja } from '../../subpruebas/PieDeHoja'
import { CasillasDeSerie, TITULO_DE_SERIE } from '../../subpruebas/series'
import type { PropsDeHoja } from './piezas'

type Anotadas = readonly (number | null)[]

/** Una tarea: sus casillas, con la cuenta de cada respuesta, y los errores. */
function Tarea({
  serie,
  anotadas,
  conTitulo,
  alAnotar,
}: {
  serie: Serie
  anotadas: Anotadas
  conTitulo: boolean
  /** `null` si no queda nada anotado. */
  alAnotar: ((anotadas: Anotadas | null) => void) | undefined
}) {
  const dichas = anotadas.filter((numero) => numero !== null)
  return (
    <div className="serie">
      {conTitulo && <p className="titulo-de-lista">{TITULO_DE_SERIE[serie]}</p>}
      <CasillasDeSerie
        serie={serie}
        anotadas={anotadas}
        revisada
        alAnotar={
          alAnotar &&
          ((nuevas) => alAnotar(nuevas.every((numero) => numero === null) ? null : nuevas))
        }
      />
      <PieDeHoja
        rotulo={TITULO_DE_SERIE[serie]}
        casillas={[['errores', 'Errores']]}
        totales={dichas.length === 0 ? {} : { errores: calificarSerie(serie, dichas).errores }}
      />
    </div>
  )
}

const NOTA = (
  <p className="nota">
    Pulsa el número impreso si dijo ese, o escribe debajo el que dijo. Cada respuesta se compara con
    la anterior que dio.
  </p>
)

export function Resta({ hoja, alAnotar, cerrada, pide }: PropsDeHoja<'resta'>) {
  const pedidas = (['resta40', 'resta100'] as const).filter(
    (serie) => pide(`${serie}_aciertos`) || pide(`${serie}_tiempo`),
  )
  return (
    <>
      {pedidas.map((serie) => (
        <Tarea
          key={serie}
          serie={serie}
          anotadas={hoja.anotadas[serie] ?? []}
          conTitulo
          alAnotar={
            cerrada
              ? undefined
              : (nuevas) =>
                  alAnotar({ ...hoja, anotadas: conCasilla(hoja.anotadas, serie, nuevas) })
          }
        />
      ))}
      {NOTA}
    </>
  )
}

export function Suma({ hoja, alAnotar, cerrada }: PropsDeHoja<'suma'>) {
  return (
    <>
      <Tarea
        serie="suma"
        anotadas={hoja.anotadas.suma ?? []}
        conTitulo={false}
        alAnotar={
          cerrada
            ? undefined
            : (nuevas) => alAnotar({ ...hoja, anotadas: conCasilla(hoja.anotadas, 'suma', nuevas) })
        }
      />
      {NOTA}
    </>
  )
}
