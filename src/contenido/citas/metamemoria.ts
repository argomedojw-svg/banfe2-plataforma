import type { Cita, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Metamemoria',
  parte,
})
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Metamemoria',
}

export const CITAS_DE_METAMEMORIA = {
  'metamemoria.objetivo': {
    texto: 'evaluar el proceso de metamemoria (monitoreo y control metacognitivo).',
    fuente: cap4('Objetivo'),
  },
  'metamemoria.estima': {
    texto:
      'Evalúa la capacidad para desarrollar una estrategia de memoria (control metacognitivo), así como para realizar juicios de predicción de desempeño (juicios metacognitivos) y ajustes entre los juicios de desempeño y el desempeño real (monitoreo metacognitivo).',
    fuente: { obra: 'manual', capitulo: 2, seccion: 'Estructura', parte: 'Metamemoria' },
  },
  'metamemoria.juicios': {
    texto:
      'Se caracteriza por su especificidad de área y sensibilidad para evaluar juicios de desempeño en pacientes con daño frontal.',
    fuente: cap2,
  },
  'metamemoria.material': {
    texto: 'protocolo y lápiz.',
    fuente: cap4('Material'),
  },
  'metamemoria.sin-limite': {
    texto: 'no hay límite de tiempo.',
    fuente: cap4('Tiempo de aplicación'),
  },
  'metamemoria.prueba': {
    texto:
      'esta prueba consiste en memorizar una lista de nueve palabras bisilábicas durante cinco ensayos y compararla con la propia predicción del desempeño del evaluado.',
    fuente: cap4('Instrucciones'),
  },
  'metamemoria.consigna': {
    texto:
      'La siguiente tarea consiste en que le voy a leer una lista de nueve palabras; ¿cuántas palabras cree que pueda aprenderse?',
    fuente: cap4('Instrucciones'),
  },
  'metamemoria.anotar-prediccion': {
    texto: 'Se anota en la línea de predicción el número de palabras que dijo la persona.',
    fuente: cap4('Instrucciones'),
  },
  'metamemoria.decir-total': {
    texto:
      'Cuando la persona termine de decir las palabras que logró aprender, se le menciona el total de palabras que logró memorizar',
    fuente: cap4('Instrucciones'),
  },
  'metamemoria.consigna-2': {
    texto:
      'Ahora, le voy a leer las mismas palabras en el mismo orden, ¿cuántas palabras cree que se pueda aprender?',
    fuente: cap4('Instrucciones'),
  },
  'metamemoria.cinco': {
    texto:
      'Se continúa de esta forma hasta completar los cinco ensayos, aunque se haya aprendido todas las palabras antes de llegar al quinto ensayo.',
    fuente: cap4('Instrucciones'),
  },
  'metamemoria.orden-libre': {
    texto:
      'Si es necesario, se menciona que no es un requisito que se aprenda las palabras en el mismo orden de la lista.',
    fuente: cap4('Instrucciones'),
  },
  'metamemoria.lectura': {
    texto: 'Se leen de forma continua y pausada las nueve palabras.',
    fuente: cap4('Instrucciones'),
  },
  'metamemoria.prediccion': {
    texto:
      'la predicción (número de palabras que la persona dice que se aprenderá) se anota en la parte superior de la columna para registrar las respuestas de cada ensayo.',
    fuente: cap4('Registro'),
  },
  'metamemoria.registro': {
    texto:
      'El evaluador registra cada una de las palabras en el orden en que se van mencionando, así como el número total de palabras referidas por ensayo.',
    fuente: cap4('Registro'),
  },
  'metamemoria.total': {
    texto: 'palabras recordadas correctamente en cada ensayo.',
    fuente: cap4('Calificación, total de palabras'),
  },
  'metamemoria.error': {
    texto:
      'se obtienen mediante la resta del número predicho de palabras y el número de palabras dichas en cada ensayo.',
    fuente: cap4('Calificación, error'),
  },
  'metamemoria.positivos': {
    texto:
      'Los errores positivos resultan de la sobrestimación del número de palabras predichas por el sujeto; por ejemplo, si mencionó que se iba a aprender ocho palabras y sólo se aprendió seis (8-6=2).',
    fuente: cap4('Calificación, error'),
  },
  'metamemoria.negativos': {
    texto:
      'Los errores negativos resultan de la subestimación del aprendizaje; por ejemplo, si predijo que se iba a aprender cinco palabras y se aprendió ocho (5-8= -3).',
    fuente: cap4('Calificación, error'),
  },
  'metamemoria.sin-signo': {
    texto:
      'En este caso, se anota la diferencia (3) omitiendo el signo de menos en la línea correspondiente a ese ensayo.',
    fuente: cap4('Calificación, error'),
  },
  'metamemoria.sumar': {
    texto:
      'Para obtener el total de errores positivos y el total de errores negativos se suma el valor de cada uno de estos errores y se anota en el lugar correspondiente.',
    fuente: cap4('Calificación, error'),
  },
  'metamemoria.total-errores': {
    texto:
      'El total de errores se obtiene sumando el número de errores positivos y negativos obtenidos en los cinco ensayos.',
    fuente: cap4('Calificación, error'),
  },
  'metamemoria.ejemplo': {
    texto:
      'si se obtuvieron -1, -1, 1, 2, 2 de discrepancia entre la predicción y el desempeño en los cinco ensayos, el total de errores negativos es de dos (1 + 1, porque no se toma en cuenta el signo), el total de errores positivos es de cinco (1 + 2 + 2) y el número total de errores es de cinco (dos errores negativos y tres positivos).',
    fuente: cap4('Calificación, error'),
  },
  'metamemoria.intrusiones': {
    texto: 'palabras mencionadas que no pertenecen a la lista.',
    fuente: cap4('Calificación, intrusiones'),
  },
  'metamemoria.perseveraciones': {
    texto:
      'palabras mencionadas más de una vez en un ensayo. En caso de que una intrusión se presente en los demás ensayos entonces la primera vez será una intrusión y las demás se contará como perseveraciones.',
    fuente: cap4('Calificación, perseveraciones'),
  },
} as const satisfies Record<`metamemoria.${string}`, Cita>
