import type { IdCita } from '../contenido/citas'
import type { IdRegla } from '../contenido/reglas'
import type { IdSilencio } from '../contenido/tipos'
import type { ClaseDeError } from '../motor'

export type Nivel = 'demostracion' | 'guiada' | 'reto'

export const NIVELES: readonly Nivel[] = ['demostracion', 'guiada', 'reto']

/** Lo que se puede practicar: un caso en un nivel, la mesa o las reglas que fallaron. */
export type Modo = Nivel | 'mesa' | 'repaso'

export type Dificultad = 'Sin complicaciones' | 'Errores típicos' | 'Decisión difícil'

/** Persona ficticia. */
export interface Persona {
  nombre: string
  edad: number
  escolaridad: number | null
  /** Una pincelada, para que no sea solo una edad. */
  nota: string
}

export interface DatosDelCaso {
  id: string
  dificultad: Dificultad
  persona: Persona
  /** Qué situaciones trae. */
  situaciones: readonly string[]
}

/** Lo que dice el evaluador en un paso. */
export type Dicho =
  | { clase: 'literal'; cita: IdCita }
  /** Palabras que el manual no da: la aplicación lo avisa. */
  | { clase: 'propio'; texto: string }
  | { clase: 'silencio' }

/** El porqué de un paso: una regla del manual, un hueco del manual o una nota didáctica. */
export type Razon =
  | { texto: string; regla: IdRegla }
  | { texto: string; silencio: IdSilencio }
  | { texto: string; nota: true }

export interface Opcion {
  texto: string
  correcta?: true
  /** Por qué sí o por qué no. */
  porque: string
  /** La regla que rompe esta respuesta, si no es la de la pregunta. */
  regla?: IdRegla
  /** Si hay dos respuestas buenas, la que se elige cambia el conteo que sigue. */
  elige?: Elegidas
}

/** Clase elegida, por número de carta, en los ensayos que cumplen dos. */
export type Elegidas = Readonly<Record<number, ClaseDeError>>

/** Lo que hay que resolver en la práctica guiada antes de ver el paso completo. */
export type Decision =
  | { tipo: 'opcion'; regla: IdRegla; pregunta: string; opciones: readonly Opcion[] }
  | {
      tipo: 'numero'
      regla: IdRegla
      pregunta: string
      correcto: number
      porque: string
      /** Respuestas equivocadas que se pueden explicar. */
      trampas: readonly { valor: number; porque: string }[]
    }
  /** Marcar la fila de una carta y responder a la persona. */
  | { tipo: 'marcas'; ensayo: number }

/** Un momento de la aplicación, con sus cuatro carriles. */
export interface Paso<Escena> {
  /** «Laberinto 3», «Carta 12». */
  donde: string
  titulo: string
  dice: Dicho | null
  hace: string | null
  anota: string | null
  razones: readonly Razon[]
  /** Momento que merece detenerse. */
  clave: boolean
  /**
   * Quién actúa primero. Si es la persona, en la práctica guiada se ve lo que hace antes de
   * decidir; si es el evaluador, verlo antes daría la respuesta.
   */
  empieza: 'persona' | 'evaluador'
  /** Cómo quedan la mesa y la hoja al terminar el paso. */
  escena: Escena
  /** Se resuelven en orden. Vacío: el paso solo se mira. */
  decisiones: readonly Decision[]
}

/** Algo que se anotó o se hizo distinto de lo que pedía el manual. */
export interface Diferencia {
  regla: IdRegla
  /** Otras reglas que fallaron en el mismo sitio: es una sola diferencia, pero todas cuentan. */
  tambien?: readonly IdRegla[]
  donde: string
  tuyo: string
  correcto: string
  porque: string
}

export interface Comparacion {
  diferencias: readonly Diferencia[]
  /** Reglas que se pusieron a prueba y salieron bien, con cuántas veces. */
  aciertos: Partial<Record<IdRegla, number>>
}

/** Va juntando lo que sale bien y lo que no, regla por regla. */
export class Cotejo {
  readonly diferencias: Diferencia[] = []
  readonly aciertos: Partial<Record<IdRegla, number>> = {}

  bien(regla: IdRegla) {
    this.aciertos[regla] = (this.aciertos[regla] ?? 0) + 1
  }

  mal(diferencia: Diferencia) {
    this.diferencias.push(diferencia)
  }

  /** Compara dos valores que se escriben igual cuando son iguales. */
  comparar(diferencia: Diferencia) {
    if (diferencia.tuyo === diferencia.correcto) this.bien(diferencia.regla)
    else this.mal(diferencia)
  }
}
