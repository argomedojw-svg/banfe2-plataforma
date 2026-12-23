import type { IdSubprueba } from '../contenido/tipos'
import { PRACTICA_DE_CARTAS } from './cartas'
import { practicaDe, type Practica } from './definicion'
import { FLUIDEZ } from './fluidez'
import { HANOI } from './hanoi'
import { JUEGO } from './juego'
import { PRACTICA_DE_LABERINTOS } from './laberintos'
import { METAMEMORIA } from './metamemoria'
import { ORDENAMIENTO } from './ordenamiento'
import { REFRANES_EN_PRACTICA } from './refranes'
import { RESTA } from './resta'
import { SEMANTICAS } from './semanticas'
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
  semanticas: practicaDe(SEMANTICAS),
  'stroop-a': practicaDe(STROOP_A),
  fluidez: practicaDe(FLUIDEZ),
  juego: practicaDe(JUEGO),
  refranes: practicaDe(REFRANES_EN_PRACTICA),
  hanoi: practicaDe(HANOI),
  metamemoria: practicaDe(METAMEMORIA),
  visoespacial: practicaDe(VISOESPACIAL),
  'stroop-b': practicaDe(STROOP_B),
}
