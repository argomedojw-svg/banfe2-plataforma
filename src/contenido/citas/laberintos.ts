import type { Cita, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Laberintos',
  parte,
})
const cap2: Fuente = { obra: 'manual', capitulo: 2, seccion: 'Descripción de las pruebas', parte: 'Laberintos' }

export const CITAS_DE_LABERINTOS = {
  'laberintos.objetivo': {
    texto: 'evaluar las capacidades de control motriz y planeación visoespacial.',
    fuente: cap4('Objetivo'),
  },
  'laberintos.que-evalua': {
    texto:
      'Evalúa la capacidad del sujeto para respetar límites (control de impulsividad) y planear la ejecución motriz para llegar a una meta específica (Stuss y Levine, 2002)',
    fuente: cap2,
  },
  'laberintos.areas': {
    texto:
      'involucra principalmente áreas frontomediales, orbitofrontales (control motriz) y dorsolaterales (planeación)',
    fuente: cap2,
  },
  'laberintos.dificultad': {
    texto:
      'Se conforma de cinco laberintos que incrementan su nivel de dificultad debido a que progresivamente se tienen que realizar planeaciones con mayor anticipación espacial para llegar a la meta.',
    fuente: cap2,
  },
  'laberintos.limites': {
    texto: 'Calcula la capacidad para respetar límites y seguir reglas.',
    fuente: { obra: 'manual', capitulo: 2, seccion: 'Estructura', parte: 'Orbitomedial' },
  },
  'laberintos.planear': {
    texto:
      'También permite evaluar la capacidad de anticipar de forma sistemática (planear) la conducta visoespacial.',
    fuente: { obra: 'manual', capitulo: 2, seccion: 'Estructura', parte: 'Dorsolateral' },
  },
  'laberintos.registro-cap2': {
    texto:
      'Se registra el número de veces que toca las paredes, que las atraviesa y que entra a un camino sin salida (error de planeación).',
    fuente: cap2,
  },
  'laberintos.material': {
    texto: 'laberintos del 1 al 5, lápiz, cronómetro y protocolo de aplicación.',
    fuente: cap4('Material'),
  },
  'laberintos.tiempo': {
    texto:
      'para los niños de seis y siete años, suspender la aplicación de algún laberinto después de cinco minutos. Para los de ocho años en adelante, suspender la aplicación de algún laberinto después de cuatro minutos.',
    fuente: cap4('Tiempo de aplicación'),
  },
  'laberintos.consigna': {
    texto:
      'Lo que tiene que hacer es resolver los laberintos lo más rápido posible, empezando en el asterisco “*” (señalar el asterisco) y finalizando en la “S” (señalar la S), sin tocar ni atravesar las paredes; trate de no levantar el lápiz. No puede borrar en ningún momento. ¿Listo? Comience.',
    fuente: cap4('Instrucciones'),
  },
  'laberintos.siguiente': {
    texto: 'Ahora, continúe con el siguiente laberinto, comience',
    fuente: cap4('Instrucciones'),
  },
  'laberintos.senale': {
    texto: 'Señale el inicio y salida de los laberintos siguientes 2 y 3 y diga:',
    fuente: cap4('Instrucciones'),
  },
  'laberintos.repetir': {
    texto:
      'De ser necesario, vuelva a indicar que debe hacerlo lo más rápido posible, sin tocar las paredes ni atravesarlas y procurando no levantar el lápiz.',
    fuente: cap4('Instrucciones'),
  },
  'laberintos.borrar': {
    texto: 'No puede borrar en ningún momento.',
    fuente: cap4('Instrucciones'),
  },
  'laberintos.atraviesa': {
    texto:
      'Se considera que se ha atravesado una pared cuando la línea del lápiz cruza alguna pared del laberinto.',
    fuente: cap4('Registro'),
  },
  'laberintos.mitad': {
    texto:
      'No es necesario que la elección del camino equivocado llegue hasta topar con pared; el error se cuenta cuando el recorrido erróneo lleve más de la mitad del camino.',
    fuente: cap4('Registro'),
  },
  'laberintos.cronometro': {
    texto:
      'El tiempo se registra desde que se da la indicación de comenzar a resolver el laberinto.',
    fuente: cap4('Registro'),
  },
  'laberintos.segundos': {
    texto: 'el tiempo (en segundos) que tarda en completar el laberinto.',
    fuente: cap4('Calificación'),
  },
  'laberintos.total': {
    texto:
      'La calificación total consiste en la suma de cada tipo de error cometido; sólo para el tiempo se considera el promedio de todos los laberintos resueltos.',
    fuente: cap4('Calificación'),
  },
  'laberintos.resueltos': {
    texto:
      'Si la persona no completa los cinco laberintos, la calificación total se realiza con los laberintos que haya resuelto.',
    fuente: cap4('Calificación'),
  },
} as const satisfies Record<string, Cita>
