import { calificarSenalamiento } from '../../../motor'
import { LaminaNumerada } from '../../subpruebas/Lamina1'
import { PieDeHoja } from '../../subpruebas/PieDeHoja'
import type { PropsDeHoja } from './piezas'

/** La copia de la lámina que trae el protocolo: se escribe en ella el orden señalado. */
export function Senalamiento({ hoja, alAnotar, cerrada }: PropsDeHoja<'senalamiento'>) {
  const { senaladas } = hoja
  return (
    <>
      <div className="hoja-senalamiento">
        <LaminaNumerada
          senaladas={senaladas}
          alAnotar={cerrada ? undefined : (nuevas) => alAnotar({ ...hoja, senaladas: nuevas })}
        />
      </div>
      <PieDeHoja
        casillas={[
          ['senaladas', 'Señalamientos'],
          ['omisiones', 'Omisiones'],
        ]}
        totales={
          senaladas.length === 0
            ? {}
            : {
                senaladas: senaladas.length,
                omisiones: calificarSenalamiento(senaladas).omisiones,
              }
        }
      />
      <p className="nota">
        Pulsa las figuras en el orden en que las señaló. Es tu copia del protocolo: no se la muestres
        a la persona.
      </p>
    </>
  )
}
