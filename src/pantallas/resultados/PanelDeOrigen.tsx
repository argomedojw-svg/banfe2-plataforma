import type { EvaluacionGuardada } from '../../almacen/evaluacion'
import { nombrarPuntuacion } from '../../contenido/subpruebas'
import {
  cadenaDe,
  cadenaDePerfil,
  esVariable,
  filasCercanas,
  NOMBRE_COLUMNA,
  NOMBRE_SECCION,
  tablaB,
  type Columna,
  type ResultadoConBaremo,
} from '../../motor'
import { Cadena } from '../../ui/Cadena'
import type { Seguido } from './origen'
import { eslabonDeLaHoja } from './RegistroDetallado'

const AREAS = ['OM', 'PFA', 'DL'] as const

function nombrar({ vista, puntuacion }: Seguido): string {
  if (esVariable(puntuacion)) {
    const nombre = nombrarPuntuacion(puntuacion)
    return vista === 'perfil' ? `${nombre}, en el perfil` : nombre
  }
  return puntuacion === 'MT' || puntuacion === 'FE'
    ? NOMBRE_SECCION[puntuacion]
    : NOMBRE_COLUMNA[puntuacion]
}

/** La columna de la tabla B a la que llega la suma. */
function columnaDe({ areas }: ResultadoConBaremo, { puntuacion }: Seguido): Columna | null {
  if (puntuacion === 'MT' || puntuacion === 'FE') return 'DL'
  if (!esVariable(puntuacion)) return puntuacion
  return (
    AREAS.find((area) => areas[area].sumandos.some(({ variable }) => variable === puntuacion)) ??
    null
  )
}

/** Las filas vecinas enseñan cuánto mueve el resultado un solo punto. */
function ExtractoDeTablaB({
  resultado,
  columna,
}: {
  resultado: ResultadoConBaremo
  columna: Columna
}) {
  const { natural } = columna === 'TOTAL' ? resultado.total : resultado.areas[columna]
  if (natural === null) return null
  return (
    <table className="extracto">
      <caption className="nota">
        Tabla {tablaB(resultado.grupo.id, columna)}, «{NOMBRE_COLUMNA[columna]}», tal como está
        impresa
      </caption>
      <thead>
        <tr>
          <th scope="col">Natural</th>
          <th scope="col">Normalizada</th>
        </tr>
      </thead>
      <tbody>
        {filasCercanas(resultado.grupo, columna, natural).map((fila, i) => (
          <tr key={i} data-elegida={fila.esLaBuscada || undefined}>
            <td>{fila.natural}</td>
            <td>{fila.normalizada ?? 'en blanco'}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** «¿De dónde sale este número?»: la cadena completa del número pulsado. */
export function PanelDeOrigen({
  evaluacion,
  resultado,
  seguido,
  alCerrar,
}: {
  evaluacion: EvaluacionGuardada
  resultado: ResultadoConBaremo
  seguido: Seguido | null
  alCerrar: () => void
}) {
  const columna = seguido?.vista === 'suma' ? columnaDe(resultado, seguido) : null
  return (
    <aside
      className="origen no-imprimir"
      aria-label="¿De dónde sale este número?"
      aria-live="polite"
      data-vacio={seguido === null || undefined}
    >
      <div className="origen-cabeza">
        <h2>¿De dónde sale este número?</h2>
        {seguido && (
          <button type="button" className="boton boton-discreto" onClick={alCerrar}>
            Cerrar
          </button>
        )}
      </div>
      {seguido ? (
        <div className="origen-cuerpo">
          <div>
            <p className="origen-nombre">{nombrar(seguido)}</p>
            <Cadena
              eslabones={[
                ...(esVariable(seguido.puntuacion)
                  ? eslabonDeLaHoja(evaluacion, seguido.puntuacion)
                  : []),
                ...(seguido.vista === 'perfil'
                  ? cadenaDePerfil(resultado, seguido.puntuacion)
                  : cadenaDe(resultado, seguido.puntuacion)),
              ]}
            />
          </div>
          {columna && <ExtractoDeTablaB resultado={resultado} columna={columna} />}
        </div>
      ) : (
        <p className="menor secundario">
          Pulsa cualquier puntaje para ver la cadena completa: natural, celda de la tabla, código,
          suma y normalizada.
        </p>
      )}
    </aside>
  )
}
