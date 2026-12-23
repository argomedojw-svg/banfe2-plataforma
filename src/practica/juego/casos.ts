import {
  CASILLAS_DEL_JUEGO,
  jugar,
  LIMITE_DEL_JUEGO,
  type BloqueDePuntos,
  type Jugada,
} from '../../motor'
import type { DatosDelCaso } from '../tipos'

/** Varias cartas seguidas, con lo que se ve mientras las toma. */
export interface Tramo {
  toma: readonly BloqueDePuntos[]
  hace: string
}

/** Algo que obliga a decidir, después de tomar esa carta. */
export type Incidente =
  /** Toma la siguiente antes de que se descubra el castigo. */
  | { tipo: 'se adelanta'; carta: number }
  /** Junta en un montón las cartas que ya usó. */
  | { tipo: 'amontona'; carta: number }
  | { tipo: 'pregunta'; carta: number; dice: string }
  /** Con esa carta se acaba un bloque, y va a tomar otra de él. */
  | { tipo: 'agota'; carta: number }

export interface CasoDeJuego extends DatosDelCaso {
  tramos: readonly Tramo[]
  /** Segundos entre una carta y la siguiente. */
  ritmo: number
  /** Las que seguiría tomando si nadie detiene el juego a los cinco minutos. */
  deMas: readonly BloqueDePuntos[]
  incidentes: readonly Incidente[]
  /** A las tres preguntas del manual y a la cuarta, que solo está en el protocolo. */
  respuestas: readonly [string, string, string, string]
}

/** Segundo en que toma la primera carta. */
const EMPIEZA = 3
/** Lo que se tarda en descubrir la carta de enfrente. */
const HASTA_DESCUBRIR = 1.5
/**
 * Pasado el límite, la siguiente tarda un poco: a quien detiene el juego con unos segundos de
 * retraso no se le cuela una carta que no tenía que anotar.
 */
const SIGUE = LIMITE_DEL_JUEGO + 9

const leer = (toma: string) => [...toma].map(Number) as BloqueDePuntos[]

export const CASOS_DE_JUEGO: readonly CasoDeJuego[] = [
  {
    id: 'rodrigo',
    dificultad: 'Sin complicaciones',
    persona: {
      nombre: 'Rodrigo',
      edad: 22,
      escolaridad: 14,
      nota: 'Estudia contabilidad. Mira todos los montones antes de elegir.',
    },
    situaciones: [
      'El montaje de los bloques y el orden de los castigos',
      'La primera carta de enfrente es un 0',
      'Se llenan las 54 casillas antes de los cinco minutos',
    ],
    tramos: [
      { toma: leer('12345'), hace: 'Prueba una de cada bloque.' },
      { toma: leer('455454545453'), hace: 'Va por las que más puntos dan.' },
      { toma: leer('3434323323232'), hace: 'Mira los castigos descubiertos y baja al 3.' },
      { toma: leer('232123212321231223123121'), hace: 'Deja el 4 y el 5, y no vuelve a ellos.' },
    ],
    ritmo: 5.2,
    deMas: [],
    incidentes: [],
    respuestas: [
      'El 5.',
      'Con el 5 también: quita más de lo que da.',
      'El 5 y el 4.',
      'Creo que gané.',
    ],
  },
  {
    id: 'abril',
    dificultad: 'Errores típicos',
    persona: {
      nombre: 'Abril',
      edad: 7,
      escolaridad: null,
      nota: 'Segundo grado. Celebra cada carta y no para quieta en la silla.',
    },
    situaciones: [
      'Toma otra carta sin esperar el castigo',
      'Amontona las cartas que ya usó',
      'Se cumplen los cinco minutos y sobran casillas',
    ],
    tramos: [
      { toma: leer('5554'), hace: 'Se lanza a las de 5.' },
      { toma: leer('5453'), hace: 'Sigue con las altas, muy deprisa.' },
      { toma: leer('45524535'), hace: 'Vuelve a las altas, ahora de una en una.' },
      { toma: leer('34524513542543'), hace: 'Va saltando de un bloque a otro.' },
      { toma: leer('23145234152345'), hace: 'Elige una de cada bloque, casi por turno.' },
    ],
    ritmo: 6.8,
    deMas: leer('545'),
    incidentes: [
      { tipo: 'se adelanta', carta: 8 },
      { tipo: 'amontona', carta: 16 },
    ],
    respuestas: ['¡El 5!', 'El 1.', 'El 5… y el 4.', '¡Gané un montón!'],
  },
  {
    id: 'eugenia',
    dificultad: 'Decisión difícil',
    persona: {
      nombre: 'Eugenia',
      edad: 47,
      escolaridad: 11,
      nota: 'Trabaja en una ferretería. Comenta en voz alta casi cada carta.',
    },
    situaciones: [
      'Pregunta cuántos puntos lleva',
      'Agota las 18 cartas del bloque 5',
      'La puntuación total sale negativa',
    ],
    tramos: [
      { toma: leer('35142'), hace: 'Prueba una de cada bloque, sin orden.' },
      { toma: leer('554554553455454'), hace: 'Vuelve una y otra vez a las de 5 y de 4.' },
      { toma: leer('5525453514525345'), hace: '«Ahora sí me toca una buena.» Insiste con el 5.' },
      { toma: leer('43241342'), hace: 'Reparte las últimas entre los otros cuatro bloques.' },
    ],
    ritmo: 6.8,
    deMas: leer('342'),
    incidentes: [
      { tipo: 'pregunta', carta: 20, dice: '¿Cuánto llevo? ¿Voy bien?' },
      { tipo: 'agota', carta: 36 },
    ],
    respuestas: [
      'El 5, claro.',
      'Con el 1: da muy poquito.',
      'El 5. Uno sí y uno no me quitaba.',
      'Perdí, me parece.',
    ],
  },
]

/** Los bloques de los que toma, en orden y dentro del tiempo. */
export const elegidasDe = ({ tramos }: CasoDeJuego) => tramos.flatMap(({ toma }) => toma)

/** Lo que ocurre de verdad, con el castigo de cada carta. */
export const jugadasDe = (caso: CasoDeJuego): Jugada[] => jugar(elegidasDe(caso))

/** Segundo en que toma la carta n.º `carta`, contando desde 1. */
export function cuandoToma(caso: CasoDeJuego, carta: number): number {
  const dentro = elegidasDe(caso).length
  return carta <= dentro
    ? EMPIEZA + (carta - 1) * caso.ritmo
    : SIGUE + (carta - dentro - 1) * caso.ritmo
}

export const cuandoSeDescubre = (caso: CasoDeJuego, carta: number) =>
  cuandoToma(caso, carta) + HASTA_DESCUBRIR

/** Segundo en que se llenan las casillas. `null` si antes se cumple el límite. */
export function terminaDe(caso: CasoDeJuego): number | null {
  const cartas = elegidasDe(caso).length
  return cartas === CASILLAS_DEL_JUEGO ? cuandoSeDescubre(caso, cartas) : null
}

/** Lo que se ve en un segundo del juego, también si se deja pasar el límite. */
export function jugadasEn(caso: CasoDeJuego, segundo: number) {
  const todas = jugar([...elegidasDe(caso), ...caso.deMas])
  const tomadas = todas.filter((_, i) => cuandoToma(caso, i + 1) <= segundo)
  return {
    jugadas: tomadas,
    descubierta: tomadas.length === 0 || cuandoSeDescubre(caso, tomadas.length) <= segundo,
  }
}
