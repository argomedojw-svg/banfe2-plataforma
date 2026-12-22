import {
  NUMEROS_DE_LABERINTO,
  type IdCallejon,
  type NumeroDeLaberinto,
  type Punto,
} from '../../contenido/laminas/laberintos'
import { limiteDeTiempo, pasaDeLaMitad, type FilaDeLaberinto } from '../../motor'
import type { DatosDelCaso } from '../tipos'
import { largo, parteRecorrida } from './geometria'
import { trazoDe, type Trazador } from './trazos'

export type ClaseDeMomento =
  | 'atraviesa'
  | 'toca'
  | 'callejon'
  | 'levanta'
  | 'borra'
  /** El reloj llega a un minuto que invita a equivocarse. */
  | 'cuatro-minutos'

export interface Momento {
  clase: ClaseDeMomento
  /** Cuánto mide la línea dibujada hasta ahí. */
  avance: number
  segundo: number
  /** Segundos que el lápiz se queda quieto. */
  parada?: number
  /** Solo si `clase` es `callejon`. */
  callejon?: IdCallejon
  hace: string
}

export interface Recorrido {
  laberinto: NumeroDeLaberinto
  puntos: readonly Punto[]
  largo: number
  momentos: readonly Momento[]
  /** `null`: no llegó a la «S» antes del límite. */
  segundos: number | null
}

export interface CasoDeLaberintos extends DatosDelCaso {
  id: Trazador
  recorridos: readonly Recorrido[]
}

interface Guion {
  momentos?: readonly Momento[]
  segundos: number | null
}

function recorrer(id: Trazador, guiones: Record<NumeroDeLaberinto, Guion>): Recorrido[] {
  return NUMEROS_DE_LABERINTO.map((laberinto) => {
    const puntos = trazoDe(id, laberinto)
    const { momentos = [], segundos } = guiones[laberinto]
    return { laberinto, puntos, largo: largo(puntos), momentos, segundos }
  })
}

/** Ejemplos simulados. Las incidencias se miden sobre el trazo: hay una prueba por caso. */
export const CASOS_DE_LABERINTOS: readonly CasoDeLaberintos[] = [
  {
    id: 'camila',
    dificultad: 'Sin complicaciones',
    persona: { nombre: 'Camila', edad: 22, escolaridad: 15, nota: 'Estudia en la universidad.' },
    situaciones: ['Los cinco laberintos resueltos', 'Levanta el lápiz un instante'],
    recorridos: recorrer('camila', {
      1: { segundos: 14 },
      2: { segundos: 17 },
      3: {
        segundos: 26,
        momentos: [
          {
            clase: 'levanta',
            avance: 1400,
            segundo: 12,
            parada: 2,
            hace: 'Levanta el lápiz un instante, mira lo que falta y sigue desde el mismo punto.',
          },
        ],
      },
      4: { segundos: 41 },
      5: { segundos: 33 },
    }),
  },
  {
    id: 'mateo',
    dificultad: 'Errores típicos',
    persona: { nombre: 'Mateo', edad: 7, escolaridad: null, nota: 'Va en 2.º de primaria.' },
    situaciones: [
      'Atraviesa paredes y roza una',
      'Un camino sin salida que cuenta y otro que no',
      'Un laberinto de más de cuatro minutos',
      'Quiere borrar',
    ],
    recorridos: recorrer('mateo', {
      1: {
        segundos: 38,
        momentos: [
          {
            clase: 'atraviesa',
            avance: 899,
            segundo: 17,
            hace: 'Quiere acortar y la línea cruza una pared.',
          },
        ],
      },
      2: {
        segundos: 47,
        momentos: [
          {
            clase: 'callejon',
            callejon: '2a',
            avance: 1026,
            segundo: 14,
            parada: 1,
            hace: 'Baja por un pasillo cerrado, se da cuenta pronto y regresa.',
          },
          {
            clase: 'toca',
            avance: 1654,
            segundo: 27,
            hace: 'Sube muy pegado y el trazo roza la pared, sin pasar al otro lado.',
          },
        ],
      },
      3: {
        segundos: 72,
        momentos: [
          {
            clase: 'callejon',
            callejon: '3a',
            avance: 892,
            segundo: 27,
            parada: 3,
            hace: 'Baja por un pasillo cerrado. Se detiene antes de llegar a la pared y regresa.',
          },
        ],
      },
      4: {
        segundos: 271,
        momentos: [
          {
            clase: 'atraviesa',
            avance: 754,
            segundo: 52,
            parada: 9,
            hace: 'Pasa el lápiz por encima de una pared para llegar al otro pasillo.',
          },
          {
            clase: 'cuatro-minutos',
            avance: 2790,
            segundo: 240,
            hace: 'Sigue buscando la salida. El cronómetro marca 4:00.',
          },
          {
            clase: 'atraviesa',
            avance: 3068,
            segundo: 262,
            hace: 'Ya ve la «S» y corta la última esquina: la línea cruza la pared.',
          },
        ],
      },
      5: {
        segundos: 96,
        momentos: [
          {
            clase: 'callejon',
            callejon: '5a',
            avance: 3308,
            segundo: 48,
            parada: 2,
            hace: 'Sigue recto por un pasillo cerrado y casi llega al fondo.',
          },
          {
            clase: 'atraviesa',
            avance: 3547,
            segundo: 55,
            hace: 'En lugar de regresar hasta la entrada, cruza la pared.',
          },
          {
            clase: 'borra',
            avance: 3640,
            segundo: 57,
            parada: 6,
            hace: 'Se detiene y pregunta: «¿Puedo borrar esa raya?».',
          },
        ],
      },
    }),
  },
  {
    id: 'elvira',
    dificultad: 'Decisión difícil',
    persona: { nombre: 'Elvira', edad: 68, escolaridad: 11, nota: 'Trabajó en una biblioteca.' },
    situaciones: [
      'Se detiene cerca de la mitad de un camino sin salida',
      'No completa un laberinto en el tiempo límite',
      'Un promedio que termina en 0.5',
    ],
    recorridos: recorrer('elvira', {
      1: { segundos: 29 },
      2: {
        segundos: 41,
        momentos: [
          {
            clase: 'callejon',
            callejon: '2b',
            avance: 1128,
            segundo: 15,
            parada: 3,
            hace: 'Baja por un pasillo cerrado, duda cerca de la mitad y regresa.',
          },
        ],
      },
      3: {
        segundos: 68,
        momentos: [
          {
            clase: 'atraviesa',
            avance: 301,
            segundo: 12,
            hace: 'Al doblar abajo, la línea cruza la pared.',
          },
        ],
      },
      4: {
        segundos: null,
        momentos: [
          {
            clase: 'callejon',
            callejon: '4a',
            avance: 434,
            segundo: 48,
            parada: 12,
            hace: 'Sube casi hasta el fondo de un pasillo cerrado y regresa.',
          },
          {
            clase: 'atraviesa',
            avance: 739,
            segundo: 96,
            hace: 'Cruza una pared para pasar al pasillo de al lado.',
          },
          {
            clase: 'callejon',
            callejon: '4b',
            avance: 1710,
            segundo: 214,
            hace: 'Entra en otro pasillo cerrado y pasa de la mitad.',
          },
        ],
      },
      5: {
        segundos: 108,
        momentos: [
          {
            clase: 'callejon',
            callejon: '5b',
            avance: 852,
            segundo: 21,
            parada: 4,
            hace: 'Se mete en un pasillo cerrado y casi llega al fondo antes de regresar.',
          },
        ],
      },
    }),
  },
]

export function limiteDe({ persona }: Pick<DatosDelCaso, 'persona'>): number {
  return limiteDeTiempo('laberintos_tiempo', persona.edad) ?? 240
}

/** ¿Cuenta como error ese camino sin salida? */
export function cuentaElCallejon({ puntos }: Recorrido, id: IdCallejon): boolean {
  return pasaDeLaMitad(parteRecorrida(puntos, id), 1)
}

/** Lo que debe quedar anotado de un laberinto, hasta cierto segundo. */
export function filaDe(recorrido: Recorrido, hasta = Infinity): FilaDeLaberinto {
  const vistos = recorrido.momentos.filter(({ segundo }) => segundo <= hasta)
  const contar = (clase: ClaseDeMomento) => vistos.filter((uno) => uno.clase === clase).length
  return {
    toca: contar('toca'),
    atraviesa: contar('atraviesa'),
    sinSalida: vistos.filter(({ callejon }) => callejon && cuentaElCallejon(recorrido, callejon))
      .length,
    segundos: recorrido.segundos,
  }
}

/** Cuánto lleva dibujado en un segundo dado. */
export function avanceEn(recorrido: Recorrido, segundo: number, limite: number): number {
  const hitos = [
    { segundo: 0, avance: 0 },
    ...recorrido.momentos.flatMap(({ segundo: s, avance, parada = 0 }) => [
      { segundo: s, avance },
      { segundo: s + parada, avance },
    ]),
    { segundo: recorrido.segundos ?? limite, avance: recorrido.largo },
  ]
  const siguiente = hitos.findIndex((hito) => hito.segundo >= segundo)
  if (siguiente < 0) return recorrido.largo
  const [antes, despues] = [hitos[Math.max(0, siguiente - 1)]!, hitos[siguiente]!]
  const tarda = despues.segundo - antes.segundo
  return tarda === 0
    ? despues.avance
    : antes.avance + ((despues.avance - antes.avance) * (segundo - antes.segundo)) / tarda
}
