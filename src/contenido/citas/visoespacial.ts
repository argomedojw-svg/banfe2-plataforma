import type { Cita, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Memoria de trabajo visoespacial',
  parte,
})
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Memoria de trabajo visoespacial',
}

export const CITAS_DE_VISOESPACIAL = {
  'visoespacial.objetivo': {
    texto:
      'evaluar la capacidad de la memoria de trabajo visoespacial para una secuencia específica de figuras.',
    fuente: cap4('Objetivo'),
  },
  'visoespacial.corsi': {
    texto:
      'Se basa en la prueba de Cubos de Corsi (Lezak, 1994), pero introduce la variante propuesta por Goldman-Rakic (1998) y Petrides (2000) de señalar figuras que representan objetos reales.',
    fuente: cap2,
  },
  'visoespacial.que-evalua': {
    texto:
      'Evalúa la capacidad para mantener la identidad de objetos situados en un orden y espacio específicos, para que posteriormente el sujeto señale las figuras en el mismo orden en que fueron presentados.',
    fuente: cap2,
  },
  'visoespacial.cuatro-a-nueve': {
    texto:
      'el evaluador señala un número de figuras (de 4 a 9); al finalizar, el sujeto tiene que señalar en el mismo orden las mismas figuras señaladas por el evaluador.',
    fuente: cap2,
  },
  'visoespacial.material': {
    texto: 'lámina 1, lápiz y protocolo.',
    fuente: cap4('Material'),
  },
  'visoespacial.sin-limite': {
    texto: 'no hay tiempo límite.',
    fuente: cap4('Tiempo de aplicación'),
  },
  'visoespacial.consigna': {
    texto:
      'Ahora, voy a señalar con mi dedo algunas figuras en un orden preciso. Cuando termine, usted deberá señalar las figuras en el mismo orden que yo las señalé; no debe hablar en ningún momento. ¿Listo? Comience',
    fuente: cap4('Instrucciones'),
  },
  'visoespacial.listas': {
    texto:
      'La tarea consta de cuatro listas que van incrementando el número de figuras, de cuatro a siete elementos. En el protocolo se encuentra anotado el orden de las figuras en cada lista.',
    fuente: cap4('Instrucciones'),
  },
  'visoespacial.segundo-ensayo': {
    texto:
      'Si se señala la secuencia correcta en el primer ensayo, se pasa directamente al siguiente nivel; el segundo ensayo se aplica únicamente en caso de cometer alguna falla al señalar las figuras en el primer ensayo.',
    fuente: cap4('Instrucciones'),
  },
  'visoespacial.termina': {
    texto:
      'Si falla en señalar la secuencia correcta en los dos ensayos, se termina la prueba.',
    fuente: cap4('Instrucciones'),
  },
  'visoespacial.registro': {
    texto:
      'en el protocolo se anota con un número el orden preciso en que se señaló cada figura en cada ensayo.',
    fuente: cap4('Registro'),
  },
  'visoespacial.orden': {
    texto:
      'cuando se señala una figura en el orden que no le corresponde de acuerdo con la secuencia original.',
    fuente: cap4('Calificación'),
  },
  'visoespacial.sustitucion': {
    texto: 'cuando se señala una figura que no pertenece a la secuencia original.',
    fuente: cap4('Calificación'),
  },
  'visoespacial.perseveracion': {
    texto:
      'cuando una figura se señala más de una vez en un ensayo, ya sea una figura correcta o una sustitución.',
    fuente: cap4('Calificación'),
  },
  'visoespacial.maxima': {
    texto:
      'corresponde al nivel máximo señalado. En caso de que se suspenda la prueba por dos ensayos consecutivos señalados de manera incorrecta, la secuencia máxima corresponderá al nivel máximo señalado correctamente. El nivel máximo posible es cuatro.',
    fuente: cap4('Calificación'),
  },
  'visoespacial.totales': {
    texto:
      'Para obtener el total de errores de orden, de sustitución y perseveraciones se suman las puntuaciones de cada ensayo.',
    fuente: cap4('Calificación'),
  },
} as const satisfies Record<`visoespacial.${string}`, Cita>
