import { DATOS, variablesDelGrupo, type IdGrupo } from '../../motor'
import { puntuacionesDe } from '../areas'
import type { IdSubprueba } from '../tipos'

/** Qué se recorta donde una subprueba no se aplica entera. Una prueba lo coteja con los datos. */
export const RECORTES: Partial<Record<IdGrupo, Partial<Record<IdSubprueba, string>>>> = {
  '6-7': {
    semanticas: 'Sin las abstractas',
    hanoi: 'Solo con 3 discos',
    visoespacial: 'Solo la secuencia máxima',
  },
  '8-9': {
    ordenamiento: 'Solo las listas 1 y 2',
    resta: 'Solo 40\u00a0−\u00a03',
    hanoi: 'Solo con 3 discos',
  },
  '31-55_esc4-9': { ordenamiento: 'Solo las listas 1 y 2' },
}

export type Alcance = 'entera' | 'recortada' | 'no'

/** Cuánto de una subprueba se suma en un grupo normativo. */
export function alcanceDe(subprueba: IdSubprueba, id: IdGrupo): Alcance {
  const grupo = DATOS.grupos.find((uno) => uno.id === id)
  if (!grupo) throw new Error(`No existe el grupo ${id}`)
  const delGrupo = new Set(variablesDelGrupo(grupo).map(({ variable }) => variable))
  const suyas = puntuacionesDe(subprueba)
  const pedidas = suyas.filter(({ variable }) => delGrupo.has(variable))
  if (pedidas.length === 0) return 'no'
  return pedidas.length === suyas.length ? 'entera' : 'recortada'
}
