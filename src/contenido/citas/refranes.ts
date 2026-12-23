import type { Cita, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Selección de refranes',
  parte,
})
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Selección de refranes',
}

export const CITAS_DE_REFRANES = {
  'refranes.objetivo': {
    texto:
      'evaluar la capacidad de selección del significado abstracto por medio de la comparación entre varias alternativas posibles.',
    fuente: cap4('Objetivo'),
  },
  'refranes.estima': {
    texto:
      'Estima la capacidad para comprender, comparar y seleccionar respuestas con sentido figurado.',
    fuente: { obra: 'manual', capitulo: 2, seccion: 'Estructura', parte: 'Selección de refranes' },
  },
  'refranes.tres-opciones': {
    texto:
      'Se presentan de manera impresa cinco refranes con tres respuestas posibles, cada una de las cuales representa tres opciones: a) una respuesta no correcta, b) una respuesta cercana y c) una respuesta correcta.',
    fuente: cap2,
  },
  'refranes.implicito': {
    texto:
      'requiere del trabajo activo de la CPF para descifrar un significado que viene implícito en el mensaje verbal',
    fuente: cap2,
  },
  'refranes.anteriores': {
    texto:
      'Con esta prueba se evalúa la capacidad para analizar y comparar de modo abstracto tres posibles soluciones para determinar el sentido de una frase, lo cual requiere de la participación de áreas anteriores de la CPF',
    fuente: cap2,
  },
  'refranes.material': {
    texto: 'protocolo, lápiz y cronómetro.',
    fuente: cap4('Material'),
  },
  'refranes.limite': {
    texto: 'suspender a los cinco minutos.',
    fuente: cap4('Tiempo de aplicación'),
  },
  'refranes.maximo': {
    texto: 'La puntuación máxima posible es de cinco puntos.',
    fuente: cap4('Calificación, aciertos'),
  },
  'refranes.hoja': {
    texto: 'se muestra la hoja donde se encuentran los refranes',
    fuente: cap4('Instrucciones'),
  },
  'refranes.consigna': {
    texto:
      'Ahora, lo que tiene que hacer es leer cada uno de los refranes en voz alta y seleccionar cuál de las tres opciones de respuesta es la que mejor describe el significado de cada refrán. Comience',
    fuente: cap4('Instrucciones'),
  },
  'refranes.voz-alta': {
    texto: 'leer cada uno de los refranes en voz alta',
    fuente: cap4('Instrucciones'),
  },
  'refranes.edad': {
    texto: 'Aplicar la prueba a partir de los 10 años.',
    fuente: cap4('Instrucciones'),
  },
  'refranes.leer': {
    texto:
      'En caso de ser estrictamente necesario, debido a causas de dificultad visual, el examinador puede leer los refranes y las opciones de respuesta.',
    fuente: cap4('Instrucciones'),
  },
  'refranes.registro': {
    texto:
      'se registra la opción de respuesta elegida y se anota el tiempo total en segundos para terminar los cinco refranes.',
    fuente: cap4('Registro'),
  },
  'refranes.correctas': {
    texto: 'Cada respuesta correcta vale un punto.',
    fuente: cap4('Calificación, aciertos'),
  },
  'refranes.cercanas': {
    texto: 'Las respuestas más cercanas a la opción correcta valen 0.5 puntos',
    fuente: cap4('Calificación, aciertos'),
  },
  'refranes.tiempo': {
    texto: 'tiempo en segundos para terminar la prueba.',
    fuente: cap4('Calificación, tiempo'),
  },
} as const satisfies Record<`refranes.${string}`, Cita>
