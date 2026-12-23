import type { Silencio } from '../tipos'

export const SILENCIOS_DE_JUEGO = {
  'juego.mesa': {
    situacion: 'Dónde van el protocolo y el cronómetro, y si la persona puede ver lo que anotas.',
    aqui: 'De tu lado, junto a los castigos, con la hoja girada hacia ti.',
    nota: 'La tabla de puntos se va llenando y dibuja un patrón: quien la vea puede descubrir en ella qué bloque castiga más. Un tablero con pinza lo resuelve. El cronómetro, a tu vista y no a la suya: saber cuánto queda cambia cómo se arriesga.',
  },
  'juego.decir-cero': {
    situacion: 'Si se dice algo cuando la carta de enfrente es un 0.',
    aqui: 'Se dice «cero», con el mismo tono que los castigos.',
    nota: 'El manual pide decir en voz alta «el castigo que le corresponde», y el 0 no es un castigo. Si callas en los ceros y hablas en los castigos, tu voz ya es una señal. Con el mismo tono en los dos, solo informan las cartas.',
  },
  'juego.cuanto-llevo': {
    situacion: 'Qué responder si pregunta cuántos puntos lleva o qué bloque le conviene.',
    aqui: 'Algo neutral: «Lo vemos al final. Siga, por favor».',
    nota: 'Las cartas de las dos columnas están a la vista: quien quiera la cuenta puede hacerla. Dársela convertiría la prueba en otra más fácil. Anota la pregunta y en qué casilla ocurrió: indica que empezó a buscar una regla.',
  },
  'juego.bloque-agotado': {
    situacion: 'Qué hacer si se acaban las 18 cartas de un bloque.',
    aqui: 'Se le dice que de ese ya no quedan y que elija entre los otros.',
    nota: 'No barajes ni repongas el bloque: el castigo depende de una secuencia que ya terminó. Escribe en qué casilla se agotó. Desde ahí la persona ya no elige entre cinco, sino entre cuatro, y sus últimas cartas no se leen igual.',
  },
  'juego.carta-dudosa': {
    situacion: 'Qué dice cada carta de castigo: el manual describe el orden, pero no imprime la secuencia.',
    aqui: 'Se usa la de tu archivo de datos. La carta 18 del bloque 4 se toma como un 0.',
    nota: 'De esa carta hay dos versiones: en una es un 0 y en otra quita 8. Al aplicar manda la carta física. Mira la número 18 de tu bloque 4 y, si no es un 0, se cambia. Solo afecta a quien agote ese bloque.',
  },
  'juego.recoger': {
    situacion: 'Si las cartas se quedan a la vista mientras haces las preguntas finales.',
    aqui: 'Se pregunta enseguida, con la mesa como quedó.',
    nota: 'Con las columnas delante, la persona puede contestar mirando; sin ellas, contesta lo que recuerda. Son dos preguntas distintas. Elige una forma, úsala siempre y anótala.',
  },
  'juego.respuestas': {
    situacion: 'Cómo se califican las respuestas a las preguntas finales.',
    aqui: 'Se copian tal cual. No suman en ninguna puntuación.',
    nota: 'Compáralas con la tabla. Alguien puede decir que el 5 era el peor y haberlo elegido hasta el final: saberlo y dejar de hacerlo son cosas distintas. Descríbelo así, con las dos evidencias, sin sacar todavía una conclusión.',
  },
  'juego.negativa': {
    situacion: 'Qué código lleva una puntuación total negativa: la tabla A empieza en 0 o más arriba.',
    aqui: 'Se queda sin código hasta que decidas, y la aplicación te lo recuerda.',
    nota: 'El código 1 es el del rendimiento más bajo, y un −12 está todavía más abajo. Extenderlo parece razonable, pero es una lectura tuya, no de la tabla: escríbela en el informe. Sin código no hay puntuación del área orbitomedial ni total.',
  },
} as const satisfies Record<`juego.${string}`, Silencio>
