import { REFRANES, type OpcionDeRefran } from '../../motor'
import { REFRANES_EN_PRACTICA } from '../../practica/refranes'
import type { MesaDeRefranes } from '../../practica/refranes/guion'
import {
  anotarRefran,
  VALORES,
  type HojaDeRefranes as DatosDeLaHoja,
} from '../../practica/refranes/hoja'
import { Marca } from '../../ui/Marca'
import { escribirNumero } from '../../ui/textos'
import { PieDeHoja } from './PieDeHoja'
import { crearTaller } from './taller'

export const OPCIONES: readonly OpcionDeRefran[] = ['a', 'b', 'c']

/** Lo que tiene delante la persona: el refrán que lee y, rodeada, la opción que dice. */
function RefranEnMesa({ mesa: { numero, elegida, voz } }: { mesa: MesaDeRefranes }) {
  const refran = numero === null ? null : REFRANES[numero - 1]!
  return (
    <div className="refran-en-mesa">
      {refran ? (
        <div className="hoja-suelta sobre-lamina">
          <p className="texto-de-refran">
            {numero}. {refran.texto}
          </p>
          <ul className="opciones-de-refran">
            {OPCIONES.map((letra) => (
              <li key={letra}>
                <span>
                  {letra === elegida ? <Marca signos={['circulo']}>{letra}</Marca> : letra})
                </span>
                <span>{refran.opciones[letra]}</span>
              </li>
            ))}
          </ul>
        </div>
      ) : (
        <ol className="hoja-suelta hoja-de-los-cinco sobre-lamina">
          {REFRANES.map(({ texto }) => (
            <li key={texto}>{texto}</li>
          ))}
        </ol>
      )}
      <p className="se-oye" role="status">
        {voz && `«${voz}»`}
      </p>
    </div>
  )
}

/** La hoja del protocolo: los cinco refranes y la letra que se rodea en cada uno. */
export function HojaDeRefranes({
  hoja,
  alAnotar,
  alPulsar = alAnotar &&
    ((numero, letra) => {
      const suya = hoja.elegidas[numero - 1] === letra
      alAnotar(anotarRefran(hoja, numero, { elegida: suya ? null : letra }))
    }),
  actual = null,
  calificando = false,
}: {
  hoja: DatosDeLaHoja
  alAnotar?: ((hoja: DatosDeLaHoja) => void) | undefined
  /** Si pulsar una letra hace algo más que rodearla. */
  alPulsar?: ((numero: number, letra: OpcionDeRefran) => void) | undefined
  /** El que se está leyendo. */
  actual?: number | null
  calificando?: boolean
}) {
  return (
    <ol className="refranes">
      {REFRANES.map(({ texto, opciones }, i) => {
        const numero = i + 1
        const elegida = hoja.elegidas[i] ?? null
        const tachada = hoja.tachadas[i] ?? null
        const puntos = hoja.puntos[i] ?? null
        return (
          <li key={texto} data-actual={numero === actual || undefined}>
            <p>
              <span>
                {numero}. {texto}
              </span>
              {!calificando && puntos !== null && (
                <b className="anotado">
                  {escribirNumero(puntos)}
                  <span className="solo-lector"> {puntos === 1 ? 'punto' : 'puntos'}</span>
                </b>
              )}
            </p>
            <ul className="opciones-de-refran">
              {OPCIONES.map((letra) => {
                const suya = letra === elegida
                const contenido = (
                  <>
                    <span className={suya || letra === tachada ? 'anotado' : undefined}>
                      {suya ? (
                        <Marca signos={['circulo']}>{letra}</Marca>
                      ) : letra === tachada ? (
                        <s>{letra}</s>
                      ) : (
                        letra
                      )}
                      )
                    </span>
                    <span>{opciones[letra]}</span>
                  </>
                )
                return (
                  <li key={letra}>
                    {alPulsar ? (
                      <button
                        type="button"
                        aria-pressed={suya}
                        onClick={() => alPulsar(numero, letra)}
                      >
                        {contenido}
                      </button>
                    ) : (
                      <>
                        {contenido}
                        {suya && <span className="solo-lector">, la que eligió</span>}
                      </>
                    )}
                  </li>
                )
              })}
            </ul>
            {alAnotar && calificando && (
              <div className="puntos-de-refran" role="group" aria-label={`Puntos del refrán ${numero}`}>
                <span aria-hidden="true">Vale</span>
                {VALORES.map((valor) => (
                  <button
                    key={valor}
                    type="button"
                    aria-pressed={valor === puntos}
                    onClick={() =>
                      alAnotar(anotarRefran(hoja, numero, { puntos: valor === puntos ? null : valor }))
                    }
                  >
                    {escribirNumero(valor)}
                  </button>
                ))}
              </div>
            )}
          </li>
        )
      })}
    </ol>
  )
}

const CASILLAS = [
  ['aciertos', 'Aciertos (máximo 5)'],
  ['tiempo', 'Tiempo'],
] as const

export const TALLER_DE_REFRANES = crearTaller(REFRANES_EN_PRACTICA, {
  Mesa: RefranEnMesa,
  Hoja: ({ hoja, alAnotar, mesa, calificando }) => (
    <div className="hoja hoja-refranes">
      <HojaDeRefranes
        hoja={hoja}
        alAnotar={alAnotar}
        actual={mesa?.numero ?? null}
        calificando={calificando ?? false}
      />
      {/* En vivo, su sitio lo ocupa el cronómetro: el tiempo se escribe al calificar. */}
      {(!alAnotar || calificando) && <PieDeHoja casillas={CASILLAS} totales={hoja.totales} />}
    </div>
  ),
})
