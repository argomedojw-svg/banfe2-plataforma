import type { Silencio } from '../tipos'

export const SILENCIOS_DE_RESTA = {
  'resta.mesa': {
    situacion: 'Dónde va el protocolo mientras la persona resta.',
    aqui: 'La práctica de la mesa solo pregunta por el material.',
    nota: 'Fuera de su vista. Trae impresa la serie entera: 37, 34, 31… Si alcanza a verla, ya no resta: lee. Una tabla con clip, apoyada en tu regazo o inclinada hacia ti, suele bastar.',
  },
  'resta.dedos': {
    situacion:
      'Qué decir si cuenta con los dedos, en la resta o en la suma, y qué hacer con las respuestas que dio así.',
    aqui: 'Se le pide que lo haga mentalmente, y sus respuestas se anotan igual.',
    nota: 'Dilo una vez y en positivo: «Hágalo mentalmente, sin los dedos, por favor». El reloj sigue. Si insiste, no conviertas la prueba en un forcejeo: escríbelo en observaciones. Un acierto con los dedos no dice lo mismo que uno de cabeza, y quien lea tu informe debe saberlo.',
  },
  'resta.pregunta': {
    situacion: 'Qué responder si pregunta en qué número iba.',
    aqui: 'Se le pide que siga desde el que recuerde.',
    nota: 'Retener el resultado anterior es parte de la tarea: si se lo das, lo retienes tú. Prueba con «Siga desde el que recuerde», sin detener el reloj, y anota la pregunta en observaciones. Lo que diga a continuación se compara con su última respuesta.',
  },
  'resta.se-corrige': {
    situacion: 'Qué anotar si dice un número y enseguida lo corrige.',
    aqui: 'Se anota el último que da antes de seguir.',
    nota: 'La cuenta siguiente parte de ese número, así que es el que hace falta para calificar. Deja también el primero, tachado: muestra que vigila sus propios errores. En Stroop es al revés: allí la corrección no borra el error, y el manual sí lo dice.',
  },
  'resta.parar': {
    situacion: 'Cuándo detener a quien se salió de la serie: ya no llegará al uno ni al dos.',
    aqui: 'Al llenar las casillas, o antes si ya no le queda de dónde restar.',
    nota: 'Así todas las personas tienen las mismas oportunidades: 13 respuestas en la tarea A y 14 en la B. Si esperas a oír «uno», quizá no llegue nunca. Si paras en el primer error, le quitas los aciertos que todavía podía sumar.',
  },
  'resta.suspendida': {
    situacion: 'Qué tiempo anotar si se suspende a los cinco minutos.',
    aqui: 'Se anotan 300 segundos.',
    nota: 'Escribe «suspendida» al lado, y hasta dónde llegó. Trescientos segundos con ocho respuestas y trescientos con catorce dan el mismo código de tiempo, pero no son la misma ejecución.',
  },
} as const satisfies Record<`resta.${string}`, Silencio>
