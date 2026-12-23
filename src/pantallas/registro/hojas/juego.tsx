import { useState } from 'react'
import { casillasDeJuego } from '../../../detalle/calcular'
import {
  BLOQUES,
  calificarJuego,
  CARTAS_POR_BLOQUE,
  CASILLAS_DEL_JUEGO,
  contarJugadas,
  type BloqueDePuntos,
} from '../../../motor'
import { contar } from '../../../ui/textos'
import { CuentasDeJuego, PREGUNTAS_DE_JUEGO, TablaDeJuego } from '../../subpruebas/juego'
import { Opcion, ParaAnotar, type PropsDeHoja } from './piezas'

/** La fila de cada carta. El castigo sale de la secuencia, y se puede corregir. */
export function Juego({ hoja, alAnotar, cerrada }: PropsDeHoja<'juego'>) {
  const { casillas: anotadas, respuestas, ultimaDelCuatro } = hoja
  const [marcada, setMarcada] = useState<number | null>(null)
  const casillas = casillasDeJuego(hoja)
  const elegida = marcada !== null && marcada < casillas.length ? marcada : null
  // La C y «Quitar» actúan sobre la elegida o, si no hay ninguna, sobre la última anotada.
  const cual = elegida ?? casillas.length - 1
  const actual = casillas[cual]
  const { cartas, castigos } = contarJugadas(casillas)
  const { puntosGanados, puntosDeCastigo, cartas: cuantas } = calificarJuego(cartas, castigos)

  const cambiar = (cambio: Partial<(typeof anotadas)[number]>) =>
    alAnotar({
      ...hoja,
      casillas: anotadas.map((una, i) => (i === cual ? { ...una, ...cambio } : una)),
    })

  function anotar(bloque: BloqueDePuntos): void {
    if (elegida !== null) return cambiar({ bloque, castigo: null })
    alAnotar({ ...hoja, casillas: [...anotadas, { bloque, castigo: null }] })
  }

  function alternarCastigo(): void {
    if (!actual) return
    const segunLaSecuencia = actual.segunLaSecuencia ?? actual.castigo
    const nuevo = !actual.castigo
    cambiar({ castigo: nuevo === segunLaSecuencia ? null : nuevo })
  }

  function responder(lugar: number, texto: string): void {
    const largo = Math.max(respuestas.length, lugar + 1)
    const nuevas = Array.from({ length: largo }, (_, i) =>
      i === lugar ? texto : (respuestas[i] ?? ''),
    )
    const ultima = nuevas.findLastIndex((una) => una !== '')
    alAnotar({ ...hoja, respuestas: nuevas.slice(0, ultima + 1) })
  }

  const cabeEn = (bloque: BloqueDePuntos) =>
    elegida !== null && actual?.bloque === bloque
      ? true
      : cartas[bloque - 1]! < CARTAS_POR_BLOQUE &&
        (elegida !== null || casillas.length < CASILLAS_DEL_JUEGO)

  return (
    <div className="hoja-juego">
      <div className="hoja">
        <TablaDeJuego casillas={casillas} elegida={cerrada ? null : (elegida ?? casillas.length)} />
        <ParaAnotar>
          <div className="anotar-jugada">
            <div role="group" aria-label="Fila de la carta que tomó">
              {BLOQUES.map((bloque) => (
                <button
                  key={bloque}
                  type="button"
                  disabled={!cabeEn(bloque)}
                  onClick={() => anotar(bloque)}
                >
                  {bloque}
                </button>
              ))}
              <button
                type="button"
                aria-pressed={actual?.castigo ?? false}
                disabled={!actual}
                onClick={alternarCastigo}
              >
                <span aria-hidden="true">C</span>
                <span className="solo-lector">C, hubo castigo en la casilla {cual + 1}</span>
              </button>
            </div>
            <div role="group" aria-label="Corregir una casilla">
              <button
                type="button"
                className="boton boton-chico"
                disabled={cual <= 0}
                onClick={() => setMarcada(elegida === null ? casillas.length - 1 : elegida - 1)}
              >
                <span aria-hidden="true">‹</span>
                <span className="solo-lector">Casilla anterior</span>
              </button>
              <span className="menor numero">
                {elegida === null ? `Van ${casillas.length}` : `Casilla ${elegida + 1}`}
              </span>
              <button
                type="button"
                className="boton boton-chico"
                disabled={elegida === null}
                onClick={() =>
                  setMarcada(
                    elegida === null || elegida + 1 >= casillas.length ? null : elegida + 1,
                  )
                }
              >
                <span aria-hidden="true">›</span>
                <span className="solo-lector">Casilla siguiente</span>
              </button>
              <button
                type="button"
                className="boton boton-discreto boton-chico"
                disabled={!actual}
                onClick={() => {
                  alAnotar({ ...hoja, casillas: anotadas.filter((_, i) => i !== cual) })
                  setMarcada(null)
                }}
              >
                {elegida === null ? 'Quitar la última' : 'Quitar esta'}
              </button>
            </div>
          </div>
          {actual && (
            <p className="menor" role="status">
              Casilla {cual + 1}: carta {actual.posicion} del bloque {actual.bloque},{' '}
              {actual.castigo ? 'con castigo' : 'sin castigo'}
              {actual.segunLaSecuencia === null
                ? ', según la secuencia.'
                : `. Lo corregiste a mano: la secuencia dice que ${actual.segunLaSecuencia ? 'sí' : 'no'} lo hay.`}
            </p>
          )}
        </ParaAnotar>
        {casillas.length > 0 && (
          <CuentasDeJuego
            totales={{
              ...Object.fromEntries(
                BLOQUES.flatMap((bloque, i) => [
                  [`cartas-${bloque}`, cartas[i]!],
                  [`castigos-${bloque}`, castigos[i]!],
                ]),
              ),
              cartas: cuantas,
              puntos: puntosGanados,
              castigos: puntosDeCastigo,
            }}
            conProductos
          />
        )}
        <div className="botones carta-dudosa" role="group" aria-label="Carta 18 del bloque 4">
          <span className="menor">
            La carta 18 del bloque 4 es dudosa en los datos. En tu juego dice:
          </span>
          {([0, 8] as const).map((castigo) => (
            <Opcion
              key={castigo}
              elegida={castigo === ultimaDelCuatro}
              alElegir={() => alAnotar({ ...hoja, ultimaDelCuatro: castigo })}
            >
              {castigo === 0 ? '0' : '−8'}
            </Opcion>
          ))}
        </div>
        <ol className="preguntas-del-juego">
          {PREGUNTAS_DE_JUEGO.map((pregunta, i) => (
            <li key={pregunta}>
              <label>
                <span>
                  {i + 1}. {pregunta}
                </span>
                <input
                  className="entrada"
                  autoComplete="off"
                  maxLength={300}
                  value={respuestas[i] ?? ''}
                  onChange={({ target }) => responder(i, target.value)}
                />
              </label>
            </li>
          ))}
        </ol>
        <p className="nota">
          Las preguntas van como están impresas en el protocolo; la cuarta no está en el manual.
          Ninguna puntúa.{' '}
          {casillas.length > 0 &&
            `Quedan ${contar(CASILLAS_DEL_JUEGO - casillas.length, 'casilla', 'casillas')}.`}
        </p>
      </div>
    </div>
  )
}
