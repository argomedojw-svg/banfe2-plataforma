import type { IdCita } from '../contenido/citas'
import type { IdRegla } from '../contenido/reglas'
import type { Decision, Dicho, Opcion, Paso, Trampa } from './tipos'

/** Lo que se ve al terminar un paso: la mesa, la hoja y el cronómetro. */
export interface Escena<M, H> {
  /** `null` cuando ya no queda nada que mirar en ella: solo la hoja. */
  mesa: M | null
  hoja: H
  /** `null` si no hay ningún reloj en marcha. */
  segundo: number | null
}

type PasoNuevo = Pick<Paso<unknown>, 'donde' | 'titulo' | 'razones'> &
  Partial<Pick<Paso<unknown>, 'dice' | 'hace' | 'anota' | 'clave' | 'empieza'>> & {
    decision?: Decision | readonly Decision[] | undefined
  }

/** Escribe un guion paso a paso. Lo que no cambia de la escena se arrastra del paso anterior. */
export function abrirGuion<M, H>(inicial: Escena<M, H>) {
  let escena = inicial
  const pasos: Paso<Escena<M, H>>[] = []
  return {
    pasos,
    /** Lo que se vería ahora. */
    escena: () => escena,
    /** Cambia lo que se verá desde el próximo paso. */
    poner(cambio: Partial<Escena<M, H>>) {
      escena = { ...escena, ...cambio }
    },
    paso({ decision = [], ...datos }: PasoNuevo) {
      const decisiones = [decision].flat()
      pasos.push({
        dice: null,
        hace: null,
        anota: null,
        clave: decisiones.length > 0,
        empieza: 'persona',
        ...datos,
        escena,
        decisiones,
      })
    },
  }
}

export type Guion<M, H> = ReturnType<typeof abrirGuion<M, H>>

export const CALLA: Dicho = { clase: 'silencio' }

export const literal = (cita: IdCita): Dicho => ({ clase: 'literal', cita })

/** Palabras que están en el protocolo y se leen en voz alta. */
export const leerDelProtocolo = (texto: string, seccion: string): Dicho => ({
  clase: 'impreso',
  texto,
  fuente: { obra: 'protocolo', seccion },
})

/** Palabras que el manual no da. */
export const conTusPalabras = (texto: string): Dicho => ({ clase: 'propio', texto })

export const NO_LO_INDICA = 'El manual no lo indica'

export const si = (texto: string, porque: string): Opcion => ({ texto, porque, correcta: true })

/** Una respuesta equivocada. `regla`, si rompe otra distinta de la que se pregunta. */
export const no = (texto: string, porque: string, regla?: IdRegla): Opcion => ({
  texto,
  porque,
  ...(regla && { regla }),
})

/**
 * Una pregunta con sus respuestas. Se reparten según su texto, siempre igual: si no, la buena
 * acabaría siempre en el mismo sitio. «El manual no lo indica» queda al final.
 */
export function preguntar(regla: IdRegla, pregunta: string, ...opciones: Opcion[]): Decision {
  const alFinal = opciones.filter(({ texto }) => texto === NO_LO_INDICA)
  const otras = opciones.filter(({ texto }) => texto !== NO_LO_INDICA)
  const letras = [...pregunta, ...otras.map(({ texto }) => texto).join('')]
  const giro = letras.reduce((suma, letra) => suma + letra.charCodeAt(0), 0) % otras.length
  return {
    tipo: 'opcion',
    regla,
    pregunta,
    opciones: [...otras.slice(giro), ...otras.slice(0, giro), ...alFinal],
  }
}

/** Una cifra que hay que calcular. Las trampas que coinciden con la respuesta se descartan. */
export function pedirCifra(
  regla: IdRegla,
  pregunta: string,
  correcto: number,
  porque: string,
  trampas: readonly Trampa[] = [],
): Decision {
  const utiles = trampas.filter(
    ({ valor }, i) =>
      valor !== correcto && trampas.findIndex((otra) => otra.valor === valor) === i,
  )
  return { tipo: 'numero', regla, pregunta, correcto, porque, trampas: utiles }
}
