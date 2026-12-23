import { describirGrupo, tablaA, type Variable } from '../../motor'
import { codigoDe, grupoDe, seSumaTalCual } from '../../practica/codigos'
import type { Persona } from '../../practica/tipos'

export interface FilaDeCodigo {
  variable: Variable
  rotulo: string
  /** Dos valores cuando el manual no dice cuál: un promedio que acaba en 0.5 exacto. */
  valores: readonly number[]
}

/** Del natural al código, con la tabla del grupo de la persona. */
export function CodigosDelCaso({
  persona,
  filas,
}: {
  persona: Persona
  filas: readonly FilaDeCodigo[]
}) {
  const grupo = grupoDe(persona)
  return (
    <table className="codigos-del-caso">
      <caption className="nota">
        Tabla {tablaA(grupo.id)}, {describirGrupo(grupo)}
      </caption>
      <thead>
        <tr>
          <th scope="col">Puntuación</th>
          <th scope="col">Natural</th>
          <th scope="col">Código</th>
        </tr>
      </thead>
      <tbody>
        {filas.map(({ variable, rotulo, valores }) => {
          return (
            <tr key={variable}>
              <th scope="row">{rotulo}</th>
              <td className="anotado">{valores.join(' o ')}</td>
              <td>
                {seSumaTalCual(grupo, variable) ? (
                  <span className="secundario">se suma tal cual</span>
                ) : (
                  <span className="recuadro">
                    {valores.map((valor) => codigoDe(grupo, variable, valor)).join(' o ')}
                  </span>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}
