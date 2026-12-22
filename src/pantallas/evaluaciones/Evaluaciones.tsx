import { useState } from 'react'
import { Link } from 'react-router'
import { ID_EJEMPLO, tienda } from '../../almacen'
import type { UltimaCopia } from '../../almacen/base'
import type { EvaluacionGuardada } from '../../almacen/evaluacion'
import { useTienda } from '../../almacen/usar'
import { describirGrupo } from '../../motor'
import { Carga } from '../../ui/Carga'
import { Confirmacion } from '../../ui/Confirmacion'
import { Pagina } from '../../ui/Pagina'
import { RecordatorioDeCopia } from '../../ui/Recordatorio'
import { resumir } from '../../ui/resumen'
import { escribirDia } from '../../ui/textos'
import './evaluaciones.css'

function Fila({
  evaluacion,
  alBorrar,
}: {
  evaluacion: EvaluacionGuardada
  alBorrar: () => void
}) {
  const { id, persona, fecha, edad } = evaluacion
  const { resultado, situacion } = resumir(evaluacion)
  return (
    <tr>
      <th scope="row">
        <Link to={`/evaluaciones/${id}`}>{persona}</Link>
      </th>
      <td>{escribirDia(fecha, 'corto')}</td>
      <td className="col-edad">{edad}</td>
      <td className="col-grupo">
        {resultado.tipo === 'con-baremo' ? describirGrupo(resultado.grupo) : 'sin baremo'}
      </td>
      <td>{situacion}</td>
      <td className="col-acciones">
        <Link to={`/resultados/${id}`}>
          Resultados<span className="solo-lector"> de {persona}</span>
        </Link>
        <button type="button" className="boton boton-discreto" onClick={alBorrar}>
          Borrar<span className="solo-lector"> {persona}</span>
        </button>
      </td>
    </tr>
  )
}

/** Qué se podría recuperar de una evaluación borrada. */
function describirRespaldo(
  { id, modificada }: EvaluacionGuardada,
  { copiadas }: UltimaCopia,
): string {
  if (copiadas[id] === modificada) return 'Tu última copia de seguridad la incluye.'
  return copiadas[id]
    ? 'Tu copia de seguridad trae una versión anterior: lo que cambiaste después se pierde.'
    : 'No tiene copia de seguridad: no se podrá recuperar.'
}

export function Evaluaciones() {
  const { carga, evaluaciones, copia } = useTienda()
  const [porBorrar, setPorBorrar] = useState<EvaluacionGuardada | null>(null)
  const [fallo, setFallo] = useState<string | null>(null)
  if (carga !== 'lista') return <Carga carga={carga} />

  const enOrden = [...evaluaciones].sort(
    (a, b) => b.fecha.localeCompare(a.fecha) || b.creada.localeCompare(a.creada),
  )

  async function borrar({ id }: EvaluacionGuardada): Promise<void> {
    setPorBorrar(null)
    try {
      await tienda.borrar(id)
      setFallo(null)
    } catch (causa) {
      setFallo(causa instanceof Error ? causa.message : String(causa))
    }
  }

  return (
    <Pagina
      titulo="Evaluaciones"
      ancho="hoja"
      acciones={
        <Link className="boton boton-principal" to="/evaluaciones/nueva">
          Nueva evaluación
        </Link>
      }
    >
      <RecordatorioDeCopia />
      {fallo && (
        <p className="aviso aviso-fuerte" role="alert">
          No se pudo borrar. El navegador respondió «{fallo}».
        </p>
      )}
      {enOrden.length === 0 ? (
        <p>Todavía no hay evaluaciones en este navegador.</p>
      ) : (
        <table className="evaluaciones">
          <thead>
            <tr>
              <th scope="col">Código</th>
              <th scope="col">Fecha</th>
              <th scope="col" className="col-edad">
                Edad
              </th>
              <th scope="col" className="col-grupo">
                Grupo normativo
              </th>
              <th scope="col">Situación</th>
              <th scope="col">
                <span className="solo-lector">Acciones</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {enOrden.map((evaluacion) => (
              <Fila
                key={evaluacion.id}
                evaluacion={evaluacion}
                alBorrar={() => setPorBorrar(evaluacion)}
              />
            ))}
          </tbody>
        </table>
      )}
      <p className="menor caso-aparte">
        Para probar sin guardar nada: <Link to={`/evaluaciones/${ID_EJEMPLO}`}>el caso del manual</Link>
        , de 55 años y 17 de escolaridad.
      </p>
      <Confirmacion
        abierta={porBorrar !== null}
        titulo={`Borrar la evaluación de ${porBorrar?.persona ?? ''}`}
        accion="Borrar"
        alConfirmar={() => porBorrar && void borrar(porBorrar)}
        alCancelar={() => setPorBorrar(null)}
      >
        {porBorrar && (
          <p>
            Se borra de este navegador la del {escribirDia(porBorrar.fecha)}, con sus puntuaciones y
            decisiones. {describirRespaldo(porBorrar, copia)}
          </p>
        )}
      </Confirmacion>
    </Pagina>
  )
}
