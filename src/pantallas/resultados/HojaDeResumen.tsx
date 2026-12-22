import { subtotal, VARIABLES, type Area, type ResultadoConBaremo, type Seccion, type Sumando } from '../../motor'
import { Puntaje } from './origen'

const SECCIONES: readonly { seccion: Seccion; area: Area; rotulo: string }[] = [
  { seccion: 'OM', area: 'OM', rotulo: 'Orbitomedial' },
  { seccion: 'PFA', area: 'PFA', rotulo: 'Prefrontal anterior' },
  { seccion: 'MT', area: 'DL', rotulo: 'Dorsolateral. Memoria de trabajo' },
  { seccion: 'FE', area: 'DL', rotulo: 'Dorsolateral. Funciones ejecutivas' },
]

const SIN_NUMERO: Partial<Record<Sumando['estado'], string>> = {
  'sin-registrar': '–',
  'no-aplicada': 'n. a.',
}

/** El rótulo impreso: «Stroop forma "A". Tiempo» son la subprueba y su puntuación. */
function partir(rotulo: string): [subprueba: string, resto: string] {
  const corte = rotulo.indexOf('. ')
  return corte < 0 ? [rotulo, ''] : [rotulo.slice(0, corte + 1), rotulo.slice(corte + 2)]
}

function Celdas({ sumando }: { sumando: Sumando }) {
  const { variable, via, registrado, natural, codigo, estado } = sumando
  const { rotulo } = VARIABLES[variable]
  const escrito = typeof registrado === 'number' ? registrado : SIN_NUMERO[estado]
  const redondeado = natural !== null && natural !== registrado
  // En negrita, lo que entra en la suma: así lo imprime la figura 4-1 del manual.
  return (
    <>
      <td>
        <Puntaje
          puntuacion={variable}
          nombre={`${rotulo}, natural`}
          clase={`anotado ${via === 'directa' ? 'suma' : ''}`}
          repetido={via === 'codigo'}
        >
          {escrito}
          {redondeado && <small> a {natural}</small>}
        </Puntaje>
      </td>
      {via === 'directa' ? (
        <td className="gris">
          <span className="solo-lector">No se codifica</span>
        </td>
      ) : (
        <td>
          <Puntaje puntuacion={variable} nombre={`${rotulo}, código`} clase="suma">
            {codigo ?? (estado === 'pendiente' ? '?' : '–')}
          </Puntaje>
        </td>
      )}
    </>
  )
}

/** La hoja de resumen del protocolo, con sus secciones, su orden y sus rótulos. */
export function HojaDeResumen({ resultado }: { resultado: ResultadoConBaremo }) {
  return (
    <table className="resumen">
      <thead>
        <tr>
          <th scope="col">Área</th>
          <th scope="col">Subprueba</th>
          <th scope="col">Natural</th>
          <th scope="col">Codificada</th>
        </tr>
      </thead>
      {SECCIONES.map(({ seccion, area, rotulo }) => {
        const sumandos = resultado.areas[area].sumandos.filter(
          ({ variable }) => VARIABLES[variable].seccion === seccion,
        )
        return (
          <tbody key={seccion}>
            {sumandos.map((sumando, i) => {
              const [subprueba, resto] = partir(VARIABLES[sumando.variable].rotulo)
              const previo = sumandos[i - 1]
              const primera =
                !previo || partir(VARIABLES[previo.variable].rotulo)[0] !== subprueba
              return (
                <tr key={sumando.variable}>
                  {i === 0 && (
                    <th scope="rowgroup" rowSpan={sumandos.length + 1} className="area">
                      <span>{rotulo}</span>
                    </th>
                  )}
                  <th scope="row">
                    {primera ? <b>{subprueba}</b> : <span>{subprueba}</span>} {resto}
                  </th>
                  <Celdas sumando={sumando} />
                </tr>
              )
            })}
            <tr className="subtotal">
              <th scope="row">Subtotal</th>
              <td />
              <td>
                <Puntaje puntuacion={seccion} nombre={`Subtotal, ${rotulo}`} clase="suma">
                  {subtotal(resultado.areas[area], seccion) ??
                    (resultado.areas[area].estado === 'pendiente' ? 'por decidir' : 'incompleto')}
                </Puntaje>
              </td>
            </tr>
          </tbody>
        )
      })}
    </table>
  )
}
