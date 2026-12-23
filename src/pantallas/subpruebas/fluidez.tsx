import { LINEAS_DE_FLUIDEZ } from '../../motor'
import { FLUIDEZ } from '../../practica/fluidez'
import {
  MARCAS_DE_FLUIDEZ,
  type LineaDeFluidez,
  type MarcaDeFluidez,
} from '../../practica/fluidez/hoja'
import { LoQueSeOye } from './LoQueSeOye'
import { PieDeHoja } from './PieDeHoja'
import { crearTaller } from './taller'

/** Lo que se escribe junto a la palabra. El protocolo no fija ninguna marca. */
const LETRA: Record<MarcaDeFluidez, string> = {
  perseveración: 'P',
  intrusión: 'I',
  'sin regla': '−',
}

const NOMBRE: Record<MarcaDeFluidez, string> = {
  perseveración: 'perseveración',
  intrusión: 'intrusión',
  'sin regla': 'ni acierto ni intrusión',
}

/** Al marcar cada línea lleva tres botones: caben dos de las tres columnas del papel. */
const LINEAS_AL_MARCAR = 28

/** Una línea numerada por palabra, como en el protocolo. */
export function LineasDeVerbos({
  lineas,
  cuantas = LINEAS_DE_FLUIDEZ,
  alMarcar,
}: {
  lineas: readonly LineaDeFluidez[]
  cuantas?: number
  alMarcar?: ((lugar: number, marca: MarcaDeFluidez | null) => void) | undefined
}) {
  return (
    <ol className="lineas-de-verbos" data-al-marcar={alMarcar && ''}>
      {Array.from({ length: Math.max(cuantas, lineas.length) }, (_, i) => {
        const linea = lineas[i]
        if (!linea) return <li key={i} data-vacia />
        const { palabra, marca } = linea
        return (
          <li key={i}>
            <span className="anotado">{palabra}</span>
            {alMarcar ? (
              <span role="group" aria-label={`Línea ${i + 1}, ${palabra}`}>
                {MARCAS_DE_FLUIDEZ.map((una) => (
                  <button
                    key={una}
                    type="button"
                    aria-label={NOMBRE[una]}
                    aria-pressed={una === marca}
                    onClick={() => alMarcar(i, una === marca ? null : una)}
                  >
                    {LETRA[una]}
                  </button>
                ))}
              </span>
            ) : (
              marca && (
                <b className="anotado">
                  <span aria-hidden="true">{LETRA[marca]}</span>
                  <span className="solo-lector">: {NOMBRE[marca]}</span>
                </b>
              )
            )}
          </li>
        )
      })}
    </ol>
  )
}

const CASILLAS = [
  ['intrusiones', 'Intrusiones'],
  ['perseveraciones', 'Perseveraciones'],
  ['aciertos', 'Aciertos'],
] as const

export const TALLER_DE_FLUIDEZ = crearTaller(FLUIDEZ, {
  Mesa: LoQueSeOye,
  Hoja: ({ hoja, alAnotar, calificando }) => (
    <div className="hoja hoja-fluidez">
      <LineasDeVerbos
        lineas={hoja.lineas}
        {...(alAnotar && {
          cuantas: LINEAS_AL_MARCAR,
          alMarcar: (lugar: number, marca: MarcaDeFluidez | null) =>
            alAnotar({
              ...hoja,
              lineas: hoja.lineas.map((una, i) => (i === lugar ? { ...una, marca } : una)),
            }),
        })}
      />
      {alAnotar && (
        <p className="nota">
          P, perseveración. I, intrusión. −, ni acierto ni intrusión. Sin marca, acierto.
        </p>
      )}
      {/* Mientras corre el minuto no se cuenta nada. */}
      {(!alAnotar || calificando) && <PieDeHoja casillas={CASILLAS} totales={hoja.totales} />}
    </div>
  ),
})
