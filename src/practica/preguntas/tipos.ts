import type { IdCita } from '../../contenido/citas'
import type { IdRegla } from '../../contenido/reglas'
import type { Fuente, NOTA_DIDACTICA } from '../../contenido/tipos'
import type { Opcion } from '../tipos'

/** Una pregunta suelta, sin caso detrás. Cada opción explica por qué sí o por qué no. */
export type Pregunta = { pregunta: string; opciones: readonly Opcion[] } & (
  | { regla: IdRegla }
  | {
      /** La lección que lo explica o, si es de una subprueba, la pantalla de su ficha. */
      pantalla: string
      cita: IdCita
    }
  | { pantalla: string; fuente: Fuente | typeof NOTA_DIDACTICA }
)

export type Preguntas = Readonly<Record<string, Pregunta>>
