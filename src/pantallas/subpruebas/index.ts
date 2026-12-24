import { alcanceDe } from '../../contenido/teoria/edades'
import type { IdSubprueba } from '../../contenido/tipos'
import { PRACTICAS } from '../../practica'
import { buscarPersona } from '../../practica/personas'
import type { DatosDelCaso, Elegidas } from '../../practica/tipos'
import type { Montaje } from '../estudio/montaje'
import { RetoDeCartas } from '../practicar/RetoDeCartas'
import { RetoDeLaberintos } from '../practicar/RetoDeLaberintos'
import { montarCartas, ProtocoloDeCartas } from './cartas'
import { TALLER_DE_FLUIDEZ } from './fluidez'
import './hanoi.css'
import { TALLER_DE_HANOI } from './hanoi'
import './juego.css'
import { TALLER_DE_JUEGO } from './juego'
import { montarLaberintos, ProtocoloDeLaberintos } from './laberintos'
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
  laberintos: {
    montar: montarLaberintos,
    Reto: RetoDeLaberintos,
    Protocolo: ProtocoloDeLaberintos,
  },
  senalamiento: TALLER_DE_SENALAMIENTO,
  ordenamiento: TALLER_DE_ORDENAMIENTO,
  resta: TALLER_DE_RESTA,
  suma: TALLER_DE_SUMA,
  cartas: { montar: montarCartas, Reto: RetoDeCartas, Protocolo: ProtocoloDeCartas },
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

/** `undefined` si no hay tal caso, o si es de alguien a quien no le toca esa subprueba. */
export function montar(
  subprueba: IdSubprueba,
  id: string,
  elegidas: Elegidas = {},
): Montaje | undefined {
  const persona = buscarPersona(id)
  const hay = persona
    ? alcanceDe(subprueba, persona.grupo.id) !== 'no'
    : casosDe(subprueba).some((caso) => caso.id === id)
  return hay ? TALLERES[subprueba].montar(id, elegidas) : undefined
}
