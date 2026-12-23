import { useRef, useState, type KeyboardEvent } from 'react'
import {
  COLUMNAS_STROOP,
  FILAS_STROOP,
  palabrasStroop,
  respuestaStroop,
  type FormaStroop,
  type MarcaStroop,
} from '../../motor'
import { STROOP_A } from '../../practica/stroop-a'
import { STROOP_B } from '../../practica/stroop-b'
import { indiceDe, type CasoDeStroop } from '../../practica/stroop/casos'
import type { MesaDeStroop } from '../../practica/stroop/guion'
import type { Aviso, HojaDeStroop } from '../../practica/stroop/hoja'
import { alternarEquis, llegaTarde, porAvisar } from '../../practica/stroop/reto'
import { conMayuscula } from '../../ui/textos'
import { LaminaStroop } from './LaminaStroop'
import { PieDeHoja } from './PieDeHoja'
import type { PropsDeHoja, PropsDeMesa } from './piezas'
import { crearTaller } from './taller'

type Marca = MarcaStroop | 'palomita'

const TRAZO: Record<Marca, string> = {
  palomita: 'M1 6 L4.5 9.5 L11 1',
  error: 'M2 1 L10 10 M10 1 L2 10',
  omitida: 'M1 5.5 L11 5.5',
}

const NOMBRE_DE_MARCA: Record<Marca, string> = {
  palomita: 'palomita',
  error: 'X',
  omitida: 'no la leyó',
}

/** La palomita, la X o la raya que se escribe junto a cada palabra. */
export function Trazo({ marca }: { marca: Marca }) {
  return (
    <svg className="trazo-stroop" data-marca={marca} viewBox="0 0 12 11" aria-hidden="true">
      <path d={TRAZO[marca]} />
    </svg>
  )
}

const FILAS = Array.from({ length: FILAS_STROOP }, (_, i) => i + 1)
const MITAD = COLUMNAS_STROOP / 2
const MITADES = [0, MITAD].map((primera) =>
  Array.from({ length: MITAD }, (_, i) => primera + i + 1),
)

const FLECHAS: Readonly<Record<string, number>> = {
  ArrowUp: -1,
  ArrowDown: 1,
  ArrowLeft: -FILAS_STROOP,
  ArrowRight: FILAS_STROOP,
}

interface PropsDeClave {
  forma: FormaStroop
  hoja: Pick<HojaDeStroop, 'marcas' | 'leidas' | 'avisos'>
  /** La palabra que está diciendo, y lo que dice. */
  actual?: number | null
  voz?: string | null
  alPulsar?: ((indice: number) => void) | undefined
  /** Cuántas se pueden pulsar: si no se dice, solo las leídas. */
  pulsables?: number
}

/** La clave del protocolo: en cada casilla, lo que la persona tiene que decir. */
export function ClaveStroop({
  forma,
  hoja: { marcas, leidas, avisos },
  actual = null,
  voz = null,
  alPulsar,
  pulsables = leidas,
}: PropsDeClave) {
  const tabla = useRef<HTMLTableElement>(null)
  // Al entrar con el teclado se llega a la palabra que se está leyendo, no a la primera.
  const [elegida, setElegida] = useState<number | null>(null)
  const conFoco = elegida ?? Math.max(0, leidas - 1)
  const palabras = palabrasStroop(forma)

  function moverse(evento: KeyboardEvent, indice: number) {
    const salto = FLECHAS[evento.key]
    if (salto === undefined) return
    evento.preventDefault()
    const destino = indice + salto
    if (destino < 0 || destino >= pulsables) return
    tabla.current?.querySelector<HTMLElement>(`[data-indice="${destino}"]`)?.focus()
  }

  function celda(columna: number, fila: number) {
    const indice = indiceDe(columna, fila)
    const palabra = palabras[indice]!
    const respuesta = respuestaStroop(palabra)
    const marca: Marca | null = indice < leidas ? (marcas[indice] ?? 'palomita') : null
    const contenido = (
      <>
        <span
          className="clave-stroop"
          data-tinta={palabra.pideColor ? respuesta : undefined}
        >
          {conMayuscula(respuesta)}
        </span>
        {marca && <Trazo marca={marca} />}
        {marca && <span className="solo-lector">, {NOMBRE_DE_MARCA[marca]}</span>}
      </>
    )
    return (
      <td key={columna} data-actual={indice === actual || undefined}>
        {alPulsar ? (
          <button
            type="button"
            data-indice={indice}
            aria-pressed={marca === 'error'}
            disabled={indice >= pulsables}
            tabIndex={indice === conFoco ? 0 : -1}
            onFocus={() => setElegida(indice)}
            onBlur={() => setElegida(null)}
            onKeyDown={(evento) => moverse(evento, indice)}
            onClick={() => alPulsar(indice)}
          >
            {contenido}
          </button>
        ) : (
          <span>{contenido}</span>
        )}
        {indice === actual && voz !== null && (
          <span className="voz-al-lado" aria-hidden="true">
            {voz}
          </span>
        )}
      </td>
    )
  }

  return (
    <table ref={tabla} className="tabla-stroop">
      {MITADES.map((columnas) => (
        <tbody key={columnas[0]}>
          <tr>
            <th scope="col">
              <span className={columnas[0] === 1 ? undefined : 'solo-lector'}>Columna</span>
            </th>
            {columnas.map((columna) => (
              <th key={columna} scope="col" data-sin-imprimir={columna > MITAD || undefined}>
                {columna}
                {avisos[columna] && <span className="anotado">{avisos[columna].dice}</span>}
              </th>
            ))}
          </tr>
          {FILAS.map((fila) => (
            <tr key={fila}>
              <th scope="row">{fila}</th>
              {columnas.map((columna) => celda(columna, fila))}
            </tr>
          ))}
        </tbody>
      ))}
    </table>
  )
}

/** La clave con el pie del protocolo. */
export function HojaStroop({ hoja, ...props }: PropsDeClave & { hoja: HojaDeStroop }) {
  return (
    <div className="hoja hoja-stroop">
      <ClaveStroop hoja={hoja} {...props} />
      <PieDeHoja
        casillas={[
          [
            'aciertos',
            props.forma === 'A' ? 'Aciertos (máximo 84)' : 'Aciertos (máximo posible = 84)',
          ],
          ['tiempo', 'Tiempo'],
          ['stroop', 'Errores Stroop'],
          ['no-stroop', 'Errores no Stroop'],
        ]}
        totales={hoja.totales}
      />
    </div>
  )
}

/** Señalar la columna que viene y decir qué toca en ella. */
function Avisar({
  hoja,
  mesa,
  alAvisar,
}: {
  hoja: HojaDeStroop
  mesa: MesaDeStroop
  alAvisar: (columna: number, dice: Aviso) => void
}) {
  const proxima = porAvisar(hoja, mesa)
  if (!proxima) return <p className="avisar secundario">Ya avisaste de las catorce columnas.</p>
  const { columna, yaToca } = proxima
  return (
    <div className="avisar" role="group" aria-label={`Avisar de la columna ${columna}`}>
      <p>
        Señalar la columna <strong className="numero">{columna}</strong> y decir:
      </p>
      <div>
        {(['leer', 'color'] as const).map((dice) => (
          <button
            key={dice}
            type="button"
            className="boton"
            disabled={!yaToca}
            onClick={() => alAvisar(columna, dice)}
          >
            «{conMayuscula(dice)}»
          </button>
        ))}
      </div>
    </div>
  )
}

const MesaDeLectura = ({
  caso: { forma },
  mesa: { tramo, voz, avisos },
}: PropsDeMesa<CasoDeStroop, MesaDeStroop>) => (
  <div className="leyendo">
    <LaminaStroop forma={forma} tramo={tramo} avisos={avisos} />
    <p className="se-oye" role="status">
      {voz !== null && `«${voz}»`}
    </p>
  </div>
)

function HojaDelCaso({
  caso,
  hoja,
  alAnotar,
  mesa,
}: PropsDeHoja<CasoDeStroop, MesaDeStroop, HojaDeStroop>) {
  const { forma } = caso
  return (
    <>
      {alAnotar && mesa && forma === 'B' && (
        <Avisar
          hoja={hoja}
          mesa={mesa}
          alAvisar={(columna, dice) =>
            alAnotar({
              ...hoja,
              avisos: { ...hoja.avisos, [columna]: { dice, tarde: llegaTarde(mesa, columna) } },
            })
          }
        />
      )}
      <HojaStroop
        forma={forma}
        hoja={hoja}
        actual={mesa?.tramo?.[0] ?? null}
        voz={mesa?.voz ?? null}
        alPulsar={alAnotar && ((indice) => alAnotar(alternarEquis(caso, hoja, indice)))}
      />
    </>
  )
}

export const TALLER_DE_STROOP_A = crearTaller(STROOP_A, { Mesa: MesaDeLectura, Hoja: HojaDelCaso })
export const TALLER_DE_STROOP_B = crearTaller(STROOP_B, { Mesa: MesaDeLectura, Hoja: HojaDelCaso })
