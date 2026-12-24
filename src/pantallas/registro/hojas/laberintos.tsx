import { useState } from 'react'
import { NUMEROS_DE_LABERINTO, type NumeroDeLaberinto } from '../../../contenido/laminas/laberintos'
import { conCasilla } from '../../../detalle/casillas'
import { LABERINTO_EN_BLANCO, type FilaDeLaberintoAnotada } from '../../../detalle/hojas'
import { leerNatural } from '../../../motor'
import { COLUMNAS, NOMBRE_DE_COLUMNA } from '../../../practica/laberintos/guion'
import { Conteo, type PropsDeHoja } from './piezas'

const enSegundos = (texto: string): number | null => {
  const lectura = leerNatural('laberintos_tiempo', texto)
  return lectura.tipo === 'natural' && typeof lectura.natural === 'number' && lectura.natural > 0
    ? lectura.natural
    : null
}

const escribir = (segundos: number | null) => (segundos === null ? '' : String(segundos))

/** Un tiempo en segundos o mm:ss. Lo que no se entiende no cuenta, y se avisa al salir. */
function Tiempo({
  rotulo,
  segundos,
  suspendido,
  alCambiar,
}: {
  rotulo: string
  segundos: number | null
  suspendido: boolean
  alCambiar: (segundos: number | null) => void
}) {
  const [texto, setTexto] = useState(() => escribir(segundos))
  const [revisado, setRevisado] = useState(false)
  const leidos = enSegundos(texto)
  const [anterior, setAnterior] = useState(segundos)
  if (segundos !== anterior) {
    setAnterior(segundos)
    if (segundos !== leidos) setTexto(escribir(segundos))
  }
  const seEntiende = texto.trim() === '' || leidos !== null
  return (
    <>
      <input
        className="entrada"
        aria-label={rotulo}
        autoComplete="off"
        value={suspendido ? '' : texto}
        disabled={suspendido}
        aria-invalid={revisado && !seEntiende}
        onChange={({ target }) => {
          setTexto(target.value)
          setRevisado(false)
          alCambiar(enSegundos(target.value))
        }}
        onBlur={() => setRevisado(true)}
      />
      {revisado && !seEntiende && <span className="mensaje-error">Segundos o mm:ss</span>}
    </>
  )
}

/** Una fila por laberinto, como en el protocolo. */
export function Laberintos({ hoja: { filas }, alAnotar }: PropsDeHoja<'laberintos'>) {
  function cambiar(numero: NumeroDeLaberinto, cambio: Partial<FilaDeLaberintoAnotada>) {
    const fila = { ...LABERINTO_EN_BLANCO, ...filas[numero], ...cambio }
    const enBlanco = JSON.stringify(fila) === JSON.stringify(LABERINTO_EN_BLANCO)
    alAnotar({ filas: conCasilla(filas, numero, enBlanco ? null : fila) })
  }
  return (
    <>
      <table className="hoja-laberintos">
        <caption className="solo-lector">Errores y tiempo de cada laberinto</caption>
        <thead>
          <tr>
            <th scope="col">Laberinto</th>
            {COLUMNAS.map((columna) => (
              <th key={columna} scope="col">
                {NOMBRE_DE_COLUMNA[columna]}
              </th>
            ))}
            <th scope="col">Tiempo</th>
            <th scope="col">Suspendido</th>
          </tr>
        </thead>
        <tbody>
          {NUMEROS_DE_LABERINTO.map((numero) => {
            const fila = filas[numero] ?? LABERINTO_EN_BLANCO
            return (
              <tr key={numero} data-suspendido={fila.suspendido || undefined}>
                <th scope="row">{numero}</th>
                {COLUMNAS.map((columna) => (
                  <td key={columna}>
                    <Conteo
                      rotulo={`${NOMBRE_DE_COLUMNA[columna]}, laberinto ${numero}`}
                      valor={fila[columna]}
                      alCambiar={(valor) => cambiar(numero, { [columna]: valor })}
                    />
                  </td>
                ))}
                <td>
                  <Tiempo
                    rotulo={`Tiempo, laberinto ${numero}`}
                    segundos={fila.segundos}
                    suspendido={fila.suspendido}
                    alCambiar={(segundos) => cambiar(numero, { segundos })}
                  />
                </td>
                <td>
                  <label className="casilla-de-marcar">
                    <input
                      type="checkbox"
                      checked={fila.suspendido}
                      onChange={({ target }) => cambiar(numero, { suspendido: target.checked })}
                    />
                    <span className="solo-lector">Suspendido, laberinto {numero}</span>
                  </label>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="nota">
        Tiempo en segundos o mm:ss. «Toca» se anota, pero no se califica. De un laberinto suspendido
        no cuentan ni los errores ni el tiempo.
      </p>
    </>
  )
}
