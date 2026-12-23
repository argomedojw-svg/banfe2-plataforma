import type { IdSubprueba } from '../../contenido/tipos'
import { PRACTICAS } from '../../practica'
import type { DatosDelCaso, Elegidas } from '../../practica/tipos'
import type { Montaje } from '../estudio/montaje'
import { RetoDeCartas } from '../practicar/RetoDeCartas'
import { RetoDeLaberintos } from '../practicar/RetoDeLaberintos'
import { montarCartas } from './cartas'
import { montarLaberintos } from './laberintos'
import { TALLER_DE_ORDENAMIENTO } from './ordenamiento'
import { TALLER_DE_SENALAMIENTO } from './senalamiento'
import './subpruebas.css'
import type { Taller } from './taller'
import { TALLER_DE_VISOESPACIAL } from './visoespacial'

export const TALLERES: Record<IdSubprueba, Taller> = {
  laberintos: { montar: montarLaberintos, Reto: RetoDeLaberintos },
  senalamiento: TALLER_DE_SENALAMIENTO,
  ordenamiento: TALLER_DE_ORDENAMIENTO,
  cartas: { montar: montarCartas, Reto: RetoDeCartas },
  visoespacial: TALLER_DE_VISOESPACIAL,
}

export function casosDe(subprueba: IdSubprueba): readonly DatosDelCaso[] {
  return PRACTICAS[subprueba].casos
}

export function montar(
  subprueba: IdSubprueba,
  id: string,
  elegidas: Elegidas = {},
): Montaje | undefined {
  return casosDe(subprueba).some((caso) => caso.id === id)
    ? TALLERES[subprueba].montar(id, elegidas)
    : undefined
}
