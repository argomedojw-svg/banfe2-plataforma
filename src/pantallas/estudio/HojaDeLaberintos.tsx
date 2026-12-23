import { NUMEROS_DE_LABERINTO, type NumeroDeLaberinto } from '../../contenido/laminas/laberintos'
import {
  COLUMNAS,
  NOMBRE_DE_COLUMNA,
  type HojaDeLaberintos as Hoja,
} from '../../practica/laberintos/guion'
import { Marca } from '../../ui/Marca'
import { escribirNumero } from '../../ui/textos'

type Valor = number | 'suspendido' | null

/** Una casilla: en blanco, anotada, o anotada hace un momento y por eso rodeada. */
function Casilla({ valor, antes }: { valor: Valor; antes: Valor | undefined }) {
  if (valor === null) return <td />
  const texto = valor === 'suspendido' ? 'Suspendido' : escribirNumero(valor)
  const reciente = antes !== undefined && antes !== valor
  return (
    <td className="anotado">
      {reciente && valor !== 'suspendido' ? <Marca signos={['circulo']}>{texto}</Marca> : texto}
    </td>
  )
}

/** La tabla de registro del protocolo. */
export function HojaDeLaberintos({
  hoja,
  antes,
  actual,
}: {
  hoja: Hoja
  /** Cómo estaba en el paso anterior: rodea lo que acaba de cambiar. */
  antes?: Hoja | undefined
  actual?: NumeroDeLaberinto | undefined
}) {
  const { filas, totales } = hoja
  return (
    <table className="hoja-laberintos">
      <caption className="solo-lector">Hoja de registro de Laberintos</caption>
      <thead>
        <tr>
          <th scope="col">Laberinto</th>
          {COLUMNAS.map((columna) => (
            <th key={columna} scope="col">
              {NOMBRE_DE_COLUMNA[columna]}
            </th>
          ))}
          <th scope="col">Tiempo (s)</th>
        </tr>
      </thead>
      <tbody>
        {NUMEROS_DE_LABERINTO.map((numero) => (
          <tr key={numero} aria-current={numero === actual ? 'step' : undefined}>
            <th scope="row">{numero}</th>
            {COLUMNAS.map((columna) => (
              <Casilla
                key={columna}
                valor={filas[numero][columna]}
                antes={antes?.filas[numero][columna]}
              />
            ))}
            <Casilla valor={filas[numero].tiempo} antes={antes?.filas[numero].tiempo} />
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">Total</th>
          <td className="no-se-usa">
            <span className="solo-lector">No se califica</span>
          </td>
          <Casilla valor={totales.atraviesa} antes={antes?.totales.atraviesa} />
          <Casilla valor={totales.sinSalida} antes={antes?.totales.sinSalida} />
          <Casilla valor={totales.tiempo} antes={antes?.totales.tiempo} />
        </tr>
      </tfoot>
    </table>
  )
}
