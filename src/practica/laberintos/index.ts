import { comoCuenta, type CuentasDeLaHoja } from '../cuentas'
import { traerCaso } from '../personas'
import { CASOS_DE_LABERINTOS, filaDe, limiteDe } from './casos'
import {
  decisionDelPromedio,
  guionDeLaberintos,
  sumarColumna,
  VARIABLES_DE_LABERINTOS,
} from './guion'
import { MESA_DE_LABERINTOS } from './mesa'

const traer = (id: string) => traerCaso('laberintos', CASOS_DE_LABERINTOS, id)

export const PRACTICA_DE_LABERINTOS = {
  casos: CASOS_DE_LABERINTOS,
  guion: (id: string) => guionDeLaberintos(traer(id)),
  cuentas(id: string): CuentasDeLaHoja {
    const caso = traer(id)
    const filas = caso.recorridos.map((recorrido) => filaDe(recorrido))
    return {
      cuentas: [
        comoCuenta('atraviesa', 'Atraviesa', sumarColumna('atraviesa', filas, 'Atraviesa')),
        comoCuenta('sinSalida', 'Sin salida', sumarColumna('sinSalida', filas, 'Sin salida')),
        comoCuenta('tiempo', 'Tiempo promedio', decisionDelPromedio(filas, limiteDe(caso))),
      ],
      resumen: VARIABLES_DE_LABERINTOS.map(({ total, ...fila }) => ({ ...fila, clave: total })),
    }
  },
  mesa: MESA_DE_LABERINTOS,
}
