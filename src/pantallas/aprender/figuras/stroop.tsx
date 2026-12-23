import { calificarStroop, marcarStroop, palabrasStroop } from '../../../motor'
import { HOJA_DE_STROOP } from '../../../practica/stroop/hoja'
import { indiceDe } from '../../../practica/stroop/casos'
import { ColumnasSueltas, LaminaStroop, PalabraImpresa } from '../../subpruebas/LaminaStroop'
import { HojaStroop, Trazo } from '../../subpruebas/stroop'

/** VERDE, subrayada y en rojo; ROSA, sin subrayar y en café. */
const RESPUESTAS: readonly { indice: number; dice: string }[] = [
  { indice: indiceDe(1, 3), dice: 'rojo' },
  { indice: indiceDe(1, 3), dice: 'verde' },
  { indice: indiceDe(1, 3), dice: 'ver-rojo' },
  { indice: indiceDe(2, 3), dice: 'café' },
]

/** Cómo cuenta cada respuesta, según el motor. */
function contarComo(indice: number, dice: string): string {
  const marca = marcarStroop(palabrasStroop('A')[indice]!, dice)
  if (!marca) return 'acierto'
  const { erroresStroop } = calificarStroop('A', { [indice]: marca })
  return erroresStroop > 0 ? 'error Stroop' : 'error no Stroop'
}

function TablaDeRespuestas() {
  return (
    <table className="tabla-signos respuestas-stroop">
      <thead>
        <tr>
          <th scope="col">En la lámina</th>
          <th scope="col">Dice</th>
          <th scope="col">Se marca</th>
        </tr>
      </thead>
      <tbody>
        {RESPUESTAS.map(({ indice, dice }) => {
          const cuenta = contarComo(indice, dice)
          return (
            <tr key={dice}>
              <th scope="row">
                <span className="sobre-lamina">
                  <PalabraImpresa forma="A" palabra={palabrasStroop('A')[indice]!} />
                </span>
              </th>
              <td>«{dice}»</td>
              <td className="anotado">
                <Trazo marca={cuenta === 'acierto' ? 'palomita' : 'error'} /> {cuenta}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export const FIGURAS_DE_STROOP = {
  'stroop-efecto': () => (
    <ColumnasSueltas
      forma="A"
      columnas={[
        { numero: 3, rotulo: 'Columna 3' },
        { numero: 1, rotulo: 'Columna 1' },
      ]}
    />
  ),
  'lamina-4': () => <LaminaStroop forma="A" />,
  'stroop-a-hoja': () => <HojaStroop forma="A" hoja={HOJA_DE_STROOP} />,
  'stroop-errores': TablaDeRespuestas,
  'lamina-5': () => <LaminaStroop forma="B" />,
  'stroop-b-hoja': () => <HojaStroop forma="B" hoja={HOJA_DE_STROOP} />,
}
