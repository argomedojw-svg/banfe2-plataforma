import type { Cita, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Fluidez verbal',
  parte,
})
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Fluidez verbal',
}

export const CITAS_DE_FLUIDEZ = {
  'fluidez.objetivo': {
    texto: 'evaluar la capacidad de fluidez verbal.',
    fuente: cap4('Objetivo'),
  },
  'fluidez.evalua': {
    texto:
      'Evalúa la capacidad para seleccionar y producir de forma eficiente y en un tiempo límite la mayor cantidad de verbos (acciones) posibles.',
    fuente: cap2,
  },
  'fluidez.broca': {
    texto:
      'Requiere de la activación de áreas dorso-laterales izquierdas, particularmente el área de Broca',
    fuente: cap2,
  },
  'fluidez.sensibilidad': {
    texto:
      'Diversos estudios han reportado mayor especificidad y sensibilidad de esta prueba a las alteraciones frontales izquierdas',
    fuente: cap2,
  },
  'fluidez.ninos': {
    texto: 'Se han encontrado activaciones similares en niños de siete años en adelante',
    fuente: cap2,
  },
  'fluidez.material': {
    texto: 'protocolo, lápiz y cronómetro.',
    fuente: cap4('Material'),
  },
  'fluidez.limite': {
    texto: 'la prueba considera la capacidad de generar verbos en un tiempo límite.',
    fuente: cap4('Instrucciones'),
  },
  'fluidez.consigna': {
    texto:
      'Ahora, lo que hará es mencionar la mayor cantidad de verbos (o acciones) que pueda en un minuto; los debe decir en infinitivo (se puede dar ejemplos como jugar o correr). Comience',
    fuente: cap4('Instrucciones'),
  },
  'fluidez.registro': {
    texto: 'en el protocolo se registra el número de verbos, las perseveraciones y las intrusiones.',
    fuente: cap4('Registro'),
  },
  'fluidez.aciertos': {
    texto:
      'total de verbos correctamente mencionados, sin incluir intrusiones ni perseveraciones.',
    fuente: cap4('Calificación, aciertos'),
  },
  'fluidez.contexto': {
    texto:
      'En los niños de 6 a 9 años se consideran como aciertos los verbos (acciones) mencionados dentro de un contexto, por ejemplo: ayudar en los quehaceres, hacer la tarea, andar en bicicleta, correr en el parque, etc., o conjugaciones de verbos, por ejemplo: comiendo, bailando, jugando, o me baño, me peino, etc.',
    fuente: cap4('Calificación, aciertos'),
  },
  'fluidez.intrusiones': {
    texto: 'palabras que no sean verbos (sustantivos, pronombres, adverbios, etc.).',
    fuente: cap4('Calificación, intrusiones'),
  },
  'fluidez.perseveraciones': {
    texto: 'mencionar dos o más veces un mismo verbo.',
    fuente: cap4('Calificación, perseveraciones'),
  },
} as const satisfies Record<`fluidez.${string}`, Cita>
