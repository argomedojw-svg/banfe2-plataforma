import type { IdSubprueba } from '../contenido/tipos'
import { PRACTICA_DE_CARTAS } from './cartas'
import { practicaDe, type Practica } from './definicion'
import { PRACTICA_DE_LABERINTOS } from './laberintos'
import { ORDENAMIENTO } from './ordenamiento'
import { SENALAMIENTO } from './senalamiento'
import { VISOESPACIAL } from './visoespacial'

export const PRACTICAS: Record<IdSubprueba, Practica> = {
  laberintos: PRACTICA_DE_LABERINTOS,
  senalamiento: practicaDe(SENALAMIENTO),
  ordenamiento: practicaDe(ORDENAMIENTO),
  cartas: PRACTICA_DE_CARTAS,
  visoespacial: practicaDe(VISOESPACIAL),
}
