import type { Cita, Fuente } from '../tipos'

const enLa = (forma: 'A' | 'B') => (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: `Efecto Stroop Forma ${forma}`,
  parte,
})
const formaA = enLa('A')
const formaB = enLa('B')
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Efecto Stroop',
}

export const CITAS_DE_STROOP_A = {
  'stroop-a.objetivo': {
    texto: 'evalúa la capacidad para inhibir una respuesta altamente automatizada.',
    fuente: formaA('Objetivo'),
  },
  'stroop-a.areas': {
    texto:
      'Evalúa la capacidad del sujeto para inhibir una respuesta automática y seleccionar una respuesta con base en un criterio arbitrario. Involucra principalmente áreas frontomediales, en particular, la corteza anterior del cíngulo',
    fuente: cap2,
  },
  'stroop-a.neutral': {
    texto:
      'En la condición neutral, el sujeto sólo tiene que leer la palabra impresa; en esta condición, la palabra corresponde al color en que está impresa, provocando un efecto de relación palabra-color.',
    fuente: cap2,
  },
  'stroop-a.conflicto': {
    texto:
      'En la condición conflictiva, se le pide al sujeto que mencione el color en que la palabra está impresa; en esta condición, la palabra expresa un color distinto al color en que está impresa, creando una situación conflictiva.',
    fuente: cap2,
  },
  'stroop-a.material': {
    texto: 'lámina 4, lápiz, cronómetro y protocolo.',
    fuente: formaA('Material'),
  },
  'stroop-a.limite': {
    texto: 'máximo cinco minutos.',
    fuente: formaA('Tiempo de aplicación'),
  },
  'stroop-a.lamina': {
    texto:
      'la lámina 4 contiene 14 columnas con palabras impresas en diferentes colores (rojo, azul, verde, rosa, café y negro).',
    fuente: formaA('Instrucciones'),
  },
  'stroop-a.consigna': {
    texto:
      'Ahora, lo que tiene que hacer es leer en voz alta cada palabra, columna por columna, iniciando en la parte superior y continuando con las de abajo (señalar ambas filas), Cuando vea una palabra subrayada, tiene que mencionar el color con el que esa palabra está pintada y no lo que está escrito. ¿Está preparado? Comience',
    fuente: formaA('Instrucciones'),
  },
  'stroop-a.edad': {
    texto: 'No aplicar a niños de 6-7 años.',
    fuente: formaA('Instrucciones'),
  },
  'stroop-a.clave': {
    texto:
      'en el protocolo se encuentran anotadas las palabras correspondientes a la lámina 4 y en color se marca la respuesta correcta que corresponde a la palabra subrayada de la lámina.',
    fuente: formaA('Registro'),
  },
  'stroop-a.registro': {
    texto:
      'Se puede registrar una X cuando la respuesta no corresponda a la palabra indicada en el protocolo y una palomita cuando sea un acierto.',
    fuente: formaA('Registro'),
  },
  'stroop-a.empieza': {
    texto: 'El tiempo empieza a correr desde que se dice a la persona que comience.',
    fuente: formaA('Registro'),
  },
  'stroop-a.stroop': {
    texto: 'cuando se dice la palabra subrayada en lugar del color.',
    fuente: formaA('Calificación'),
  },
  'stroop-a.mal-el-color': {
    texto: 'Cuando se denomina mal el color.',
    fuente: cap2,
  },
  'stroop-a.no-stroop': {
    texto: 'Cuando leyó incorrectamente la palabra no subrayada.',
    fuente: formaA('Calificación'),
  },
  'stroop-a.parcial': {
    texto:
      'Si hay una equivocación parcial, se califica como error Stroop o no Stroop, por ejemplo: "ro-verde". El sujeto iba a decir rojo, aunque luego haya rectificado.',
    fuente: formaA('Calificación'),
  },
  'stroop-a.tiempo': {
    texto: 'Tiempo en segundos empleados en completar la prueba.',
    fuente: formaA('Calificación'),
  },
  'stroop-a.aciertos': {
    texto: 'Palabras leídas correctamente. La puntuación máxima posible es 84.',
    fuente: formaA('Calificación'),
  },
} as const satisfies Record<`stroop-a.${string}`, Cita>

export const CITAS_DE_STROOP_B = {
  'stroop-b.dos-formas': {
    texto:
      'En la segunda versión, Stroop-B, el evaluador va señalando las columnas de palabras que están impresas en color y le pide al sujeto que lea lo que está escrito, pero cuando el evaluador diga la palabra "color", el sujeto debe denominar el color en que están impresas las palabras y no lo que está escrito.',
    fuente: cap2,
  },
  'stroop-b.objetivo': {
    texto: 'evalúa la capacidad para inhibir una respuesta altamente automatizada.',
    fuente: formaB('Objetivo'),
  },
  'stroop-b.material': {
    texto: 'lámina 5, lápiz, cronómetro y protocolo de aplicación.',
    fuente: formaB('Material'),
  },
  'stroop-b.limite': {
    texto: 'suspender la prueba a los cinco minutos.',
    fuente: formaB('Tiempo de aplicación'),
  },
  'stroop-b.consigna': {
    texto:
      "A continuación, leerá en voz alta cada palabra columna por columna. Iniciará con las columnas de la parte superior (señalar la fila de arriba) y luego con las de abajo (señalar la parte inferior). Cuando yo señale una columna con mi dedo y diga 'leer', usted deberá leer cada palabra de la columna, pero cuando le diga 'color', debe mencionar en toda esa columna el color con el que están escritas las palabras, y así iremos alternando cada columna hasta terminar la prueba. ¿Preparado? Comience",
    fuente: formaB('Instrucciones'),
  },
  'stroop-b.indicar': {
    texto:
      'Antes que la persona comience a leer la segunda columna, se le señala esta columna y se le dice "color".',
    fuente: formaB('Instrucciones'),
  },
  'stroop-b.alternar': {
    texto:
      'En la cuarta columna se vuelve a indicar que se diga el color en que están escritas todas las palabras de la columna; de este modo se van alternando cada una de las columnas hasta terminar la prueba.',
    fuente: formaB('Instrucciones'),
  },
  'stroop-b.edad': {
    texto: 'No aplicar a niños de 6-7 años.',
    fuente: formaB('Instrucciones'),
  },
  'stroop-b.clave': {
    texto:
      'en el protocolo se encuentran marcadas en negro las columnas en donde el evaluador debe mencionar "leer" y en color las palabras de las columnas que el evaluador debe señalar con su dedo y mencionar "color".',
    fuente: formaB('Registro'),
  },
  'stroop-b.registro': {
    texto:
      'En el espacio correspondiente se anota la respuesta. Se apunta también el tiempo para completar la prueba.',
    fuente: formaB('Registro'),
  },
  'stroop-b.stroop': {
    texto:
      'cuando no mencionó el color en que está escrita la palabra en una columna donde se le indicó mencionar el color.',
    fuente: formaB('Calificación'),
  },
  'stroop-b.no-stroop': {
    texto:
      'Cuando no leyó correctamente alguna palabra en una columna que debía leer normalmente.',
    fuente: formaB('Calificación'),
  },
  'stroop-b.parcial': {
    texto:
      'Si se equivoca parcialmente, se cuenta como error Stroop o no Stroop, por ejemplo: "ro-verde"; iba a decir rojo, aunque luego haya rectificado.',
    fuente: formaB('Calificación'),
  },
  'stroop-b.tiempo': {
    texto: 'tiempo en segundos que tarda la persona en completar la prueba.',
    fuente: formaB('Calificación'),
  },
  'stroop-b.aciertos': {
    texto: 'palabras leídas correctamente. La puntuación máxima posible es 84.',
    fuente: formaB('Calificación'),
  },
} as const satisfies Record<`stroop-b.${string}`, Cita>
