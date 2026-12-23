import { describirGrupo, tablaA } from '../../motor'
import { codigoDe, grupoDe, seSumaTalCual } from '../../practica/codigos'
import type { Persona, Puntuacion } from '../../practica/tipos'
import { escribirNumero } from '../../ui/textos'

/** Del natural al código, con la tabla del grupo de la persona. */
export function CodigosDelCaso({
  persona,
  filas,
}: {
  persona: Persona
  filas: readonly Puntuacion[]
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
          const codigos = valores.map((valor) => codigoDe(grupo, variable, valor))
          return (
            <tr key={variable}>
              <th scope="row">{rotulo}</th>
              <td className="anotado">{valores.map(escribirNumero).join(' o ')}</td>
              <td>
                {seSumaTalCual(grupo, variable) ? (
                  <span className="secundario">se suma tal cual</span>
                ) : (
                  <span className="recuadro">
                    {codigos.includes(null) ? 'sin código' : codigos.join(' o ')}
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
