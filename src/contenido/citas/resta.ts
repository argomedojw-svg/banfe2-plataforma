import type { Cita, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Resta consecutiva',
  parte,
})
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Resta y suma consecutiva',
}

export const CITAS_DE_RESTA = {
  'resta.objetivo': {
    texto: 'evaluar la capacidad para desarrollar operaciones mentales consecutivas e inversas.',
    fuente: cap4('Objetivo'),
  },
  'resta.inversa': {
    texto:
      'Evalúa la capacidad para realizar operaciones de cálculo simple, pero en secuencia inversa tanto intra como entre decenas, lo cual requiere de mantener en la MT resultados parciales, a la vez que se realizan sustracciones continuas, así como de inhibir la tendencia a sumar a favor de la tendencia a restar',
    fuente: cap2,
  },
  'resta.areas': {
    texto:
      'Es una tarea propuesta por Luria (1986), basada en la sensibilidad que encontró en las lesiones de la CPFDL izquierda.',
    fuente: cap2,
  },
  'resta.material': {
    texto: 'protocolo, lápiz y cronómetro.',
    fuente: cap4('Material'),
  },
  'resta.limite': {
    texto: 'se otorga un máximo de cinco minutos para completar cada tarea.',
    fuente: cap4('Tiempo de aplicación'),
  },
  'resta.hasta': {
    texto:
      'se vaya restando de forma consecutiva una cantidad (de tres en tres o de siete en siete, respectivamente) hasta llegar al número mínimo (dos o uno).',
    fuente: cap4('Instrucciones'),
  },
  'resta.tareas': {
    texto:
      'La tarea A (40-3) se aplica a partir de los ocho años de edad. La tarea B (100-7) sólo se aplica a partir de los 10 años de edad.',
    fuente: cap4('Instrucciones'),
  },
  'resta.consigna': {
    texto:
      'Vamos a hacer una resta. A partir del 40 (o del 100) tiene que restar de forma consecutiva de tres en tres (o de siete en siete), hasta que yo le diga. Comience',
    fuente: cap4('Instrucciones'),
  },
  'resta.dedos': {
    texto:
      'Es importante que las restas se hagan de forma mental, evite que utilicen los dedos para contar o cualquier otro indicativo de regulación externa para realizar la tarea.',
    fuente: cap4('Instrucciones'),
  },
  'resta.registro': {
    texto: 'se anota cada respuesta y el tiempo transcurrido hasta completar cada tarea.',
    fuente: cap4('Registro'),
  },
  'resta.aciertos': {
    texto:
      'Se toma en cuenta el número de restas individuales correctas que realiza la persona. El número máximo posible de aciertos es 14 para la resta de 100 – 7, y 13 aciertos para la resta de 40 – 3.',
    fuente: cap4('Calificación'),
  },
  'resta.inicio': {
    texto:
      'No se registra en el protocolo si la persona menciona el 100 o el 40 al comenzar a restar.',
    fuente: cap4('Calificación'),
  },
  'resta.errores': {
    texto:
      'Cuando la respuesta no sea el resultado de restar la cantidad indicada (7 o 3) a la cantidad previa.',
    fuente: cap4('Calificación'),
  },
  'resta.tiempo': {
    texto:
      'Tiempo en segundos transcurridos desde que se dice "comience" hasta concluir con las restas consecutivas.',
    fuente: cap4('Calificación'),
  },
  'resta.ejemplo': {
    texto:
      'La resta de 51 menos 7 es 44 y, en el ejemplo, la respuesta fue 45, por lo que ésta es un error, al igual que 37 como resultado de 45 menos 7. Sin embargo, 37 menos 7 sí es 30, por lo que la respuesta se considera como acierto.',
    fuente: cap4('Calificación'),
  },
} as const satisfies Record<`resta.${string}`, Cita>
