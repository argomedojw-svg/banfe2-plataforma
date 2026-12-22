import type { EvaluacionGuardada } from '../almacen/evaluacion'
import { describirGrupo, tablaA, tablaB, type Resultado } from '../motor'
import { contar, enumerar, escribirDia } from './textos'

/** Los datos que identifican la evaluación, como en la cabecera del protocolo. */
export function Ficha({
  evaluacion: { fecha, edad, escolaridad },
  resultado,
}: {
  evaluacion: EvaluacionGuardada
  resultado: Resultado
}) {
  const grupo = resultado.tipo === 'con-baremo' ? resultado.grupo : null
  const tablas = grupo && [
    ...new Set([tablaA(grupo.id), tablaB(grupo.id, 'OM'), tablaB(grupo.id, 'TOTAL')]),
  ]
  return (
    <dl className="ficha">
      {fecha && (
        <div>
          <dt>Evaluación</dt>
          <dd>{escribirDia(fecha)}</dd>
        </div>
      )}
      <div>
        <dt>Edad</dt>
        <dd>{contar(edad, 'año', 'años')}</dd>
      </div>
      <div>
        <dt>Escolaridad</dt>
        <dd>{escolaridad === null ? 'sin registrar' : contar(escolaridad, 'año', 'años')}</dd>
      </div>
      <div>
        <dt>Grupo normativo</dt>
        <dd>{grupo ? describirGrupo(grupo) : 'sin baremo'}</dd>
      </div>
      {tablas && (
        <div>
          <dt>Tablas del manual</dt>
          <dd>{enumerar(tablas)}</dd>
        </div>
      )}
    </dl>
  )
}
