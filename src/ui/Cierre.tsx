import { cambiosDesdeElCierre, fotografiar } from '../almacen/evaluacion'
import type { Edicion } from '../almacen/usar'
import { NOMBRE_COLUMNA, type Resultado } from '../motor'
import { enumerar, escribirMomento } from './textos'

/** Cerrar protege la evaluación de cambios sin querer y conserva lo que se leía ese día. */
export function Cierre({
  edicion: { evaluacion, clase, cambiar },
  resultado,
}: {
  edicion: Edicion
  resultado: Resultado
}) {
  const { cierre } = evaluacion
  if (clase === 'ejemplo') return null
  if (cierre) {
    const cambios = cambiosDesdeElCierre(cierre, resultado)
    return (
      <div className="aviso no-imprimir">
        <p>
          <strong>Evaluación cerrada</strong> el {escribirMomento(cierre.fecha)}. Se puede leer, pero
          no cambiar.
        </p>
        {cambios.length > 0 && (
          <p>
            <strong className="rotulo-errata">Ojo:</strong> hoy se lee distinto de cuando la
            cerraste en {enumerar(cambios.map((columna) => NOMBRE_COLUMNA[columna].toLowerCase()))}.
            Cambió el cálculo de la aplicación, no tus puntuaciones.
          </p>
        )}
        <div className="botones">
          <button type="button" className="boton boton-chico" onClick={() => cambiar({ cierre: null })}>
            Reabrir para corregir
          </button>
        </div>
      </div>
    )
  }
  if (resultado.tipo !== 'con-baremo' || !resultado.cerrable) return null
  return (
    <div className="aviso no-imprimir">
      <p>
        No queda nada por registrar ni por decidir. Al cerrarla queda protegida de cambios sin
        querer; la puedes reabrir cuando haga falta.
      </p>
      <div className="botones">
        <button
          type="button"
          className="boton boton-chico"
          onClick={() =>
            cambiar({
              cierre: { fecha: new Date().toISOString(), totales: fotografiar(resultado) },
            })
          }
        >
          Cerrar la evaluación
        </button>
      </div>
    </div>
  )
}
