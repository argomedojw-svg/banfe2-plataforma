import type { IdCita } from '../citas'
import type { Fuente } from '../tipos'

export type Tema = 'consigna' | 'tiempo' | 'edad' | 'criterio'

/** Una pregunta corta para recordar, con su respuesta y su origen. */
export type Tarjeta = {
  frente: string
  /** La pantalla de la ficha que lo explica. En las de toda la batería, la lección. */
  pantalla: string
  /** Lo que se añade a la respuesta y no viene del manual. */
  nota?: string
} & (
  | {
      /** La respuesta es el texto del manual, que hay que saber decir. */
      cita: IdCita
      /** Los trozos que no pueden faltar, copiados tal cual del texto. */
      claves: readonly string[]
    }
  | {
      reves: string
      cita: IdCita
      /** Otro texto que hace falta para sostenerla entera. */
      tambien?: IdCita
    }
  /** Sale de una tabla, no de una frase. */
  | { reves: string; fuente: Fuente }
)

export type Tarjetas = Readonly<Record<string, Tarjeta>>
