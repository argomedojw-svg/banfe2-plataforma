import type { IdSubprueba } from '../../contenido/tipos'
import { PRACTICAS } from '../../practica'
import type { DatosDelCaso, Elegidas } from '../../practica/tipos'
import type { Montaje } from '../estudio/montaje'
import { RetoDeCartas } from '../practicar/RetoDeCartas'
import { RetoDeLaberintos } from '../practicar/RetoDeLaberintos'
import { montarCartas } from './cartas'
import { TALLER_DE_FLUIDEZ } from './fluidez'
import './hanoi.css'
import { TALLER_DE_HANOI } from './hanoi'
import './juego.css'
import { TALLER_DE_JUEGO } from './juego'
import { montarLaberintos } from './laberintos'
import { TALLER_DE_METAMEMORIA } from './metamemoria'
import { TALLER_DE_ORDENAMIENTO } from './ordenamiento'
import { TALLER_DE_REFRANES } from './refranes'
import { TALLER_DE_SEMANTICAS } from './semanticas'
import { TALLER_DE_SENALAMIENTO } from './senalamiento'
import { TALLER_DE_RESTA, TALLER_DE_SUMA } from './series'
import { TALLER_DE_STROOP_A, TALLER_DE_STROOP_B } from './stroop'
import './subpruebas.css'
import type { Taller } from './taller'
import { TALLER_DE_VISOESPACIAL } from './visoespacial'

export const TALLERES: Record<IdSubprueba, Taller> = {
  laberintos: { montar: montarLaberintos, Reto: RetoDeLaberintos },
  senalamiento: TALLER_DE_SENALAMIENTO,
  ordenamiento: TALLER_DE_ORDENAMIENTO,
  resta: TALLER_DE_RESTA,
  suma: TALLER_DE_SUMA,
  cartas: { montar: montarCartas, Reto: RetoDeCartas },
  semanticas: TALLER_DE_SEMANTICAS,
  'stroop-a': TALLER_DE_STROOP_A,
  fluidez: TALLER_DE_FLUIDEZ,
  juego: TALLER_DE_JUEGO,
  refranes: TALLER_DE_REFRANES,
  hanoi: TALLER_DE_HANOI,
  metamemoria: TALLER_DE_METAMEMORIA,
  visoespacial: TALLER_DE_VISOESPACIAL,
  'stroop-b': TALLER_DE_STROOP_B,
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
