import {
  calificarHanoi,
  EDAD_DE_CUATRO_DISCOS,
  limiteDeTiempo,
  moverDiscos,
  torreInicial,
  type DiscosDeHanoi,
  type Lugar,
  type MovimientoDeHanoi,
  type MovimientoHecho,
  type Torres,
} from '../../motor'
import type { DatosDelCaso } from '../tipos'

/** Varios movimientos seguidos que sirven a una misma submeta. */
export interface TramoDeHanoi {
  titulo: string
  movimientos: readonly MovimientoDeHanoi[]
  /** Segundo en que deja el primer disco, y cada cuánto los siguientes. */
  desde: number
  cada: number
  hace: string
  /** Algo que da que pensar sin romper ninguna regla. */
  duda?: 'va mal' | 'regresa'
}

export interface TareaDeHanoi {
  discos: DiscosDeHanoi
  tramos: readonly TramoDeHanoi[]
}

export interface CasoDeHanoi extends DatosDelCaso {
  tareas: readonly TareaDeHanoi[]
}

/** «AC AB»: de A a C y de A a B. «2AC» lleva dos discos; la «m» es la mano. */
function leer(texto: string): MovimientoDeHanoi[] {
  return texto.split(' ').map((uno) => {
    const [, discos, de, a] = /^(\d?)([ABCm])([ABCm])$/.exec(uno)!
    const lugar = (letra: string) => (letra === 'm' ? 'mano' : letra) as Lugar
    return { de: lugar(de!), a: lugar(a!), discos: Number(discos || 1) }
  })
}

const tramo = (
  titulo: string,
  movimientos: string,
  desde: number,
  cada: number,
  hace: string,
  duda?: TramoDeHanoi['duda'],
): TramoDeHanoi => ({
  titulo,
  movimientos: leer(movimientos),
  desde,
  cada,
  hace,
  ...(duda && { duda }),
})

export const CASOS_DE_HANOI: readonly CasoDeHanoi[] = [
  {
    id: 'martin',
    dificultad: 'Sin complicaciones',
    persona: {
      nombre: 'Martín',
      edad: 20,
      escolaridad: 13,
      nota: 'Repara computadoras. Mira la torre un rato antes de tocarla.',
    },
    situaciones: [
      'Resuelve la torre de tres en el mínimo de movimientos',
      'Con cuatro discos empieza por el poste que no conviene',
      'El mínimo impreso, 14, no es posible',
    ],
    tareas: [
      {
        discos: 3,
        tramos: [
          tramo('Libera el disco grande', 'AC AB CB', 5, 3, 'Lleva los dos pequeños al poste del medio.'),
          tramo('Pasa el grande', 'AC', 14, 0, 'Pone el grande en el último poste.'),
          tramo('Le pone los otros encima', 'BA BC AC', 18, 3, 'Sube los dos pequeños sobre el grande.'),
        ],
      },
      {
        discos: 4,
        tramos: [
          tramo(
            'Lleva tres al último poste',
            'AC AB CB AC BA BC AC',
            8,
            3.5,
            'Repite lo de antes con los tres pequeños, y ocupa la meta.',
          ),
          tramo(
            'El grande no cabe en la meta',
            'AB',
            36,
            0,
            '«Uy, lo hice al revés.» Lo deja en el medio.',
            'va mal',
          ),
          tramo(
            'Deshace lo que hizo',
            'CA CB AB CA BC BA CA',
            42,
            3.5,
            'Regresa los tres pequeños al primer poste.',
          ),
          tramo('Ahora sí, el grande', 'BC', 68, 0, 'Pasa el grande al último poste.'),
          tramo(
            'Le pone los otros encima',
            'AC AB CB AC BA BC AC',
            73,
            4,
            'Sube los tres pequeños sobre el grande, sin dudar.',
          ),
        ],
      },
    ],
  },
  {
    id: 'zoe',
    dificultad: 'Errores típicos',
    persona: {
      nombre: 'Zoe',
      edad: 7,
      escolaridad: null,
      nota: 'Segundo grado. Agarra los discos con las dos manos.',
    },
    situaciones: [
      'Mueve dos discos a la vez: error tipo 1',
      'Pone un disco grande sobre uno pequeño: error tipo 2',
      'Con 7 años solo le corresponde la torre de tres, y tiene cinco minutos',
    ],
    tareas: [
      {
        discos: 3,
        tramos: [
          tramo('Toma dos discos juntos', '2AC', 14, 0, 'Lleva los dos pequeños de una vez al último poste.'),
          tramo('Sigue de uno en uno', 'CB CA BC AB', 30, 11, 'Los separa y va probando.'),
          tramo(
            'Pone el grande sobre el pequeño',
            'AC',
            76,
            0,
            'Deja el grande encima del más pequeño: «¡Ya!».',
          ),
          tramo('Quita el grande', 'CA CB', 88, 10, 'Lo devuelve al primer poste y libera la meta.'),
          tramo('Llega a la meta', 'AC BA BC AC', 109, 10, 'Pone el grande y le sube los otros dos.'),
        ],
      },
    ],
  },
  {
    id: 'raul',
    dificultad: 'Decisión difícil',
    persona: {
      nombre: 'Raúl',
      edad: 60,
      escolaridad: 12,
      nota: 'Maneja un taller de costura. Trabaja despacio y pide que no lo apuren.',
    },
    situaciones: [
      'Pasa un disco con otro en la mano: el manual no dice de qué tipo es el error',
      'Se cumplen los cuatro minutos y le faltan dos movimientos',
      'La torre queda sin terminar, y sus movimientos dan un código alto',
    ],
    tareas: [
      {
        discos: 3,
        tramos: [
          tramo('Libera el disco grande', 'AC AB CB', 10, 8, 'Lleva los dos pequeños al poste del medio.'),
          tramo('Pasa el grande', 'AC', 34, 0, 'Pone el grande en el último poste.'),
          tramo(
            'Prueba y se arrepiente',
            'BA AB',
            42,
            8,
            'Lleva el más pequeño al primer poste y lo regresa al del medio.',
            'regresa',
          ),
          tramo(
            'Pasa uno con otro en la mano',
            'Bm BC mC',
            58,
            7,
            'Levanta el pequeño y, sin soltarlo, pasa el mediano. Después lo pone encima.',
          ),
        ],
      },
      {
        discos: 4,
        tramos: [
          tramo(
            'Lleva tres al último poste',
            'AC AB CB AC BA BC AC',
            16,
            10,
            'Repite lo de antes con los tres pequeños, y ocupa la meta.',
          ),
          tramo(
            'El grande no cabe en la meta',
            'AB',
            92,
            0,
            'Se queda mirando. Lo deja en el medio.',
            'va mal',
          ),
          tramo(
            'Deshace lo que hizo',
            'CA CB AB CA BC BA CA',
            104,
            10,
            'Regresa los tres pequeños al primer poste.',
          ),
          tramo('Ahora sí, el grande', 'BC', 178, 0, 'Pasa el grande al último poste.'),
          tramo('Sube los otros', 'AC AB CB AC BA', 192, 11, 'Pone el tercero en la meta y aparta el más pequeño.'),
          // Lejos del límite: detenerlo con unos segundos de retraso no añade ningún movimiento.
          tramo('Le faltaban dos', 'BC AC', 250, 6, 'Sube los dos que quedaban.'),
        ],
      },
    ],
  },
]

/** Las tareas se nombran por sus discos, como en el protocolo. */
export const nombreDeTarea = (discos: DiscosDeHanoi) => `Torre de ${discos} discos`

/** Con 6 y 7 años son cinco minutos. Desde los 8, cuatro, y aquí en cada tarea. */
export function limiteDe(
  { persona }: Pick<CasoDeHanoi, 'persona'>,
  discos: DiscosDeHanoi,
): number {
  return limiteDeTiempo(discos === 3 ? 'hanoi3_tiempo' : 'hanoi4_tiempo', persona.edad)!
}

export const leCorrespondenCuatro = ({ persona }: Pick<CasoDeHanoi, 'persona'>) =>
  persona.edad >= EDAD_DE_CUATRO_DISCOS

export interface MovimientoConHora extends MovimientoHecho {
  segundo: number
}

/** Cada movimiento con su hora y cómo queda la torre, también los que ya no llegarían a tiempo. */
export function seguir({ discos, tramos }: TareaDeHanoi): MovimientoConHora[] {
  let quedan = torreInicial(discos)
  return tramos.flatMap(({ movimientos, desde, cada }) =>
    movimientos.map((movimiento, i) => {
      const hecho = moverDiscos(quedan, movimiento)
      quedan = hecho.quedan
      return { ...hecho, segundo: desde + i * cada }
    }),
  )
}

/** Segundo en que pondría el último disco si nadie lo detuviera. */
export const terminaLa = (tarea: TareaDeHanoi) => seguir(tarea).at(-1)!.segundo

/** Los tramos que alcanza a hacer. */
export const tramosDentro = (caso: CasoDeHanoi, { discos, tramos }: TareaDeHanoi) =>
  tramos.filter(({ desde }) => desde <= limiteDe(caso, discos))

/** Lo que hay que anotar en una tarea, según el motor. */
export function clavesDe(caso: CasoDeHanoi, tarea: TareaDeHanoi) {
  const { discos } = tarea
  return calificarHanoi(
    discos,
    tramosDentro(caso, tarea).flatMap(({ movimientos }) => movimientos),
  )
}

export function torresEn(tarea: TareaDeHanoi, segundo: number): Torres {
  return (
    seguir(tarea).findLast((uno) => uno.segundo <= segundo)?.quedan ?? torreInicial(tarea.discos)
  )
}
