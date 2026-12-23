import { pulsarLetra, tiempoAlCortar } from '../../../detalle/cambios'
import { limiteDeTiempo, puntosDeRefran } from '../../../motor'
import { HojaDeRefranes } from '../../subpruebas/refranes'
import { CortePorTiempo, type PropsDeHoja } from './piezas'

export function Refranes({ hoja, alAnotar, cerrada, edad }: PropsDeHoja<'refranes'>) {
  const { elegidas, tiempo } = hoja
  const limite = limiteDeTiempo('refranes_tiempo', edad)
  return (
    <div className="hoja-refranes">
      <HojaDeRefranes
        hoja={{
          ...hoja,
          puntos: elegidas.map((letra, i) => (letra === null ? null : puntosDeRefran(i + 1, letra))),
          totales: {},
        }}
        alPulsar={
          cerrada ? undefined : (numero, letra) => alAnotar(pulsarLetra(hoja, numero, letra))
        }
      />
      <CortePorTiempo
        de="Refranes"
        corte={hoja.corte}
        alCambiar={(corte) =>
          alAnotar({ ...hoja, corte, tiempo: tiempoAlCortar(corte, tiempo, limite) })
        }
      />
      <p className="nota">
        Pulsa una letra para rodearla. Si la pulsas otra vez queda tachada: es la que dijo primero,
        antes de cambiar.
      </p>
    </div>
  )
}
