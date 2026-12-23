import type { Silencio } from '../tipos'

export const SILENCIOS_DE_STROOP_A = {
  'stroop-a.mesa': {
    situacion: 'Dónde va el protocolo mientras la persona lee la lámina.',
    aqui: 'La práctica de la mesa solo pregunta por el material.',
    nota: 'De tu lado y fuera de su vista: ahí está escrito, palabra por palabra, lo que tiene que decir. La lámina, en cambio, plana, derecha hacia la persona y sin reflejos: una luz de color cambia las tintas.',
  },
  'stroop-a.nombres': {
    situacion:
      'Si vale otro nombre para el mismo color: «marrón» por café, «rosado» por rosa.',
    aqui: 'Se cuenta como acierto y se escribe en observaciones.',
    nota: 'La versión es mexicana. En el Perú, quien ve una tinta café puede decir «marrón», y eso es nombrar bien el color. La prueba mide si frena la lectura, no qué palabra usa. En cambio, leer «marrón» donde está escrito «café» sí es leer mal.',
  },
  'stroop-a.salta': {
    situacion:
      'Si se le avisa cuando se salta una palabra o una columna, y cómo cuenta lo que no leyó.',
    aqui: 'No se le avisa. Lo que no leyó no es ni acierto ni error.',
    nota: 'Las dos definiciones de error hablan de algo que la persona dijo mal, y aquí no dijo nada. Pero tampoco son palabras «leídas correctamente», así que restan de los 84. Anota qué se saltó: seis palabras perdidas de golpe no son seis fallos de inhibición.',
  },
  'stroop-a.olvida': {
    situacion:
      'Si se le recuerda la regla cuando lee varias subrayadas seguidas, y qué responder si pregunta.',
    aqui: 'No se le recuerda: se siguen marcando los errores.',
    nota: 'Mantener la regla presente es parte de lo que se le pide. Si se la repites, sus aciertos siguientes serán en parte tuyos. Si pregunta, basta con «Siga como le parezca», y lo escribes en observaciones.',
  },
  'stroop-a.suspendida': {
    situacion: 'Qué se anota si se cumplen los cinco minutos y no terminó la lámina.',
    aqui: '300 segundos. Las palabras que no llegó a leer no son ni aciertos ni errores.',
    nota: 'Marca con una raya hasta dónde llegó. En esta prueba los aciertos se suman tal cual a su área, así que cada palabra no leída le quita un punto: quien lea el resultado debe saber que faltó tiempo, no que falló.',
  },
} as const satisfies Record<`stroop-a.${string}`, Silencio>

export const SILENCIOS_DE_STROOP_B = {
  'stroop-b.sigue': {
    situacion: 'Si se le interrumpe cuando sigue leyendo en una columna donde se indicó «color».',
    aqui: 'No se le interrumpe. En la columna siguiente se da la indicación de siempre.',
    nota: 'Duele quedarse callado seis palabras seguidas, pero eso es justo lo que la prueba quiere registrar: que el cambio de regla no llegó a la respuesta. Si le corriges a la segunda, ya no sabrás si se habría dado cuenta solo.',
  },
  'stroop-b.tarde': {
    situacion: 'Qué hacer si le avisas tarde, cuando ya empezó la columna.',
    aqui: 'La práctica lo señala como error del evaluador.',
    nota: 'Lo que diga antes de tu aviso no habla de su inhibición, sino de tu demora: escríbelo en observaciones. Para llegar a tiempo, ten el dedo en la columna nueva mientras dice la última palabra de la anterior.',
  },
} as const satisfies Record<`stroop-b.${string}`, Silencio>
