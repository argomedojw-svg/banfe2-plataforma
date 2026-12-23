import { useRef } from 'react'
import { calificarSerie, SERIES, serieImpresa, type Serie } from '../../motor'
import { RESTA } from '../../practica/resta'
import type { CasoDeSerie } from '../../practica/series/casos'
import type { HojaDeSerie } from '../../practica/series/hoja'
import { SUMA } from '../../practica/suma'
import type { MesaDeVoz } from '../../practica/voz'
import { Marca } from '../../ui/Marca'
import { LoQueSeOye } from './LoQueSeOye'
import { PieDeHoja } from './PieDeHoja'
import type { PropsDeHoja } from './piezas'
import { crearTaller } from './taller'

type Anotadas = readonly (number | null)[]

export const TITULO_DE_SERIE: Record<Serie, string> = {
  resta40: 'Resta consecutiva A (40 − 3)',
  resta100: 'Resta consecutiva B (100 − 7)',
  suma: 'Suma consecutiva',
}

/** «−7» o «+5»: lo que cambió de una respuesta a la siguiente. */
const escribirSalto = (salto: number) => `${salto < 0 ? '−' : '+'}${Math.abs(salto)}`

/** La cuenta de cada casilla. Ni los huecos ni el número de partida llevan una. */
function revisar(serie: Serie, anotadas: Anotadas) {
  const llenas = anotadas.flatMap((numero, lugar) => (numero === null ? [] : [{ numero, lugar }]))
  const { respuestas } = calificarSerie(
    serie,
    llenas.map(({ numero }) => numero),
  )
  const contadas = llenas.slice(llenas.length - respuestas.length)
  return new Map(
    contadas.map(({ numero, lugar }, i) => {
      const previa = respuestas[i - 1]?.dicha ?? SERIES[serie].inicio
      return [lugar, { salto: numero - previa, esAcierto: respuestas[i]!.esAcierto }]
    }),
  )
}

/** Lo impreso, y debajo de cada número la casilla donde se escribe lo que dijo. */
export function CasillasDeSerie({
  serie,
  anotadas,
  revisada,
  alAnotar,
}: {
  serie: Serie
  anotadas: Anotadas
  /** Con la cuenta de cada respuesta y su signo debajo. */
  revisada: boolean
  alAnotar?: ((anotadas: Anotadas) => void) | undefined
}) {
  const fila = useRef<HTMLOListElement>(null)
  const cuentas = revisada ? revisar(serie, anotadas) : null

  function escribir(indice: number, numero: number | null) {
    const largo = Math.max(anotadas.length, indice + 1)
    alAnotar?.(
      Array.from({ length: largo }, (_, i) => (i === indice ? numero : (anotadas[i] ?? null))),
    )
  }

  const enfocar = (indice: number) => fila.current?.querySelectorAll('input')[indice]?.focus()

  return (
    <ol ref={fila} className="fila-de-casillas" data-serie={serie}>
      {serieImpresa(serie).map((impreso, i) => {
        const anotada = anotadas[i] ?? null
        const cuenta = cuentas?.get(i)
        return (
          <li key={impreso}>
            {alAnotar ? (
              <>
                <button
                  type="button"
                  // Con el teclado basta la casilla: Intro escribe lo mismo.
                  tabIndex={-1}
                  aria-label={`Anotar ${impreso}`}
                  onClick={() => {
                    escribir(i, impreso)
                    enfocar(i + 1)
                  }}
                >
                  {impreso}
                </button>
                <input
                  aria-label={`Casilla del ${impreso}`}
                  className="anotado"
                  inputMode="numeric"
                  autoComplete="off"
                  value={anotada ?? ''}
                  onChange={({ target }) => {
                    const cifras = target.value.replace(/\D/g, '').slice(0, 3)
                    escribir(i, cifras === '' ? null : Number(cifras))
                  }}
                  onKeyDown={(evento) => {
                    if (evento.key !== 'Enter') return
                    evento.preventDefault()
                    if (anotada === null) escribir(i, impreso)
                    enfocar(i + 1)
                  }}
                />
              </>
            ) : (
              <>
                <span>
                  <span className="solo-lector">Impreso: </span>
                  {impreso}
                </span>
                <b className="anotado">
                  {anotada !== null && <span className="solo-lector">Anotado: </span>}
                  {anotada}
                </b>
              </>
            )}
            {cuenta && (
              <span className="salto-de-serie anotado">
                <Marca signos={[cuenta.esAcierto ? 'diagonal' : 'equis']}>
                  <i className="hueco-de-signo" />
                </Marca>
                {escribirSalto(cuenta.salto)}
                <span className="solo-lector">{cuenta.esAcierto ? ', acierto' : ', error'}</span>
              </span>
            )}
          </li>
        )
      })}
    </ol>
  )
}

/**
 * La hoja de la resta y de la suma. Mientras se aplica una tarea solo se ve la suya; al calificar,
 * todas.
 */
export function HojaDeSeries({
  series,
  hoja,
  alAnotar,
}: {
  series: readonly Serie[]
  hoja: HojaDeSerie
  alAnotar?: ((hoja: HojaDeSerie) => void) | undefined
}) {
  const { abierta, tachadas, totales } = hoja
  return (
    <div className="hoja hoja-de-series">
      {series
        .filter((serie) => abierta === null || serie === abierta)
        .map((serie) => (
          <div key={serie} className="serie">
            {series.length > 1 && <p className="titulo-de-lista">{TITULO_DE_SERIE[serie]}</p>}
            {tachadas.includes(serie) ? (
              <p className="lista-tachada">No le corresponde</p>
            ) : (
              <>
                <CasillasDeSerie
                  serie={serie}
                  anotadas={hoja.anotadas[serie] ?? []}
                  revisada={hoja.revisadas?.includes(serie) ?? false}
                  alAnotar={
                    alAnotar &&
                    ((nuevas) =>
                      alAnotar({ ...hoja, anotadas: { ...hoja.anotadas, [serie]: nuevas } }))
                  }
                />
                <PieDeHoja
                  rotulo={TITULO_DE_SERIE[serie]}
                  casillas={[
                    [`${serie}-aciertos`, `Aciertos (máximo ${SERIES[serie].maximo})`],
                    [`${serie}-errores`, 'Errores'],
                    [`${serie}-tiempo`, 'Tiempo'],
                  ]}
                  totales={totales}
                />
              </>
            )}
          </div>
        ))}
    </div>
  )
}

const hojaCon =
  (series: readonly Serie[]) =>
  ({ hoja, alAnotar }: PropsDeHoja<CasoDeSerie, MesaDeVoz, HojaDeSerie>) => (
    <HojaDeSeries series={series} hoja={hoja} alAnotar={alAnotar} />
  )

export const TALLER_DE_RESTA = crearTaller(RESTA, {
  Mesa: LoQueSeOye,
  Hoja: hojaCon(['resta40', 'resta100']),
})

export const TALLER_DE_SUMA = crearTaller(SUMA, { Mesa: LoQueSeOye, Hoja: hojaCon(['suma']) })
