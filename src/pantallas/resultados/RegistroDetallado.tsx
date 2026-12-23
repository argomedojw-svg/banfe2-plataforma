import type { EvaluacionGuardada } from '../../almacen/evaluacion'
import { nombrarPuntuacion, SUBPRUEBAS } from '../../contenido/subpruebas'
import { correccionesDe, saleDeLaHoja, segunLaHoja } from '../../detalle/registro'
import type { Eslabon, Natural, Variable } from '../../motor'
import { conMinuscula, enumerar } from '../../ui/textos'

const decir = (natural: Natural | null, siFalta: string) =>
  natural === null ? siFalta : natural === 'no-aplicada' ? 'no aplicada' : `${natural}`

/** El primer paso de la cadena, si la puntuación tiene hoja: de dónde sale la natural. */
export function eslabonDeLaHoja(evaluacion: EvaluacionGuardada, variable: Variable): Eslabon[] {
  const calculada = segunLaHoja(evaluacion, variable)
  if (!calculada) return []
  const suya = 'natural' in calculada ? calculada.natural : null
  if (evaluacion.corregidas.includes(variable)) {
    const texto =
      suya === null
        ? 'Escrita a mano: su hoja detallada no la da'
        : `Corregida a mano: su hoja detallada da ${decir(suya, '')}`
    return [{ texto, fuente: 'Registro de la evaluación' }]
  }
  if (suya === null || !saleDeLaHoja(evaluacion, variable)) return []
  return [
    {
      texto: `Calculada con su hoja detallada: ${decir(suya, '')}`,
      fuente: 'Respuestas registradas y reglas del manual, cap. 4',
    },
  ]
}

/** Qué subpruebas tienen hoja y qué puntuaciones suyas se escribieron a mano. También en papel. */
export function RegistroDetallado({
  evaluacion,
  pedidas,
}: {
  evaluacion: EvaluacionGuardada
  pedidas: readonly Variable[]
}) {
  const conHoja = SUBPRUEBAS.filter(({ id }) => evaluacion.detalle[id])
  if (conHoja.length === 0) return null
  const correcciones = correccionesDe(evaluacion).filter(({ variable }) =>
    pedidas.includes(variable),
  )
  return (
    <section className="seccion seccion-detallado" aria-labelledby="titulo-detallado">
      <h2 id="titulo-detallado">Registro detallado</h2>
      <p>
        {conHoja.length === SUBPRUEBAS.length
          ? 'Todas las subpruebas tienen su hoja detallada.'
          : `${conHoja.length === 1 ? 'Tiene' : 'Tienen'} hoja detallada: ${enumerar(conHoja.map(({ nombre }) => conMinuscula(nombre)))}. Las demás se escribieron en modo rápido.`}{' '}
        {correcciones.length === 0 && 'Todas sus puntuaciones salen de ella, sin correcciones.'}
      </p>
      {correcciones.length > 0 && (
        <div className="impreso">
          <table>
            <caption className="nota">Puntuaciones escritas a mano</caption>
            <thead>
              <tr>
                <th scope="col">Puntuación</th>
                <th scope="col">La hoja da</th>
                <th scope="col">Cuenta</th>
              </tr>
            </thead>
            <tbody>
              {correcciones.map(({ variable, escrita, hoja }) => (
                <tr key={variable}>
                  <th scope="row">{nombrarPuntuacion(variable)}</th>
                  <td>{decir('natural' in hoja ? hoja.natural : null, 'sin dato')}</td>
                  <td className="anotado">{decir(escrita, 'en blanco')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
