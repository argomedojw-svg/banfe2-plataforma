import { leerTarea, type CasoDeSerie } from '../series/casos'

export const CASOS_DE_RESTA: readonly CasoDeSerie[] = [
  {
    id: 'irene',
    dificultad: 'Sin complicaciones',
    persona: {
      nombre: 'Irene',
      edad: 22,
      escolaridad: 14,
      nota: 'Contesta con seguridad y casi sin pausas.',
    },
    situaciones: [
      'Hace las dos tareas sin errores',
      'Empieza la segunda diciendo «cien»: no se registra',
      'El reloj vuelve a cero entre una tarea y otra',
    ],
    tareas: [
      leerTarea(
        'resta40',
        '3 37, 5 34, 8 31, 11 28, 14 25, 17 22, 20 19, 23 16, 26 13, 29 10, 32 7, 35 4, 38 1',
      ),
      leerTarea(
        'resta100',
        '2 (100), 6 93, 11 86, 17 79, 24 72, 29 65, 35 58, 41 51, 48 44, 54 37, 59 30, 66 23, 72 16, 78 9, 84 2',
      ),
    ],
  },
  {
    id: 'joaquin',
    dificultad: 'Errores típicos',
    persona: {
      nombre: 'Joaquín',
      edad: 9,
      escolaridad: null,
      nota: 'Tercer grado. Esconde las manos debajo de la mesa cuando le miran los dedos.',
    },
    situaciones: [
      'Se equivoca una vez y sigue restando bien desde el número equivocado',
      'Cuenta con los dedos',
      'Por su edad le corresponde solo la tarea A',
    ],
    tareas: [
      leerTarea(
        'resta40',
        '5 37, 12 34, 22 31, 30 dedos, 36 27, 47 24, 55 21, 66 18, 74 15, 85 12, 92 9, 100 6, 113 3, 126 0',
      ),
    ],
  },
  {
    id: 'teresa',
    dificultad: 'Decisión difícil',
    persona: {
      nombre: 'Teresa',
      edad: 58,
      escolaridad: 12,
      nota: 'Se exige mucho y comenta en voz alta lo que le cuesta.',
    },
    situaciones: [
      'Dice un número y enseguida lo corrige',
      'Pregunta en cuánto iba',
      'Llega a los cinco minutos sin terminar',
    ],
    tareas: [
      leerTarea(
        'resta40',
        '4 37, 8 34, 13 31, 18 27>28, 24 25, 29 22, 33 19, 38 16, 42 13, 47 10, 51 7, 55 4, 58 1',
      ),
      leerTarea(
        'resta100',
        '7 93, 22 86, 38 79, 57 72, 78 65, 96 58, 118 pregunta, 132 52, 158 45, 196 38, 231 31, 268 24',
        true,
      ),
    ],
  },
]

/** A los 8 y 9 años se aplica solo la tarea A. */
export const leTocaLaB = ({ persona }: Pick<CasoDeSerie, 'persona'>): boolean => persona.edad >= 10
