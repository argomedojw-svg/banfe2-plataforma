import type { PalabraDeFluidez } from '../../motor'
import type { DatosDelCaso } from '../tipos'

export interface PalabraOida extends PalabraDeFluidez {
  segundo: number
}

/** Por qué merece detenerse un grupo de palabras. */
export type Interes =
  | 'registro'
  | 'parecidos'
  | 'contexto'
  | 'conjugado'
  | 'intrusión'
  | 'perseveración'
  | 'ejemplo'
  | 'conjugado sin regla'
  | 'tercera vez'

/** Palabras que dice seguidas, y que el guion cuenta en un solo paso. */
export interface Tirada {
  palabras: readonly PalabraOida[]
  interes: Interes | null
}

export interface CasoDeFluidez extends DatosDelCaso {
  tiradas: readonly Tirada[]
  /** Desde cuándo calla. `null` si sigue hablando al cumplirse el minuto. */
  calla: number | null
  /** Lo que diría si nadie la detiene. */
  deMas: readonly PalabraOida[]
}

/**
 * «8 hacer la tarea=hacer, 18 pelota=»: en qué segundo dice cada cosa y qué verbo hay en ella. Sin
 * «=» es un infinitivo; con «=» y nada detrás, no es un verbo.
 */
function leerPalabras(texto: string): PalabraOida[] {
  return texto.split(',').map((trozo) => {
    const [, segundo, dicha, verbo] = /^(\d+) ([^=]+)(?:=(.*))?$/.exec(trozo.trim()) ?? []
    if (!dicha) throw new Error(`No se entiende «${trozo}»`)
    return { segundo: Number(segundo), dicha, verbo: verbo === undefined ? dicha : verbo || null }
  })
}

const decir = (texto: string, interes: Interes | null = null): Tirada => ({
  palabras: leerPalabras(texto),
  interes,
})

export const palabrasDe = ({ tiradas }: CasoDeFluidez): PalabraOida[] =>
  tiradas.flatMap(({ palabras }) => palabras)

export const CASOS_DE_FLUIDEZ: readonly CasoDeFluidez[] = [
  {
    id: 'daniela',
    dificultad: 'Sin complicaciones',
    persona: {
      nombre: 'Daniela',
      edad: 21,
      escolaridad: 14,
      nota: 'Encadena verbos por escenas: la fiesta, la casa, el viaje.',
    },
    situaciones: [
      'Dice dos verbos parecidos',
      'Sigue hablando al cumplirse el minuto',
      'No repite ninguno',
    ],
    tiradas: [
      decir('2 bailar, 4 cantar, 5 comer, 7 dormir', 'registro'),
      decir('10 leer, 12 escribir, 15 caminar, 18 nadar, 20 saltar'),
      decir('24 cocinar, 26 lavar, 28 barrer'),
      decir('33 pintar, 35 dibujar', 'parecidos'),
      decir('41 viajar, 45 manejar, 50 soñar, 53 pensar, 57 hablar'),
    ],
    calla: null,
    deMas: leerPalabras('62 escuchar, 64 mirar, 69 trabajar, 74 estudiar, 80 aprender'),
  },
  {
    id: 'simon',
    dificultad: 'Errores típicos',
    persona: {
      nombre: 'Simón',
      edad: 7,
      escolaridad: null,
      nota: 'Segundo grado. Cuenta lo que hace en el día.',
    },
    situaciones: [
      'Dice «hacer la tarea» y «me baño»',
      'Dice un sustantivo',
      'Repite un verbo',
    ],
    tiradas: [
      decir('3 saltar'),
      decir('8 hacer la tarea=hacer', 'contexto'),
      decir('13 comiendo=comer', 'conjugado'),
      decir('18 pelota=', 'intrusión'),
      decir('22 dormir, 28 me baño=bañar, 33 andar en bicicleta=andar'),
      decir('39 saltar', 'perseveración'),
      decir('44 cantar, 50 dibujar un carro=dibujar'),
      decir('56 escuela='),
    ],
    calla: null,
    deMas: leerPalabras('63 estudiar, 69 correr, 75 mi mamá='),
  },
  {
    id: 'marta',
    dificultad: 'Decisión difícil',
    persona: {
      nombre: 'Marta',
      edad: 62,
      escolaridad: 11,
      nota: 'Empieza rápido y se va quedando sin ideas.',
    },
    situaciones: [
      'Empieza con el ejemplo que le diste',
      'Dice «cantando» a los 62 años',
      'Repite el mismo verbo tres veces y se calla',
    ],
    tiradas: [
      decir('4 jugar', 'ejemplo'),
      decir('7 cocinar, 10 lavar, 13 planchar, 17 tejer, 20 coser'),
      decir('24 cantando=cantar', 'conjugado sin regla'),
      decir('28 barrer, 32 cocinar', 'perseveración'),
      decir('36 rezar, 40 caminar, 43 cocinar', 'tercera vez'),
      decir('45 viajar, 48 leer'),
    ],
    calla: 48,
    deMas: [],
  },
]
