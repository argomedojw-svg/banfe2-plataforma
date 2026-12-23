import type { IdRegla } from '../contenido/reglas'
import type { IdSilencio } from '../contenido/tipos'
import type { Opcion } from './tipos'

export interface Objeto {
  nombre: string
  /** Si el manual lo pide para esta subprueba. */
  va: boolean
  porque: string
}

export interface Mesa {
  regla: IdRegla
  objetos: readonly Objeto[]
  /** Dónde se coloca, solo hasta donde lo dice el manual. */
  lugar: { regla: IdRegla; pregunta: string; opciones: readonly Opcion[] }
  silencio: IdSilencio
}

export const DEL_MATERIAL = 'Está en la lista de material del manual.'
