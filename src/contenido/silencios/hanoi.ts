import type { Silencio } from '../tipos'

export const SILENCIOS_DE_HANOI = {
  'hanoi.mesa': {
    situacion: 'Dónde va el protocolo y qué haces con el cuarto disco en la primera tarea.',
    aqui: 'El protocolo de tu lado y el disco grande guardado hasta la segunda tarea.',
    nota: 'La torre va centrada delante de la persona, a una distancia que le deje mover los discos sin estirarse. Si el disco grande está a la vista, preguntará por él. Desde tu silla la torre empieza a la derecha y termina a la izquierda.',
  },
  'hanoi.incumple': {
    situacion: 'Qué se dice cuando rompe una regla.',
    aqui: 'Se anota el error y se le recuerda solo la regla que rompió, con las palabras de la consigna.',
    nota: 'Callar deja que siga con una torre imposible; corregir el movimiento le resuelve el problema. Recordar la regla es el punto medio. Hazlo igual con todas las personas y apúntalo: necesitar tres recordatorios también es un dato.',
  },
  'hanoi.deshacer': {
    situacion: 'Si cuentan los movimientos que rompen una regla y los que hace para deshacerlos.',
    aqui: 'Cuentan todos: cada paso de un disco de un poste a otro es un movimiento.',
    nota: 'El manual pide «movimientos realizados», sin excepciones. Descontar los malos ocultaría lo que costó llegar. Si mueve dos discos juntos, es un solo movimiento y un error tipo 1.',
  },
  'hanoi.en-la-mano': {
    situacion: 'De qué tipo es el error si pasa un disco mientras tiene otro en la mano.',
    aqui: 'Se cuenta como tipo 1 y se escribe qué ocurrió.',
    nota: 'La consigna lo prohíbe, pero la calificación solo define dos tipos. Se parece más al 1: hay dos discos fuera de su sitio a la vez. Es una lectura, no una regla. Los errores no pasan a la hoja de resumen, así que la descripción vale más que el número.',
  },
  'hanoi.suspendida': {
    situacion: 'Qué se anota si se cumple el tiempo y la torre no está terminada.',
    aqui: 'Lo hecho hasta ahí, el límite como tiempo y la palabra «suspendida» al lado.',
    nota: 'Cuidado con los movimientos: quien se detiene pronto hace pocos, y pocos movimientos dan un código alto. Las tablas se hicieron con torres completas. Decide si esa puntuación pasa a la hoja de resumen y deja escrito por qué.',
  },
  'hanoi.contar': {
    situacion: 'Cómo llevar la cuenta mientras la persona mueve los discos.',
    aqui: 'Una raya por movimiento, y una marca aparte para cada tipo de error.',
    nota: 'Cuenta cuando el disco queda en el poste, no cuando lo levanta: hay quien lo levanta, duda y lo regresa al mismo sitio. Si va muy rápido, anota los postes de cada paso, «A-C, A-B», y cuenta después.',
  },
  'hanoi.siguiente': {
    situacion: 'Si se pasa a los cuatro discos cuando no completó la torre de tres.',
    aqui: 'Se aplica también, porque desde los 10 años las dos entran en las sumas.',
    nota: 'Las dos tareas tienen su propia casilla en la hoja de resumen. Sin la segunda, el área dorsolateral queda incompleta. Si la primera fue muy frustrante, haz una pausa y anótala.',
  },
} as const satisfies Record<`hanoi.${string}`, Silencio>
