import { buscarCaso } from '../casos'
import { CASOS_DE_LABERINTOS } from './casos'
import { guionDeLaberintos } from './guion'
import { MESA_DE_LABERINTOS } from './mesa'

export const PRACTICA_DE_LABERINTOS = {
  casos: CASOS_DE_LABERINTOS,
  guion: (id: string) => guionDeLaberintos(buscarCaso(CASOS_DE_LABERINTOS, id)),
  mesa: MESA_DE_LABERINTOS,
}
