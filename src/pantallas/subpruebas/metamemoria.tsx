import { PALABRAS_DE_METAMEMORIA } from '../../motor'
import { METAMEMORIA } from '../../practica/metamemoria'
import { claveDeEnsayo } from '../../practica/metamemoria/casos'
import { NUMEROS_DE_ENSAYO, type HojaDeMetamemoria } from '../../practica/metamemoria/hoja'
import type { Totales } from '../../practica/reto'
import { LoQueSeOye } from './LoQueSeOye'
import { PieDeHoja } from './PieDeHoja'
import { TablasDeEnsayos, type GrupoDeEnsayos } from './TablaDeEnsayos'
import { crearTaller } from './taller'

const FILAS = PALABRAS_DE_METAMEMORIA.map((nombre) => ({ nombre }))

/** «total-3» pasa a la columna del ensayo 3. */
const porEnsayo = (totales: Totales, nombre: 'total' | 'error') =>
  Object.fromEntries(
    NUMEROS_DE_ENSAYO.map((n) => [claveDeEnsayo(n - 1), totales[`${nombre}-${n}`]]),
  )

/** La tabla del protocolo: la predicción encima de las palabras; el total y el error, debajo. */
export const tablaDeMetamemoria = (
  { predicciones, totales }: HojaDeMetamemoria,
  alPredecir?: (clave: string, cifra: number | null) => void,
): GrupoDeEnsayos => ({
  numero: 1,
  titulo: <span className="solo-lector">Predicción y palabras de cada ensayo</span>,
  filas: FILAS,
  ensayos: NUMEROS_DE_ENSAYO.length,
  arriba: [{ nombre: 'Predicción', cifras: predicciones, alEscribir: alPredecir }],
  abajo: [
    { nombre: 'Total', cifras: porEnsayo(totales, 'total') },
    { nombre: 'Error', cifras: porEnsayo(totales, 'error') },
  ],
})

const CASILLAS = [
  ['intrusiones', 'Intrusiones'],
  ['perseveraciones', 'Perseveraciones'],
  ['positivos', 'Errores positivos'],
  ['negativos', 'Errores negativos'],
  ['errores', 'Total de errores'],
] as const

export const TALLER_DE_METAMEMORIA = crearTaller(METAMEMORIA, {
  Mesa: LoQueSeOye,
  seCierra: true,
  Hoja: ({ hoja, alAnotar, mesa, calificando }) => (
    <div className="hoja hoja-metamemoria">
      <TablasDeEnsayos
        grupos={[
          tablaDeMetamemoria(
            hoja,
            alAnotar &&
              ((clave, cifra) =>
                alAnotar({ ...hoja, predicciones: { ...hoja.predicciones, [clave]: cifra } })),
          ),
        ]}
        hoja={hoja}
        alAnotar={alAnotar}
        oido={mesa?.dice ?? []}
        ajeno="Palabra que no está en la lista"
      />
      {(!alAnotar || calificando) && <PieDeHoja casillas={CASILLAS} totales={hoja.totales} />}
    </div>
  ),
})
