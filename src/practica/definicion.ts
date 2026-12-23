import type { IdSubprueba } from '../contenido/tipos'
import { buscarCaso } from './casos'
import type { FilaDeResumen } from './codigos'
import type { Escena } from './guion'
import type { Mesa } from './mesa'
import type { HojaConTotales, Reto } from './reto'
import type { DatosDelCaso, Decision, Paso } from './tipos'
import type { IdRegla } from '../contenido/reglas'

/**
 * Todo lo que distingue a una subprueba al practicarla, sin pantallas. `M` es lo que se ve en la
 * mesa y `H` la hoja de registro: el guion las va cambiando paso a paso, y en el reto la hoja la
 * llena quien practica.
 */
export interface Definicion<C extends DatosDelCaso, M, H extends HojaConTotales> {
  subprueba: Exclude<IdSubprueba, 'laberintos' | 'cartas'>
  casos: readonly C[]
  guion: (caso: C) => readonly Paso<Escena<M, H>>[]
  mesa: Mesa
  /** Qué totales pasan a la hoja de resumen. */
  resumen: readonly FilaDeResumen[]
  enBlanco: (caso: C) => H
  reto: Reto<C, M, H>
}

/** Lo que tiene una subprueba para practicarse: tres casos, sus guiones y la mesa. */
export interface Practica {
  casos: readonly DatosDelCaso[]
  guion: (id: string) => readonly Paso<unknown>[]
  mesa: Mesa
  /** Si las marcas de una carta ponen a prueba una regla. Solo en Clasificación de cartas. */
  marcasDeRegla?: (
    id: string,
    decision: Extract<Decision, { tipo: 'marcas' }>,
    regla: IdRegla,
  ) => boolean
}

export function practicaDe<C extends DatosDelCaso, M, H extends HojaConTotales>({
  casos,
  guion,
  mesa,
}: Definicion<C, M, H>): Practica {
  return { casos, mesa, guion: (id) => guion(buscarCaso(casos, id)) }
}
