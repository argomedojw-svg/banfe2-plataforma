import type { Silencio } from '../tipos'

export const SILENCIOS_DE_SUMA = {
  'suma.mesa': {
    situacion: 'Dónde va el protocolo mientras la persona suma.',
    aqui: 'La práctica de la mesa solo pregunta por el material.',
    nota: 'Fuera de su vista, como en la resta: trae impresas las 20 respuestas. Ten en cuenta que las dos series están en la misma página. Si se la dejaste ver al anotar la resta, también vio esta.',
  },
  'suma.parar': {
    situacion: 'Cuándo decirle que pare si se saltó un número: llega al 101 con 19 respuestas.',
    aqui: 'En la respuesta 20, aunque pase del 101.',
    nota: 'La hoja tiene 20 casillas y el máximo son 20 aciertos. Si paras en el 101, quien se saltó un número pierde dos puntos por un solo error: el del salto y el de la suma que no le dejaste hacer.',
  },
  'suma.repite': {
    situacion: 'Si se anota otra vez el último número cuando lo repite en voz alta para no perderse.',
    aqui: 'No se anota: es un apoyo, no una respuesta.',
    nota: 'Escucha el tono. Quien repite para apoyarse suele seguir de largo hasta el número nuevo. Si lo da como respuesta y espera, anótalo: 56 después de 56 es un error, porque no le sumó cinco. Escribe en observaciones que se apoya hablando.',
  },
} as const satisfies Record<`suma.${string}`, Silencio>
