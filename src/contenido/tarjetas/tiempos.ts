import type { Tarjetas } from './tipos'

const LIMITE = '¿Cuándo suspendes la prueba?'

export const TARJETAS_DE_TIEMPO = {
  'laberintos.limite': {
    frente: '¿Cuándo suspendes un laberinto?',
    reves: 'A los 5 minutos con 6 y 7 años. A los 4, desde los 8. Es el límite de cada laberinto.',
    cita: 'laberintos.tiempo',
    pantalla: 'quien',
  },
  'laberintos.cronometro': {
    frente: '¿En qué momento pones en marcha el cronómetro?',
    reves: 'Al dar la indicación de comenzar, no cuando el lápiz toca el papel.',
    cita: 'laberintos.cronometro',
    pantalla: 'registro',
  },
  'senalamiento.limite': {
    frente: LIMITE,
    reves: 'A los 5 minutos, con cualquier edad.',
    cita: 'senalamiento.limite',
    pantalla: 'quien',
  },
  'ordenamiento.limite': {
    frente: '¿Cuánto tiempo tiene para cada lista?',
    reves: 'No hay límite. Lo que se limita son los ensayos: cinco por lista.',
    cita: 'ordenamiento.sin-limite',
    tambien: 'ordenamiento.cinco-ensayos',
    pantalla: 'quien',
  },
  'resta.limite': {
    frente: '¿Cuánto tiempo das para las dos tareas?',
    reves: '5 minutos para cada una. El reloj vuelve a cero en la segunda.',
    cita: 'resta.limite',
    pantalla: 'quien',
  },
  'suma.limite': {
    frente: LIMITE,
    reves: 'A los 5 minutos, aunque no haya llegado a la respuesta 20.',
    cita: 'suma.limite',
    pantalla: 'quien',
  },
  'cartas.limite': {
    frente: LIMITE,
    reves: 'A los 10 minutos, aunque queden cartas.',
    cita: 'cartas.tiempo',
    nota: 'Es el único límite de diez minutos de toda la batería.',
    pantalla: 'quien',
  },
  'semanticas.limite': {
    frente: '¿Cuánto tiempo das para agrupar los animales?',
    reves: '5 minutos completos. Si se detiene antes, preguntas por otras clasificaciones.',
    cita: 'semanticas.limite',
    tambien: 'semanticas.cuando-preguntar',
    pantalla: 'quien',
  },
  'stroop-a.limite': {
    frente: LIMITE,
    reves: 'A los 5 minutos, con cualquier edad.',
    cita: 'stroop-a.limite',
    pantalla: 'quien',
  },
  'fluidez.limite': {
    frente: '¿Cuánto tiempo tiene para decir verbos?',
    reves: '1 minuto.',
    cita: 'fluidez.consigna',
    nota: 'Es la más corta de la batería: ten el cronómetro en la mano antes de decir «Comience».',
    pantalla: 'quien',
  },
  'juego.limite': {
    frente: '¿Cuándo termina el juego?',
    reves: 'A los 5 minutos o al llenarse las 54 casillas, lo que ocurra antes.',
    cita: 'juego.limite',
    tambien: 'juego.ritmo',
    pantalla: 'quien',
  },
  'refranes.limite': {
    frente: LIMITE,
    reves: 'A los 5 minutos. Es el límite de los cinco refranes juntos.',
    cita: 'refranes.limite',
    pantalla: 'quien',
  },
  'hanoi.limite': {
    frente: LIMITE,
    reves: 'A los 5 minutos con 6 y 7 años. A los 4, desde los 8.',
    cita: 'hanoi.limite',
    nota: 'El manual escribe los 4 minutos «de la segunda tarea»; el protocolo los da sin esa condición. Aquí se aplican a cada tarea.',
    pantalla: 'quien',
  },
  'metamemoria.limite': {
    frente: '¿Cuánto tiempo tiene en cada ensayo?',
    reves: 'No hay límite de tiempo.',
    cita: 'metamemoria.sin-limite',
    pantalla: 'quien',
  },
  'visoespacial.limite': {
    frente: '¿Cuánto tiempo tiene para repetir la secuencia?',
    reves: 'No hay límite de tiempo.',
    cita: 'visoespacial.sin-limite',
    pantalla: 'quien',
  },
  'stroop-b.limite': {
    frente: LIMITE,
    reves: 'A los 5 minutos, con cualquier edad.',
    cita: 'stroop-b.limite',
    pantalla: 'quien',
  },
  'general.con-la-edad': {
    frente: '¿En qué dos subpruebas cambia el límite de tiempo con la edad?',
    reves: 'En Laberintos y en Torre de Hanoi: 5 minutos con 6 y 7 años, 4 desde los 8.',
    cita: 'laberintos.tiempo',
    tambien: 'hanoi.limite',
    pantalla: 'tiempo',
  },
} as const satisfies Tarjetas
