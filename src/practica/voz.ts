/** Lo que se oye en una tarea que no tiene lámina. */
export interface MesaDeVoz {
  /** Lo que lee el evaluador. */
  lee: readonly string[]
  /** Lo que lleva dicho la persona. */
  dice: readonly string[]
  /** Algo que dice fuera de la tarea: una duda, un comentario. */
  aparte: string | null
  /** Algo que se ve, además de lo que se oye. */
  hace?: string
  /** En el reto solo queda a la vista lo último que dijo. */
  alPaso?: true
}

export const SILENCIO: MesaDeVoz = { lee: [], dice: [], aparte: null }
