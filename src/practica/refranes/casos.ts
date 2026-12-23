import type { OpcionDeRefran } from '../../motor'
import type { DatosDelCaso } from '../tipos'

export interface RespuestaDeRefran {
  /** Cuándo empieza a leerlo, o a oírlo. */
  lee: number
  /** Lo que elige, en orden: más de una si cambia. Vacío si no llega a responder. */
  elige: readonly { opcion: OpcionDeRefran; segundo: number }[]
}

export interface CasoDeRefranes extends DatosDelCaso {
  /** Una por refrán. */
  respuestas: readonly RespuestaDeRefran[]
  /** Segundo en que termina. `null` si se cumple antes el límite. */
  termina: number | null
  /** No distingue las letras: lee el evaluador. */
  noVe: string | null
  /** Número del refrán que empieza a leer en silencio. */
  enSilencio: number | null
  /** Tras qué refrán pregunta algo, y qué. */
  pregunta: { tras: number; dice: string } | null
}

/** «3 a22, 25 c47»: cuándo empieza cada refrán, y qué elige y cuándo. «122 a170 b182» si cambia. */
function leerRespuestas(texto: string): RespuestaDeRefran[] {
  return texto.split(',').map((trozo) => {
    const [lee, ...elecciones] = trozo.trim().split(' ')
    return {
      lee: Number(lee),
      elige: elecciones.map((una) => ({
        opcion: una[0] as OpcionDeRefran,
        segundo: Number(una.slice(1)),
      })),
    }
  })
}

/** La que vale: la última que eligió. */
export const elegidaEn = ({ elige }: RespuestaDeRefran): OpcionDeRefran | null =>
  elige.at(-1)?.opcion ?? null

export const CASOS_DE_REFRANES: readonly CasoDeRefranes[] = [
  {
    id: 'pablo',
    dificultad: 'Sin complicaciones',
    persona: {
      nombre: 'Pablo',
      edad: 28,
      escolaridad: 16,
      nota: 'Lee con soltura y quiere saber si acierta.',
    },
    situaciones: [
      'Elige la correcta en todos',
      'Elige una de las dos correctas del quinto',
      'Pregunta si va bien',
    ],
    respuestas: leerRespuestas('3 a22, 26 c47, 51 b68, 71 a86, 89 a106'),
    termina: 106,
    noVe: null,
    enSilencio: null,
    pregunta: { tras: 2, dice: '¿Voy bien?' },
  },
  {
    id: 'ximena',
    dificultad: 'Errores típicos',
    persona: {
      nombre: 'Ximena',
      edad: 12,
      escolaridad: null,
      nota: 'Sexto grado. Conoce el del camarón por su abuela.',
    },
    situaciones: [
      'Elige la opción cercana en dos',
      'Elige una que no vale nada en el segundo',
      'Lee uno en silencio',
    ],
    respuestas: leerRespuestas('4 b30, 34 b62, 66 a94, 97 a118, 121 b144'),
    termina: 144,
    noVe: null,
    enSilencio: 2,
    pregunta: null,
  },
  {
    id: 'ofelia',
    dificultad: 'Decisión difícil',
    persona: {
      nombre: 'Ofelia',
      edad: 68,
      escolaridad: 11,
      nota: 'Se piensa cada respuesta y comenta quién le enseñó el refrán.',
    },
    situaciones: [
      'Olvidó los lentes y no distingue las letras',
      'Elige una opción y la cambia',
      'Se cumplen los cinco minutos en el quinto',
    ],
    respuestas: leerRespuestas('5 a58, 62 c118, 122 a170 b182, 186 b246, 251'),
    termina: null,
    noVe: 'Me dejé los lentes. Así no distingo las letras',
    enSilencio: null,
    pregunta: null,
  },
]
