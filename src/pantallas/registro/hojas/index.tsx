import type { ComponentType } from 'react'
import type { IdSubprueba } from '../../../contenido/tipos'
import type { Hojas } from '../../../detalle/hojas'
import '../../estudio/estudio.css'
import '../../subpruebas/hanoi.css'
import '../../subpruebas/juego.css'
import '../../subpruebas/subpruebas.css'
import { Cartas } from './cartas'
import { Metamemoria, Ordenamiento, Visoespacial } from './ensayos'
import { Fluidez } from './fluidez'
import { Hanoi } from './hanoi'
import './hojas.css'
import { Juego } from './juego'
import { Laberintos } from './laberintos'
import type { PropsDeHoja } from './piezas'
import { Refranes } from './refranes'
import { Semanticas } from './semanticas'
import { Senalamiento } from './senalamiento'
import { Resta, Suma } from './series'
import { StroopA, StroopB } from './stroop'

const HOJAS: { readonly [K in IdSubprueba]: ComponentType<PropsDeHoja<K>> } = {
  laberintos: Laberintos,
  senalamiento: Senalamiento,
  ordenamiento: Ordenamiento,
  resta: Resta,
  suma: Suma,
  cartas: Cartas,
  semanticas: Semanticas,
  'stroop-a': StroopA,
  fluidez: Fluidez,
  juego: Juego,
  refranes: Refranes,
  hanoi: Hanoi,
  metamemoria: Metamemoria,
  visoespacial: Visoespacial,
  'stroop-b': StroopB,
}

/** La hoja del protocolo de una subprueba, para escribir en ella. Se descarga al abrir la primera. */
export function HojaDetallada<K extends IdSubprueba>({ id, ...props }: { id: K } & PropsDeHoja<K>) {
  const Hoja = HOJAS[id] as ComponentType<{ hoja: Hojas[K] }>
  return <Hoja {...props} />
}
