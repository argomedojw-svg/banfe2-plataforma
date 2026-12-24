import type { EvaluacionGuardada } from '../almacen/evaluacion'
import type { Resultado } from '../motor'
import { datosDe } from './resumen'

/** Los datos que identifican la evaluación, como en la cabecera del protocolo. */
export function Ficha({
  evaluacion,
  resultado,
}: {
  evaluacion: EvaluacionGuardada
  resultado: Resultado
}) {
  return (
    <dl className="ficha">
      {datosDe(evaluacion, resultado).map(([rotulo, valor]) => (
        <div key={rotulo}>
          <dt>{rotulo}</dt>
          <dd>{valor}</dd>
        </div>
      ))}
    </dl>
  )
}
