import { calificarMetamemoria, calificarRecuerdo, type TipoDePalabra } from '../../motor'
import { claveDe } from '../ensayos'
import type { DatosDelCaso } from '../tipos'

export interface EnsayoDeMemoria {
  prediccion: number
  /** Lo que contesta antes de dar un solo número. */
  duda?: string
  /** En el orden en que las dijo. */
  dichas: readonly string[]
  /** Lo que comenta al terminar. */
  comenta?: string
}

export interface CasoDeMetamemoria extends DatosDelCaso {
  ensayos: readonly EnsayoDeMemoria[]
}

const ensayo = (
  prediccion: number,
  dichas: string,
  otros: Pick<EnsayoDeMemoria, 'duda' | 'comenta'> = {},
): EnsayoDeMemoria => ({ prediccion, dichas: dichas.split(' '), ...otros })

export const CASOS_DE_METAMEMORIA: readonly CasoDeMetamemoria[] = [
  {
    id: 'clara',
    dificultad: 'Sin complicaciones',
    persona: {
      nombre: 'Clara',
      edad: 28,
      escolaridad: 16,
      nota: 'Es enfermera. Cierra los ojos mientras escucha la lista.',
    },
    situaciones: [
      'Predice de menos en el primer ensayo y ajusta en el segundo',
      'Empieza por la última palabra de la lista',
      'Predice de más en el cuarto ensayo',
    ],
    ensayos: [
      ensayo(5, 'Carta Arco Pera Tubo Mano Vaca'),
      ensayo(7, 'Pera Tubo Vaca Bote Arco Carta Goma'),
      ensayo(8, 'Pera Tubo Vaca Bote Goma Mano Arco Carta'),
      ensayo(9, 'Lija Pera Tubo Vaca Bote Goma Arco Carta'),
      ensayo(9, 'Pera Tubo Vaca Bote Goma Lija Mano Arco Carta'),
    ],
  },
  {
    id: 'nicolas',
    dificultad: 'Errores típicos',
    persona: {
      nombre: 'Nicolás',
      edad: 9,
      escolaridad: null,
      nota: 'Cuarto grado. Contesta antes de que termine la pregunta.',
    },
    situaciones: [
      'Predice las nueve y recuerda cuatro',
      'Una palabra ajena que vuelve en el ensayo siguiente ya es perseveración',
      'Dice dos veces la misma palabra en un ensayo',
    ],
    ensayos: [
      ensayo(9, 'Carta Arco Perro Pera Vaca'),
      ensayo(8, 'Pera Tubo Vaca Perro Arco Carta'),
      ensayo(5, 'Pera Tubo Vaca Bote Arco Vaca Carta Mano'),
      ensayo(7, 'Pera Tubo Vaca Goma Arco Carta'),
      ensayo(7, 'Pera Tubo Vaca Bote Goma Mano Arco Carta'),
    ],
  },
  {
    id: 'amparo',
    dificultad: 'Decisión difícil',
    persona: {
      nombre: 'Amparo',
      edad: 70,
      escolaridad: 11,
      nota: 'Fue secretaria. Dice que ya no se fía de su memoria.',
    },
    situaciones: [
      'No da un número: «las que pueda»',
      'Da dos números a la vez: «cinco o seis»',
      'Recuerda las nueve en el cuarto ensayo, y se continúa',
    ],
    ensayos: [
      ensayo(4, 'Pera Tubo Carta Arco Mano', { duda: 'Las que pueda' }),
      ensayo(6, 'Carta Arco Mano Pera Tubo Vaca Bote', { duda: 'Cinco o seis' }),
      ensayo(6, 'Pera Tubo Vaca Bote Goma Mano Arco Carta'),
      ensayo(8, 'Pera Tubo Vaca Bote Goma Lija Mano Arco Carta', {
        comenta: '¡Las nueve! ¿Ya terminamos?',
      }),
      ensayo(9, 'Pera Tubo Vaca Bote Goma Lija Arco Carta'),
    ],
  },
]

/** Todos los ensayos van en una sola tabla: la lista es siempre la misma. */
export const claveDeEnsayo = (indice: number) => claveDe(1, indice + 1)

export interface EnsayoCalificado extends EnsayoDeMemoria {
  numero: number
  clave: string
  tipos: readonly TipoDePalabra[]
  recordadas: number
  /** Predicción menos recordadas, con su signo. */
  diferencia: number
}

/** Los cinco ensayos, calificados por el motor. */
export function leerEnsayos({ ensayos }: CasoDeMetamemoria): EnsayoCalificado[] {
  const recuerdo = calificarRecuerdo(ensayos.map(({ dichas }) => dichas))
  const { diferencias } = calificarMetamemoria(
    ensayos.map(({ prediccion }, i) => ({ prediccion, recordadas: recuerdo[i]!.recordadas })),
  )
  return ensayos.map((uno, i) => ({
    ...uno,
    ...recuerdo[i]!,
    numero: i + 1,
    clave: claveDeEnsayo(i),
    diferencia: diferencias[i]!,
  }))
}
