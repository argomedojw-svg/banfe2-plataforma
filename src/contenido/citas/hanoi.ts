import type { Cita, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Torre de Hanoi',
  parte,
})
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Torre de Hanoi',
}

export const CITAS_DE_HANOI = {
  'hanoi.objetivo': {
    texto:
      'evaluar la capacidad de planeación secuencial, la cual requiere de realizar diversos pasos intermedios en una secuencia (que en ocasiones contiene pasos contra-intuitivos: aparentemente aleja del objetivo planteado porque va en sentido inverso) para llegar a una meta final.',
    fuente: cap4('Objetivo'),
  },
  'hanoi.estima': {
    texto:
      'Estima la capacidad para anticipar de forma secuenciada acciones tanto en orden progresivo como regresivo (planeación secuencial).',
    fuente: { obra: 'manual', capitulo: 2, seccion: 'Estructura', parte: 'Torre de Hanoi' },
  },
  'hanoi.meta': {
    texto:
      'evalúa la capacidad para planear una serie de acciones que sólo juntas y en secuencia conllevan a una meta específica',
    fuente: cap2,
  },
  'hanoi.submetas': {
    texto: 'que requieren el mantenimiento de submetas',
    fuente: cap2,
  },
  'hanoi.base': {
    texto:
      'Se conforma de una base de madera con tres estacas y tres o cuatro fichas de distinto tamaño.',
    fuente: cap2,
  },
  'hanoi.antes-de-otra': {
    texto:
      'siempre que se tome una ficha, ésta debe depositarse de nuevo antes de tomar otra.',
    fuente: cap2,
  },
  'hanoi.menor-numero': {
    texto: 'Deberá realizarlo en el menor número de movimientos posibles',
    fuente: cap2,
  },
  'hanoi.material': {
    texto: 'torre de Hanoi con cuatro discos, lápiz, cronómetro y protocolo.',
    fuente: cap4('Material'),
  },
  'hanoi.limite': {
    texto:
      'suspender la aplicación a los cinco minutos en el caso de niños de 6 a 7 años, y a los cuatro minutos (de la segunda tarea) de los ocho años en adelante.',
    fuente: cap4('Tiempo de aplicación'),
  },
  'hanoi.colocacion': {
    texto:
      'Se colocan los tres discos (del más grande al más pequeño) en el primer poste de la izquierda de frente a la persona',
    fuente: cap4('Instrucciones'),
  },
  'hanoi.consigna': {
    texto:
      'Observe cómo están colocados estos discos (señalar la torre de tres o cuatro discos). Ahora, su tarea consiste en pasar los discos de este poste (indicar el poste de las fichas) hasta este último poste (señalar el poste del extremo opuesto); deben quedar en este mismo orden. Puede mover los discos a cualquiera de los postes, incluso regresarlos, pero sólo puede mover un disco a la vez. Hay algunas restricciones (reglas): no puede tomar más de un disco a la vez, un disco chico no puede estar en ningún momento debajo de un disco más grande y no puede tener un disco en la mano y pasar otro. ¿Listo? Comience.',
    fuente: cap4('Instrucciones'),
  },
  'hanoi.restricciones': {
    texto:
      'no puede tomar más de un disco a la vez, un disco chico no puede estar en ningún momento debajo de un disco más grande y no puede tener un disco en la mano y pasar otro.',
    fuente: cap4('Instrucciones'),
  },
  'hanoi.consigna-4': {
    texto: 'Hará lo mismo pero con cuatro discos',
    fuente: cap4('Instrucciones'),
  },
  'hanoi.edad': {
    texto:
      'Aplicar la torre de tres discos a partir de los seis años, y la torre con cuatro discos a personas de 10 años en adelante.',
    fuente: cap4('Instrucciones'),
  },
  'hanoi.registro': {
    texto:
      'se registra el tiempo en cada tarea, el tipo de error y el número de movimientos realizados hasta completar el arreglo original en el poste opuesto.',
    fuente: cap4('Registro'),
  },
  'hanoi.tipo-1': {
    texto: 'mover más de un disco a la vez.',
    fuente: cap4('Calificación, error tipo 1'),
  },
  'hanoi.tipo-2': {
    texto: 'colocar un disco más grande encima de uno más pequeño.',
    fuente: cap4('Calificación, error tipo 2'),
  },
  'hanoi.movimientos': {
    texto: 'número de movimientos realizados hasta llegar a la meta final en cada tarea.',
    fuente: cap4('Calificación, movimientos'),
  },
  'hanoi.minimo': {
    texto:
      'El número mínimo de movimientos para completar correctamente el problema de tres discos es de siete; para la tarea con cuatro discos es de 14 movimientos.',
    fuente: cap4('Calificación, movimientos'),
  },
  'hanoi.tiempo': {
    texto: 'tiempo en segundos para completar cada tarea.',
    fuente: cap4('Calificación, tiempo'),
  },
} as const satisfies Record<`hanoi.${string}`, Cita>
