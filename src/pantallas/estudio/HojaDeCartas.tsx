import { LETRAS, type ClaseDeError, type Letra } from '../../motor'
import {
  NOMBRE_DE_CLASE,
  PIE_EN_BLANCO,
  SIGLA_DE_CLASE,
  type PieDeCartas,
} from '../../practica/cartas/guion'
import type { FilaDeMarcas, SignoDeLetra } from '../../practica/cartas/marcas'
import { Marca, type Signo } from '../../ui/Marca'

export interface FilaDeRegistro {
  marcas: FilaDeMarcas
  /** Número del acierto dentro de la serie, si lo fue. */
  acierto: number | null
  clase: ClaseDeError | null
}

const DICHO: Record<SignoDeLetra | 'circulo', string> = {
  circulo: 'en un círculo',
  diagonal: 'con diagonal',
  subrayado: 'subrayada',
  equis: 'tachada',
}

/** Una letra con lo que se le haya dibujado encima. */
export function LetraMarcada({ letra, marcas }: { letra: Letra; marcas: FilaDeMarcas }) {
  const signo = marcas.signos[letra]
  const signos: Signo[] = [
    ...(marcas.circulo === letra ? (['circulo'] as const) : []),
    ...(signo ? [signo] : []),
  ]
  return (
    <>
      <Marca signos={signos}>{letra}</Marca>
      {signos.length > 0 && (
        <span className="solo-lector"> {signos.map((uno) => DICHO[uno]).join(' y ')}</span>
      )}
    </>
  )
}

function Fila({
  numero,
  fila,
  actual,
  alElegir,
}: {
  numero: number
  fila: FilaDeRegistro | undefined
  actual: boolean
  alElegir?: ((numero: number) => void) | undefined
}) {
  return (
    <tr aria-current={actual ? 'step' : undefined}>
      <th scope="row">
        {alElegir && fila ? (
          <button type="button" onClick={() => alElegir(numero)}>
            <span className="solo-lector">Corregir la carta </span>
            {numero}
          </button>
        ) : (
          numero
        )}
      </th>
      {LETRAS.map((letra) => (
        <td key={letra}>
          {fila ? <LetraMarcada letra={letra} marcas={fila.marcas} /> : letra}
        </td>
      ))}
      <td className="anotado">
        {fila?.acierto}
        {fila?.clase && (
          <abbr title={NOMBRE_DE_CLASE[fila.clase]}>{SIGLA_DE_CLASE[fila.clase]}</abbr>
        )}
      </td>
    </tr>
  )
}

const POR_BLOQUE = 16

/** La matriz de 64 filas del protocolo, en cuatro bloques, o solo un tramo de ella. */
export function MatrizDeCartas({
  filas,
  actual,
  desde: primera = 0,
  total = 64,
  alElegir,
}: {
  filas: readonly FilaDeRegistro[]
  actual?: number | undefined
  desde?: number
  total?: number
  /** Si se puede volver a una carta ya anotada. */
  alElegir?: ((numero: number) => void) | undefined
}) {
  const cuantos = Math.ceil((total - primera) / POR_BLOQUE)
  const bloques = Array.from({ length: cuantos }, (_, i) => primera + i * POR_BLOQUE)
  return (
    <div className="matriz-cartas">
      {bloques.map((desde) => {
        const hasta = Math.min(desde + POR_BLOQUE, total)
        return (
          <table key={desde}>
            <caption className="solo-lector">
              Registro de las cartas {desde + 1} a {hasta}
            </caption>
            <thead className="solo-lector">
              <tr>
                <th scope="col">Carta</th>
                {LETRAS.map((letra) => (
                  <th key={letra} scope="col">
                    {letra}
                  </th>
                ))}
                <th scope="col">Acierto o clase de error</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: hasta - desde }, (_, i) => desde + i + 1).map((numero) => (
                <Fila
                  key={numero}
                  numero={numero}
                  fila={filas[numero - 1]}
                  actual={numero === actual}
                  alElegir={alElegir}
                />
              ))}
            </tbody>
          </table>
        )
      })}
    </div>
  )
}

const CASILLAS: readonly [keyof PieDeCartas, string][] = [
  ['aciertos', 'Aciertos'],
  ['errores', 'Errores'],
  ['perseveraciones', 'Perseveraciones'],
  ['diferidas', 'Diferidas'],
  ['mantenimiento', 'Mantenimiento'],
  ['tiempo', 'Tiempo (s)'],
]

export function HojaDeCartas({
  filas,
  actual,
  pie = PIE_EN_BLANCO,
}: {
  filas: readonly FilaDeRegistro[]
  actual?: number | undefined
  pie?: PieDeCartas
}) {
  return (
    <div className="hoja-cartas">
      <MatrizDeCartas filas={filas} actual={actual} />
      <dl className="pie-cartas">
        {CASILLAS.map(([casilla, rotulo]) => (
          <div key={casilla}>
            <dt>{rotulo}</dt>
            <dd className="anotado">{pie[casilla]}</dd>
          </div>
        ))}
      </dl>
      <p className="nota">
        C color, F forma, N número, O otro. E error, P perseveración, PD diferida, M mantenimiento:
        estas siglas son de la aplicación.
      </p>
    </div>
  )
}
