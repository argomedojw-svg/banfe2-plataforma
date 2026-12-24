import type { IdRegla } from '../../contenido/reglas'
import { contarCartas } from '../../motor'
import { comoCuenta, conReloj, type CuentasDeLaHoja } from '../cuentas'
import { traerCaso } from '../personas'
import type { Decision } from '../tipos'
import { CASOS_DE_CARTAS } from './casos'
import {
  decisionDeConteo,
  elegidasPorDefecto,
  guionDeCartas,
  VARIABLES_DE_CARTAS,
} from './guion'
import { reglasDelRenglon } from './marcas'
import { MESA_DE_CARTAS } from './mesa'

const traer = (id: string) => traerCaso('cartas', CASOS_DE_CARTAS, id)

export const PRACTICA_DE_CARTAS = {
  casos: CASOS_DE_CARTAS,
  guion(id: string) {
    const caso = traer(id)
    return guionDeCartas(caso, elegidasPorDefecto(caso))
  },
  cuentas(id: string): CuentasDeLaHoja {
    const caso = traer(id)
    const conteo = contarCartas(caso.jugadas, elegidasPorDefecto(caso))
    return {
      cuentas: VARIABLES_DE_CARTAS.map(({ casilla, rotulo }) =>
        casilla === 'tiempo'
          ? conReloj(casilla, 'cartas.tiempo', caso.segundos)
          : comoCuenta(casilla, rotulo, decisionDeConteo(casilla, conteo)),
      ),
      resumen: VARIABLES_DE_CARTAS.map(({ casilla, ...fila }) => ({ ...fila, clave: casilla })),
    }
  },
  mesa: MESA_DE_CARTAS,
  marcasDeRegla(id: string, { ensayo }: Extract<Decision, { tipo: 'marcas' }>, regla: IdRegla) {
    const caso = traer(id)
    const { numero, letras, criterio, abreSerie } = caso.jugadas[ensayo - 1]!
    // Una carta que coincide en una sola cosa no enseña a mirar todas las coincidencias.
    if (!criterio || (regla === 'cartas.coincidencias' && letras.length < 2)) return false
    return reglasDelRenglon({ numero, letras, criterio, abreSerie }).includes(regla)
  },
}
