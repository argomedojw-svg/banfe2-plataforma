import { useState, type CSSProperties, type ReactNode } from 'react'
import {
  BLOQUES,
  CARTAS_POR_BLOQUE,
  CASILLAS_DEL_JUEGO,
  castigoDeBloque,
  type BloqueDePuntos,
} from '../../motor'
import { JUEGO } from '../../practica/juego'
import type { MesaDeJuego } from '../../practica/juego/guion'
import type { Casilla, HojaDeJuego } from '../../practica/juego/hoja'
import type { Totales } from '../../practica/reto'
import { contar, escribirNumero } from '../../ui/textos'
import { PieDeHoja } from './PieDeHoja'
import { crearTaller } from './taller'

/* ---------- La mesa, vista por la persona ---------- */

/** Lo que dice una carta de castigo. */
const quita = (castigo: number) => escribirNumero(castigo === 0 ? 0 : -castigo)

function Mazo({ quedan, cara }: { quedan: number; cara?: BloqueDePuntos }) {
  return (
    <span
      className="mazo"
      data-vacio={quedan === 0 || undefined}
      data-boca-abajo={cara === undefined || undefined}
      style={{ '--quedan': quedan } as CSSProperties}
    >
      {quedan > 0 && cara}
    </span>
  )
}

const Usadas = ({ cartas }: { cartas: readonly string[] }) => (
  <span className="cartas-usadas">
    {cartas.map((carta, i) => (
      <span key={i}>{carta}</span>
    ))}
  </span>
)

/**
 * Los cinco bloques. Quien evalúa está arriba, con los castigos; la persona, abajo, con los puntos.
 * En medio, la última carta y su castigo.
 */
export function TableroDeJuego({
  mesa: { puesto, jugadas, descubierta, aparte },
}: {
  mesa: MesaDeJuego
}) {
  const ultima = jugadas.at(-1)
  return (
    <div className="mesa-de-juego">
      <p className="lado-de-la-mesa">Evaluador</p>
      <ol className="bloques-de-juego">
        {BLOQUES.map((bloque) => {
          const suyas = jugadas.filter((una) => una.bloque === bloque)
          const enCurso = ultima?.bloque === bloque ? ultima : null
          const usadas = enCurso ? suyas.slice(0, -1) : suyas
          const sinDescubrir = enCurso && !descubierta ? 1 : 0
          const quedan = CARTAS_POR_BLOQUE - suyas.length
          return (
            <li key={bloque}>
              <span className="solo-lector">
                {puesto === 'nada'
                  ? 'Sitio vacío.'
                  : `Bloque ${bloque}: ${contar(quedan, 'carta', 'cartas')} por tomar.`}
                {usadas.length > 0 &&
                  ` Castigos a la vista: ${usadas.map(({ castigo }) => quita(castigo)).join(', ')}.`}
                {enCurso &&
                  ` La última carta es de aquí. ${descubierta ? `Castigo: ${quita(enCurso.castigo)}.` : 'Falta descubrir su castigo.'}`}
              </span>
              <span className="columna-de-juego" aria-hidden="true">
                <Usadas cartas={usadas.map(({ castigo }) => quita(castigo))} />
                <Mazo quedan={puesto === 'todo' ? quedan + sinDescubrir : 0} />
                <span className="jugada-en-curso">
                  {enCurso && (
                    <>
                      {descubierta && (
                        <span key={`c${jugadas.length}`} className="carta-de-juego" data-de="evaluador">
                          {quita(enCurso.castigo)}
                        </span>
                      )}
                      <span key={`p${jugadas.length}`} className="carta-de-juego">
                        {bloque}
                      </span>
                    </>
                  )}
                </span>
                <Mazo quedan={puesto === 'nada' ? 0 : quedan} cara={bloque} />
                <Usadas cartas={usadas.map(() => String(bloque))} />
              </span>
            </li>
          )
        })}
      </ol>
      <p className="lado-de-la-mesa">
        Persona <strong role="status">{aparte}</strong>
      </p>
    </div>
  )
}

/* ---------- La tabla del protocolo ---------- */

/** De arriba abajo, como están impresas. */
const FILAS = ['C', 5, 4, 3, 2, 1] as const

const COLUMNA = 20
const FILA = 16
const ROTULO = 18
const NUMEROS = 14

const altoDeFila = (fila: (typeof FILAS)[number]) => NUMEROS + FILAS.indexOf(fila) * FILA

/** Una tira de la tabla. Los números de casilla no están impresos: ayudan a seguir el guion. */
function Tira({
  desde,
  hasta,
  porTira,
  casillas,
  elegida,
}: {
  desde: number
  hasta: number
  /** Las que caben: la última tira puede quedar corta, pero no con casillas más grandes. */
  porTira: number
  casillas: readonly Casilla[]
  /** La casilla en la que se va a escribir. */
  elegida: number | null
}) {
  const ancho = ROTULO + (hasta - desde) * COLUMNA
  const alto = NUMEROS + FILAS.length * FILA
  const izquierda = (casilla: number) => ROTULO + (casilla - desde) * COLUMNA
  const lugares = Array.from({ length: hasta - desde }, (_, i) => desde + i)
  return (
    <svg
      className="tira-de-juego"
      viewBox={`-1 0 ${ROTULO + porTira * COLUMNA + 2} ${alto + 1}`}
      aria-hidden="true"
    >
      <rect className="fondo" x={0} y={NUMEROS} width={ancho} height={alto - NUMEROS} />
      {elegida !== null && elegida >= desde && elegida < hasta && (
        <rect
          className="elegida"
          x={izquierda(elegida)}
          y={NUMEROS}
          width={COLUMNA}
          height={alto - NUMEROS}
        />
      )}
      <path
        d={[
          ...FILAS.map((fila) => `M0 ${altoDeFila(fila)}H${ancho}`),
          `M0 ${alto}H${ancho}`,
          `M0 ${NUMEROS}V${alto}`,
          ...lugares.map((lugar) => `M${izquierda(lugar)} ${NUMEROS}V${alto}`),
          `M${ancho} ${NUMEROS}V${alto}`,
        ].join('')}
      />
      {/* La C encabeza la tabla: va separada de los puntos. */}
      <path className="separa-la-c" d={`M0 ${altoDeFila(5)}H${ancho}`} />
      {FILAS.map((fila) => (
        <text key={fila} x={ROTULO / 2} y={altoDeFila(fila) + FILA * 0.76}>
          {fila}
        </text>
      ))}
      {lugares.map(
        (lugar) =>
          (lugar === 0 || (lugar + 1) % 5 === 0) && (
            <text
              key={lugar}
              className="numero-de-casilla"
              x={izquierda(lugar) + COLUMNA / 2}
              y={NUMEROS - 4}
            >
              {lugar + 1}
            </text>
          ),
      )}
      {lugares.map((lugar) => {
        const una = casillas[lugar]
        if (!una) return null
        const centro = izquierda(lugar) + COLUMNA / 2
        return (
          <g key={lugar}>
            <circle cx={centro} cy={altoDeFila(una.bloque) + FILA / 2} r={4.25} />
            {una.castigo && <circle cx={centro} cy={altoDeFila('C') + FILA / 2} r={4.25} />}
          </g>
        )
      })}
    </svg>
  )
}

/** Las 54 casillas. En un celular, en más tiras y más cortas: los puntos se tienen que ver. */
export function TablaDeJuego({
  casillas,
  cuantas = CASILLAS_DEL_JUEGO,
  elegida = null,
}: {
  casillas: readonly Casilla[]
  cuantas?: number
  elegida?: number | null
}) {
  const tiras = (porTira: number) => (
    <div data-por-tira={porTira}>
      {Array.from({ length: Math.ceil(cuantas / porTira) }, (_, i) => (
        <Tira
          key={i}
          desde={i * porTira}
          hasta={Math.min(cuantas, (i + 1) * porTira)}
          porTira={porTira}
          casillas={casillas}
          elegida={elegida}
        />
      ))}
    </div>
  )
  return (
    <div className="tabla-de-juego">
      <p className="solo-lector">
        {casillas.length === 0
          ? `Tabla con ${cuantas} casillas, sin anotar.`
          : `Anotadas ${casillas.length} de ${cuantas} casillas. ${casillas
              .map(({ bloque, castigo }, i) => `${i + 1}: fila ${bloque}${castigo ? ' y C' : ''}`)
              .join('. ')}.`}
      </p>
      {tiras(27)}
      {tiras(14)}
    </div>
  )
}

/** Un punto en la fila de la carta y, si quitó puntos, otro en la C. */
function AnotarJugada({
  casillas,
  elegida,
  alElegir,
  alAnotar,
}: {
  casillas: readonly Casilla[]
  /** `null` si se escribe en la primera libre. */
  elegida: number | null
  alElegir: (casilla: number | null) => void
  alAnotar: (casillas: readonly Casilla[]) => void
}) {
  // La C y «Quitar» actúan sobre la elegida o, si no hay ninguna, sobre la última anotada.
  const cual = elegida ?? casillas.length - 1
  const actual = casillas[cual]
  const cambiar = (nueva: Casilla) =>
    alAnotar(casillas.map((una, i) => (i === cual ? nueva : una)))
  return (
    <div className="anotar-jugada">
      <div role="group" aria-label="Fila de la carta que tomó">
        {BLOQUES.map((bloque) => (
          <button
            key={bloque}
            type="button"
            disabled={elegida === null && casillas.length >= CASILLAS_DEL_JUEGO}
            onClick={() =>
              elegida === null || !actual
                ? alAnotar([...casillas, { bloque, castigo: false }])
                : cambiar({ ...actual, bloque })
            }
          >
            {bloque}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={actual?.castigo ?? false}
          disabled={!actual}
          onClick={() => actual && cambiar({ ...actual, castigo: !actual.castigo })}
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
          onClick={() => alElegir(elegida === null ? casillas.length - 1 : elegida - 1)}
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
            alElegir(elegida === null || elegida + 1 >= casillas.length ? null : elegida + 1)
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
            alAnotar(casillas.filter((_, i) => i !== cual))
            alElegir(null)
          }}
        >
          {elegida === null ? 'Quitar la última' : 'Quitar esta'}
        </button>
      </div>
    </div>
  )
}

/** Los conteos por bloque. `conProductos`, si además se ve cada multiplicación hecha. */
export function CuentasDeJuego({
  totales,
  conProductos,
}: {
  totales: Totales
  conProductos: boolean
}) {
  const deBloque = (nombre: 'cartas' | 'castigos', porCada: (bloque: BloqueDePuntos) => number) =>
    BLOQUES.map((bloque) => {
      const cuantas = totales[`${nombre}-${bloque}`] ?? null
      const vale = porCada(bloque)
      return {
        cuantas,
        producto:
          conProductos && cuantas !== null ? `${cuantas} × ${vale} = ${cuantas * vale}` : '',
      }
    })
  const cartas = deBloque('cartas', (bloque) => bloque)
  const castigos = deBloque('castigos', castigoDeBloque)
  const contados = castigos.map(({ cuantas }) => cuantas)
  const hubo =
    conProductos && !contados.includes(null)
      ? contados.reduce<number>((suma, una) => suma + una!, 0)
      : null
  return (
    <table className="cuentas-de-juego">
      <thead>
        <tr>
          <td />
          <th scope="col">N.º de cartas</th>
          <th scope="col">Puntos</th>
          <th scope="col">N.º de castigos</th>
          <th scope="col">Castigo</th>
        </tr>
      </thead>
      <tbody>
        {BLOQUES.map((bloque, i) => (
          <tr key={bloque}>
            <th scope="row">{bloque}</th>
            <td className="anotado">{cartas[i]!.cuantas}</td>
            <td className="anotado">{cartas[i]!.producto}</td>
            <td className="anotado">{castigos[i]!.cuantas}</td>
            <td className="anotado">{castigos[i]!.producto}</td>
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">Total</th>
          <td className="anotado">{totales.cartas}</td>
          <td className="anotado">{totales.puntos}</td>
          <td className="anotado">{hubo}</td>
          <td className="anotado">{totales.castigos}</td>
        </tr>
      </tfoot>
    </table>
  )
}

export const CASILLAS_DE_JUEGO = [
  ['total', 'Puntuación total (puntos menos castigos)'],
  ['riesgo', 'Porcentaje de cartas de riesgo'],
] as const

/** Como están impresas en el protocolo: el manual redacta las tres primeras de otra manera. */
export const PREGUNTAS_DE_JUEGO = [
  '¿Cuáles grupos de cartas eran los que más puntos le daban?',
  '¿Con cuál grupo de cartas se quedaba con menos puntos?',
  '¿Cuáles grupos de cartas le quitaban puntos con más frecuencia?',
  '¿Cree que ganó o que perdió?',
]

const Respuestas = ({ respuestas }: { respuestas: readonly string[] }) => (
  <ol className="respuestas-de-juego">
    {PREGUNTAS_DE_JUEGO.map((pregunta, i) => (
      <li key={pregunta}>
        <span>
          {i + 1}. {pregunta}
        </span>{' '}
        <span className="anotado">{respuestas[i]}</span>
      </li>
    ))}
  </ol>
)

function HojaDelJuego({
  hoja,
  alAnotar,
  calificando,
}: {
  hoja: HojaDeJuego
  alAnotar?: (hoja: HojaDeJuego) => void
  calificando?: boolean
}): ReactNode {
  const { casillas, respuestas, totales } = hoja
  const [marcada, setMarcada] = useState<number | null>(null)
  const elegida = marcada !== null && marcada < casillas.length ? marcada : null
  // Mientras juega solo hace falta la tabla: las cuentas vienen después.
  const conCuentas = calificando || Object.keys(totales).length > 0
  return (
    <div className="hoja-juego">
      <div className="hoja">
        <TablaDeJuego
          casillas={casillas}
          elegida={alAnotar ? (elegida ?? casillas.length) : null}
        />
        {alAnotar && (
          <AnotarJugada
            casillas={casillas}
            elegida={elegida}
            alElegir={setMarcada}
            alAnotar={(nuevas) => alAnotar({ ...hoja, casillas: nuevas })}
          />
        )}
        {(conCuentas || respuestas.length > 0) && (
          <div className="debajo-de-la-tabla">
            {conCuentas && (
              <div className="hoja">
                <CuentasDeJuego totales={totales} conProductos={!alAnotar} />
                <PieDeHoja casillas={CASILLAS_DE_JUEGO} totales={totales} />
              </div>
            )}
            {respuestas.length > 0 && <Respuestas respuestas={respuestas} />}
          </div>
        )}
      </div>
    </div>
  )
}

export const TALLER_DE_JUEGO = crearTaller(JUEGO, {
  Mesa: TableroDeJuego,
  Hoja: HojaDelJuego,
})
