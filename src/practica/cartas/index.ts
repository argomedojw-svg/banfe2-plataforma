import type { IdRegla } from '../../contenido/reglas'
import { buscarCaso } from '../casos'
import type { Decision } from '../tipos'
import { CASOS_DE_CARTAS } from './casos'
import { elegidasPorDefecto, guionDeCartas } from './guion'
import { reglasDelRenglon } from './marcas'
import { MESA_DE_CARTAS } from './mesa'

export const PRACTICA_DE_CARTAS = {
  casos: CASOS_DE_CARTAS,
  guion(id: string) {
    const caso = buscarCaso(CASOS_DE_CARTAS, id)
    return guionDeCartas(caso, elegidasPorDefecto(caso))
  },
  mesa: MESA_DE_CARTAS,
  marcasDeRegla(id: string, { ensayo }: Extract<Decision, { tipo: 'marcas' }>, regla: IdRegla) {
    const caso = buscarCaso(CASOS_DE_CARTAS, id)
    const { numero, letras, criterio, abreSerie } = caso.jugadas[ensayo - 1]!
    // Una carta que coincide en una sola cosa no enseña a mirar todas las coincidencias.
    if (!criterio || (regla === 'cartas.coincidencias' && letras.length < 2)) return false
    return reglasDelRenglon({ numero, letras, criterio, abreSerie }).includes(regla)
  },
}
