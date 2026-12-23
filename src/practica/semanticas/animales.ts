import { enumerar } from '../../ui/textos'

const FEMENINOS: ReadonlySet<string> = new Set([
  'hormiga', 'lagartija', 'mosca', 'araña', 'tortuga', 'ballena', 'víbora', 'jirafa', 'gallina', 'vaca',
])

/** «la jirafa», «el águila» */
export const conArticulo = (animal: string): string =>
  `${FEMENINOS.has(animal) ? 'la' : 'el'} ${animal}`

export const enumerarAnimales = (animales: readonly string[]): string =>
  enumerar(animales.map(conArticulo))

/** Lo que se ve y se oye mientras clasifica: el criterio y los animales que va diciendo. */
export interface MesaDeLamina3 {
  criterio: string | null
  animales: readonly string[]
  /** Algo que dice fuera de la tarea. */
  aparte: string | null
  /** En el reto, los animales llegan a su ritmo. */
  alPaso?: true
}

export const LAMINA_3_QUIETA: MesaDeLamina3 = { criterio: null, animales: [], aparte: null }
