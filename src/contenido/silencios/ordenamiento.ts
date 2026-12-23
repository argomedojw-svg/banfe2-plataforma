import type { Silencio } from '../tipos'

export const SILENCIOS_DE_ORDENAMIENTO = {
  'ordenamiento.mesa': {
    situacion: 'Dónde va el protocolo mientras se leen las listas.',
    aqui: 'La práctica de la mesa solo pregunta por el material.',
    nota: 'Mantenlo de tu lado y fuera de su vista. Tiene las palabras y también el orden correcto: una mirada bastaría para que la tarea dejara de ser de memoria.',
  },
  'ordenamiento.lista-3': {
    situacion:
      'Qué decir en la lista 3, que mezcla vocales y consonantes: la consigna solo ofrece «una vocal (o consonante)».',
    aqui: 'Se dice «una vocal o una consonante».',
    nota: 'Es el cambio más pequeño que la hace verdadera. Decir «ahora van mezcladas» o «esta es más difícil» añade información que las demás personas no recibieron.',
  },
  'ordenamiento.ritmo': {
    situacion: 'A qué velocidad se leen las palabras.',
    aqui: 'Se supone un ritmo parejo, sin agruparlas.',
    nota: 'Practica una palabra por segundo, con la voz pareja y sin bajar el tono hasta la última. Si las agrupas de dos en dos, le estás haciendo parte del trabajo a su memoria.',
  },
  'ordenamiento.avisar': {
    situacion: 'Si se le dice que se equivocó, o en qué, antes de repetir la lista.',
    aqui: 'Solo se anuncia que se repetirá la lista.',
    nota: 'Basta con «Se la repito; dígalas otra vez en orden alfabético». Señalar qué palabra falló ayuda a corregirla, y entonces el número de ensayo mide también tu ayuda.',
  },
  'ordenamiento.exacta': {
    situacion:
      'Si se considera lograda una lista bien ordenada y completa que trae además una palabra ajena o repetida.',
    aqui: 'No se considera lograda: se pide la lista sin añadidos.',
    nota: 'La regla pide «reproducir la lista correctamente», y con una palabra de más ya no es esa lista. Es la lectura estricta. Si aplicas otra, escríbelo: cambia la puntuación en un ensayo entero.',
  },
  'ordenamiento.fuera-de-sitio': {
    situacion:
      'Si una palabra ajena o repetida que además cae fuera de orden cuenta también como error de orden.',
    aqui: 'No: se cuenta una sola vez, como intrusión o como perseveración.',
    nota: 'Un error, una casilla. Si la misma palabra sumara en dos sitios, el protocolo parecería tener más fallos de los que hubo. Ninguno de los dos totales pasa a la hoja de resumen, así que la puntuación no cambia.',
  },
} as const satisfies Record<`ordenamiento.${string}`, Silencio>
