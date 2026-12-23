import type { Figura } from '../../motor'
import { leerSenalamientos } from '../figuras'
import type { HojaConTotales } from '../reto'
import type { DatosDelCaso } from '../tipos'

/** El manual manda suspender a los cinco minutos, con cualquier edad. */
export const LIMITE = 300

export interface CasoDeSenalamiento extends DatosDelCaso {
  senalamientos: readonly { figura: Figura; segundo: number }[]
  /** Segundo en que avisa de que terminó. `null` si sigue al cumplirse el límite. */
  termina: number | null
  /** Lo que responde cuando se le pide que repita la instrucción, y si con eso basta. */
  repite: { dice: string; basta: boolean }
  /** Desde qué señalamiento nombra las figuras en voz alta. */
  nombra: number | null
}

export interface HojaDeSenalamiento extends HojaConTotales {
  /** Las figuras en el orden en que se numeraron. */
  senaladas: readonly Figura[]
}

export const HOJA_DE_SENALAMIENTO: HojaDeSenalamiento = { senaladas: [], totales: {} }

export const figurasDe = ({ senalamientos }: CasoDeSenalamiento): Figura[] =>
  senalamientos.map(({ figura }) => figura)

export const CASOS_DE_SENALAMIENTO: readonly CasoDeSenalamiento[] = [
  {
    id: 'lucia',
    dificultad: 'Sin complicaciones',
    persona: {
      nombre: 'Lucía',
      edad: 27,
      escolaridad: 16,
      nota: 'Avanza a buen ritmo y avisa al terminar.',
    },
    situaciones: [
      'Repite bien la instrucción',
      'Señala figuras juntas después del señalamiento 12',
      'No repite ni omite ninguna',
    ],
    senalamientos: leerSenalamientos(
      '4 avión, 7 pluma, 10 plátano, 13 guitarra, 17 cinturón, 20 hacha, 23 ardilla, 26 manzana, 30 cepillo, 33 caballo, 36 casa, 40 chamarra, 43 hormiga, 46 estufa, 50 pantalón, 53 coche, 57 gato, 60 foco, 64 bicicleta, 67 mano, 70 pez, 75 calceta, 80 martillo, 86 jarra, 91 mesa',
    ),
    termina: 94,
    repite: {
      dice: 'Señalar todas, una por una, sin repetir y sin que la siguiente esté pegada a la anterior',
      basta: true,
    },
    nombra: null,
  },
  {
    id: 'tomas',
    dificultad: 'Errores típicos',
    persona: {
      nombre: 'Tomás',
      edad: 8,
      escolaridad: null,
      nota: 'Tercer grado. Empieza antes de haber entendido todo.',
    },
    situaciones: [
      'Repite la instrucción a medias',
      'Señala figuras juntas antes y después del señalamiento 12',
      'Repite dos figuras y deja seis sin señalar',
    ],
    senalamientos: leerSenalamientos(
      '5 jarra, 11 cepillo, 16 mesa, 20 pantalón, 27 calceta, 33 bicicleta, 40 ardilla, 46 manzana, 50 cinturón, 58 chamarra, 65 avión, 72 coche, 80 cepillo, 88 guitarra, 93 casa, 101 pez, 109 gato, 113 martillo, 121 plátano, 131 ardilla, 139 estufa',
    ),
    termina: 143,
    repite: { dice: 'Tengo que tocar todos los dibujos', basta: false },
    nombra: null,
  },
  {
    id: 'octavio',
    dificultad: 'Decisión difícil',
    persona: {
      nombre: 'Octavio',
      edad: 70,
      escolaridad: 12,
      nota: 'Va despacio y se ayuda nombrando lo que ve.',
    },
    situaciones: [
      'Nombra las figuras en voz alta',
      'El señalamiento 12 está junto al anterior',
      'Llega a los cinco minutos sin terminar',
    ],
    senalamientos: leerSenalamientos(
      '9 chamarra, 22 ardilla, 36 hormiga, 49 foco, 64 jarra, 80 calceta, 95 martillo, 111 mano, 127 casa, 144 mesa, 160 pez, 173 estufa, 190 avión, 207 pantalón, 221 gato, 238 guitarra, 256 jarra, 274 caballo, 292 mano',
    ),
    termina: null,
    repite: {
      dice: 'Las señalo todas, salteadas, y no repito',
      basta: true,
    },
    nombra: 3,
  },
]
