import { SENALAMIENTO } from '../../practica/senalamiento'
import { LaminaNumerada, LaminaSenalada } from './Lamina1'
import { PieDeHoja } from './PieDeHoja'
import { crearTaller } from './taller'

const CASILLAS = [
  ['tiempo', 'Tiempo'],
  ['perseveraciones', 'Perseveraciones'],
  ['omisiones', 'Omisiones'],
  ['aciertos', 'Aciertos (máx. 25)'],
] as const

export const TALLER_DE_SENALAMIENTO = crearTaller(SENALAMIENTO, {
  Mesa: LaminaSenalada,
  Hoja: ({ hoja, alAnotar }) => (
    <div className="hoja hoja-senalamiento">
      <LaminaNumerada
        senaladas={hoja.senaladas}
        alAnotar={alAnotar && ((senaladas) => alAnotar({ ...hoja, senaladas }))}
      />
      <PieDeHoja casillas={CASILLAS} totales={hoja.totales} />
    </div>
  ),
})
