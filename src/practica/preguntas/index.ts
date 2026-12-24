import { barajar } from '../../azar'
import type { IdCita } from '../../contenido/citas'
import { DE_QUE, rutaDeEstudio, type DeQue } from '../../contenido/deQue'
import { REGLAS } from '../../contenido/reglas'
import type { Fuente, NOTA_DIDACTICA } from '../../contenido/tipos'
import { NO_LO_INDICA } from '../guion'
import type { Opcion } from '../tipos'
import { PREGUNTAS_DE_LA_BATERIA } from './bateria'
import { PREGUNTAS_DE_SUBPRUEBA } from './subpruebas'
import type { Pregunta, Preguntas } from './tipos'

export type { Pregunta } from './tipos'

const TODAS: Preguntas = { ...PREGUNTAS_DE_LA_BATERIA, ...PREGUNTAS_DE_SUBPRUEBA }

export type PreguntaSituada = Pregunta & {
  /** `subprueba.asunto`. Con él se guardan las respuestas: no lo cambies. */
  id: string
  de: DeQue
}

export const PREGUNTAS: readonly PreguntaSituada[] = DE_QUE.flatMap((de) =>
  Object.entries(TODAS)
    .filter(([id]) => id.startsWith(`${de}.`))
    .map(([id, pregunta]) => ({ ...pregunta, id, de })),
)

const POR_ID = new Map(PREGUNTAS.map((pregunta) => [pregunta.id, pregunta]))

export const preguntaDe = (id: string): PreguntaSituada | undefined => POR_ID.get(id)

/** En qué se apoya la respuesta y dónde se explica entera. */
export function origenDe(pregunta: PreguntaSituada): {
  ruta: string
  origen: { cita: IdCita } | { fuente: Fuente | typeof NOTA_DIDACTICA }
} {
  if ('regla' in pregunta) {
    const { cita, pantalla } = REGLAS[pregunta.regla]
    return { ruta: rutaDeEstudio(pregunta.de, pantalla), origen: { cita } }
  }
  return {
    ruta: rutaDeEstudio(pregunta.de, pregunta.pantalla),
    origen: 'cita' in pregunta ? { cita: pregunta.cita } : { fuente: pregunta.fuente },
  }
}

/** Las respuestas en otro orden cada vez. «El manual no lo indica» queda siempre al final. */
export function barajarOpciones(opciones: readonly Opcion[]): Opcion[] {
  const alFinal = opciones.filter(({ texto }) => texto === NO_LO_INDICA)
  return [...barajar(opciones.filter((una) => !alFinal.includes(una))), ...alFinal]
}
