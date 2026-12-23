import type { Cita, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Clasificaciones semánticas',
  parte,
})
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Clasificaciones semánticas',
}

export const CITAS_DE_SEMANTICAS = {
  'semanticas.objetivo': {
    texto:
      'evaluar la capacidad de abstracción por medio de la generación de categorías semánticas, así como la capacidad de "productividad" mediante el número de elementos contenidos en cada una de ellas.',
    fuente: cap4('Objetivo'),
  },
  'semanticas.dos-capacidades': {
    texto:
      'Evalúa la capacidad de productividad: producir la mayor cantidad de grupos semánticos, y la capacidad de actitud abstracta: el número de categorías abstractas espontáneamente producidas.',
    fuente: { obra: 'manual', capitulo: 2, seccion: 'Estructura', parte: 'Clasificaciones semánticas' },
  },
  'semanticas.requiere': {
    texto:
      'El desarrollo de la prueba requiere de las capacidades de abstracción, iniciativa y flexibilidad mental. Involucra principalmente áreas de la CPFDL y de la CPFA',
    fuente: cap2,
  },
  'semanticas.area-10': {
    texto:
      'En particular, se ha encontrado que el área 10 (CPFA) se activa de manera significativa ante la categorización visual de objetos',
    fuente: cap2,
  },
  'semanticas.material': {
    texto: 'lámina 3, lápiz, cronómetro y protocolo.',
    fuente: cap4('Material'),
  },
  'semanticas.limite': {
    texto: 'Se dan cinco minutos para que la persona haga las agrupaciones.',
    fuente: cap4('Instrucciones'),
  },
  'semanticas.lamina': {
    texto: 'la lámina 3 –que contiene 30 figuras de animales– se coloca en la mesa',
    fuente: cap4('Instrucciones'),
  },
  'semanticas.consigna': {
    texto:
      'La siguiente tarea consiste en que clasifique (o agrupe) las figuras que ve en esta lámina; usted me dirá el criterio por el que las está clasificando y cuáles figuras pertenecen al grupo elegido. Puede volver a mencionar diversas figuras en clasificaciones diferentes. Haga la mayor cantidad posible de agrupaciones. Yo le indicaré cuando termine su tiempo. Comience',
    fuente: cap4('Instrucciones'),
  },
  'semanticas.cuando-preguntar': {
    texto:
      'En caso de que todavía no termine el tiempo de aplicación y la persona no genere más clasificaciones',
    fuente: cap4('Instrucciones'),
  },
  'semanticas.pregunta': {
    texto: '¿Qué otras clasificaciones (o agrupaciones) puede hacer?',
    fuente: cap4('Instrucciones'),
  },
  'semanticas.edad': {
    texto:
      'Para los niños de 6-7 años no se toma en cuenta el total de categorías abstractas para obtener la puntuación total del área prefrontal anterior.',
    fuente: cap4('Instrucciones'),
  },
  'semanticas.registro': {
    texto:
      'en el protocolo se cuenta con 12 columnas, en cada una de las cuales se anota el criterio de clasificación (p. ej., "mamíferos") y a cada uno de los animales que se mencionan para esa agrupación.',
    fuente: cap4('Registro'),
  },
  'semanticas.concreta': {
    texto:
      'describen características preceptuales o físicas de los animales ("tienen cuatro patas", "son grandes", etc.).',
    fuente: cap4('Calificación, categorías concretas'),
  },
  'semanticas.funcional': {
    texto:
      'describen propiedades activas de los animales ("son peligrosos", "son rápidos", "muerden", "viven en..." etc.).',
    fuente: cap4('Calificación, categorías funcionales'),
  },
  'semanticas.abstracta': {
    texto:
      'definen propiedades semántico-abstractas de los animales (mamíferos, domésticos, marinos, etc.).',
    fuente: cap4('Calificación, categorías abstractas'),
  },
  'semanticas.promedio-por-tipo': {
    texto: 'El promedio de elementos incluidos en cada una de las tres categorías.',
    fuente: cap4('Calificación'),
  },
  'semanticas.promedio': {
    texto: 'El promedio total de elementos incluidos en todas las categorías.',
    fuente: cap4('Calificación'),
  },
  'semanticas.puntos': {
    texto:
      'se otorga un punto si la categoría es Concreta (C), se dan dos si la categoría es Funcional (F) y tres si la categoría es Abstracta (A).',
    fuente: cap4('Calificación, puntuación total'),
  },
  'semanticas.cuadro': {
    texto:
      'Los puntos se otorgan por cada categoría generada y las puntuaciones se anotan en el cuadro de la izquierda. La puntuación total es la suma de los puntos dados a cada categoría generada; la puntuación máxima es 36.',
    fuente: cap4('Calificación, puntuación total'),
  },
  'semanticas.corresponde': {
    texto:
      'En caso de que en una categoría la figura mencionada (animal) no corresponda a la categoría general (p. ej., la categoría fue "Insectos" y mencionó "lagartija"), la figura no se contará para la calificación.',
    fuente: cap4('Calificación'),
  },
  'semanticas.dos': {
    texto: 'Cada categoría debe tener por lo menos dos figuras para que sea tomada en cuenta.',
    fuente: cap4('Calificación'),
  },
  'semanticas.repetida': {
    texto:
      'Cuando una categoría sea repetida, pero contenga diferentes animales, usted deberá contar ambas como una sola categoría y sumará los animales mencionados en las dos.',
    fuente: cap4('Calificación'),
  },
  'semanticas.repetida-ejemplo': {
    texto:
      'Por ejemplo, si la categoría uno fue "Animales grandes" y se incluyó a la jirafa, el león y el caballo; y en la categoría cuatro se mencionó nuevamente el criterio de agrupación de "Animales grandes", pero ahora dijo: venado, burro y ballena, la calificación corresponde a una categoría concreta con seis animales.',
    fuente: cap4('Calificación'),
  },
} as const satisfies Record<`semanticas.${string}`, Cita>
