import type { IdSubprueba } from '../contenido/tipos'
import { PRACTICA_DE_CARTAS } from './cartas'
import { practicaDe, type Practica } from './definicion'
import { PRACTICA_DE_LABERINTOS } from './laberintos'
import { ORDENAMIENTO } from './ordenamiento'
import { RESTA } from './resta'
import { SENALAMIENTO } from './senalamiento'
import { STROOP_A } from './stroop-a'
import { STROOP_B } from './stroop-b'
import { SUMA } from './suma'
import { VISOESPACIAL } from './visoespacial'

export const PRACTICAS: Record<IdSubprueba, Practica> = {
  laberintos: PRACTICA_DE_LABERINTOS,
  senalamiento: practicaDe(SENALAMIENTO),
  ordenamiento: practicaDe(ORDENAMIENTO),
  resta: practicaDe(RESTA),
  suma: practicaDe(SUMA),
  cartas: PRACTICA_DE_CARTAS,
  'stroop-a': practicaDe(STROOP_A),
  visoespacial: practicaDe(VISOESPACIAL),
  'stroop-b': practicaDe(STROOP_B),
}
