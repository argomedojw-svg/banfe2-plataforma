import type { Cita, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Suma consecutiva',
  parte,
})

export const CITAS_DE_SUMA = {
  'suma.objetivo': {
    texto: 'evaluar la capacidad para desarrollar operaciones mentales consecutivas.',
    fuente: cap4('Objetivo'),
  },
  'suma.inversa': {
    texto:
      'Evalúan la capacidad para desarrollar secuencias en orden inverso (secuenciación inversa).',
    fuente: { obra: 'manual', capitulo: 2, seccion: 'Estructura', parte: 'Suma y resta consecutiva' },
  },
  'suma.material': {
    texto: 'protocolo, lápiz y cronómetro.',
    fuente: cap4('Material'),
  },
  'suma.limite': {
    texto: 'suspender la prueba a los cinco minutos.',
    fuente: cap4('Tiempo de aplicación'),
  },
  'suma.decenas': {
    texto:
      'esta tarea consiste en desarrollar una suma consecutiva que rebase el límite de las decenas.',
    fuente: cap4('Instrucciones'),
  },
  'suma.consigna': {
    texto:
      'Vamos a hacer una suma. Comenzando desde el uno, tiene que sumar de cinco en cinco; yo le diré cuándo parar. Comience',
    fuente: cap4('Instrucciones'),
  },
  'suma.parar': {
    texto: 'Se le indica a la persona que se detenga cuando se le señale.',
    fuente: cap4('Instrucciones'),
  },
  'suma.dedos': {
    texto:
      'Es importante que las sumas se hagan de forma mental, evite que utilicen los dedos para contar o cualquier otro indicativo de regulación externa para realizar la tarea.',
    fuente: cap4('Instrucciones'),
  },
  'suma.edad': {
    texto: 'Aplicar a partir de los ocho años.',
    fuente: cap4('Instrucciones'),
  },
  'suma.registro': {
    texto: 'se anota cada respuesta y el tiempo transcurrido hasta completar la tarea.',
    fuente: cap4('Registro'),
  },
  'suma.aciertos': {
    texto:
      'se toma en cuenta el número de sumas individuales correctas. El número máximo posible de aciertos es 20.',
    fuente: cap4('Calificación'),
  },
  'suma.inicio': {
    texto: 'No se registra en el protocolo si la persona menciona el uno al comenzar a sumar.',
    fuente: cap4('Calificación'),
  },
  'suma.errores': {
    texto: 'cuando la respuesta no sea la correcta al sumar cinco a la cantidad previa.',
    fuente: cap4('Calificación'),
  },
  'suma.tiempo': {
    texto:
      'tiempo en segundos desde que se le dice a la persona que comience hasta que termine la prueba.',
    fuente: cap4('Calificación'),
  },
} as const satisfies Record<`suma.${string}`, Cita>
