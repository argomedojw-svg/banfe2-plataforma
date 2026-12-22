import type { Cita, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Clasificación de cartas',
  parte,
})
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Clasificación de cartas',
}

export const CITAS_DE_CARTAS = {
  'cartas.hipotesis': {
    texto: 'Capacidad para generar hipótesis de clasificación.',
    fuente: cap4('Objetivo'),
  },
  'cartas.inhibir': {
    texto:
      'Capacidad para inhibir una respuesta equivocada y evitar la tendencia a utilizarla de forma repetitiva (flexibilidad mental).',
    fuente: cap4('Objetivo'),
  },
  'cartas.mantener': {
    texto: 'Capacidad para mantener una conducta en relación con reforzamiento positivo.',
    fuente: cap4('Objetivo'),
  },
  'cartas.wisconsin': {
    texto:
      'La prueba de clasificación de cartas se basa en la prueba Wisconsin Card Sorting Test y evalúa la capacidad de flexibilidad mental, muy directamente relacionada con la CPFDL',
    fuente: cap2,
  },
  'cartas.figuras-cap2': {
    texto:
      'Consiste en una base de cuatro cartas que tienen cuatro figuras geométricas diferentes (círculo, cruz, estrella y triángulo)',
    fuente: cap2,
  },
  'cartas.figuras-cap4': {
    texto:
      'contienen diversas figuras (cuadrado, octágono, rombo, trapecio) de distintos colores y números.',
    fuente: cap4('Instrucciones'),
  },
  'cartas.material': {
    texto: 'lámina 2, grupo de 64 cartas de respuesta, lápiz, protocolo y cronómetro.',
    fuente: cap4('Material'),
  },
  'cartas.tiempo': {
    texto: 'suspender después de 10 minutos.',
    fuente: cap4('Tiempo de aplicación'),
  },
  'cartas.colocar': {
    texto:
      'Se coloca frente al examinado la lámina 2 junto con el grupo de cartas de respuesta y se le dice la siguiente instrucción:',
    fuente: cap4('Instrucciones'),
  },
  'cartas.consigna': {
    texto:
      'En esta tarea lo que tiene que hacer es tomar cada una de las cartas (señalar el grupo de 64 cartas) empezando por la de arriba, y debe colocarlas frente a alguna de éstas (señalar las cartas base de la lámina 2), según como crea que se relacionan o deban clasificarse. Los criterios de clasificación irán cambiando conforme avance la prueba. Si la carta que colocó es correcta, no diré nada, pero si es incorrecta, yo le diré “incorrecto”, entonces deja ahí la carta, toma la siguiente y trata de colocarla en el lugar adecuado. ¿Listo? Comience',
    fuente: cap4('Instrucciones'),
  },
  'cartas.respuesta': {
    texto:
      'Si la carta que colocó es correcta, no diré nada, pero si es incorrecta, yo le diré “incorrecto”',
    fuente: cap4('Instrucciones'),
  },
  'cartas.incorrecto': { texto: 'incorrecto', fuente: cap4('Instrucciones') },
  'cartas.refuerzo': {
    texto:
      'En ocasiones, algunas personas necesitan que se les diga “correcto” (sí, bien, etc.) para continuar con la tarea, lo cual se puede hacer, pero es importante evitar al máximo el reforzamiento positivo de las clasificaciones correctas.',
    fuente: cap4('Instrucciones'),
  },
  'cartas.no-mover': {
    texto:
      'Cada carta que se coloque frente a las “cartas de base” no se puede mover de su sitio. Las cartas siguientes deben colocarse encima de las anteriores.',
    fuente: cap4('Instrucciones'),
  },
  'cartas.secuencia': {
    texto:
      'La primera secuencia de clasificación es 1. Color (C); cuando se complete la primera categoría se pasa a 2. Forma (F), seguida de 3. Número (N), 4. Forma (F), 5. Número (N) y 6. Color (C).',
    fuente: cap4('Instrucciones'),
  },
  'cartas.cambio': {
    texto:
      'El evaluador cambiará este criterio cuando se produzcan 10 clasificaciones correctas, ya sea de forma continua o interrumpida.',
    fuente: cap4('Instrucciones'),
  },
  'cartas.no-avisar': {
    texto:
      'Es importante no notificar del cambio de clasificación, ya que el cambio debe estar implícito en la retroalimentación proporcionada.',
    fuente: cap4('Instrucciones'),
  },
  'cartas.circulo': {
    texto:
      'Sólo se encierra en un círculo el criterio de clasificación en la primera fila de la serie de los 10 posibles aciertos esperados.',
    fuente: cap4('Registro'),
  },
  'cartas.siguiente-circulo': {
    texto:
      'Cuando se llegue a 10 aciertos, consecutivos o no, el evaluador encierra en un círculo la inicial del siguiente criterio de la secuencia establecida por la prueba.',
    fuente: cap4('Registro'),
  },
  'cartas.diagonal': {
    texto: 'La diagonal hacia la derecha indica que el criterio utilizado fue correcto.',
    fuente: cap4('Registro'),
  },
  'cartas.subrayado': {
    texto:
      'La línea de subrayado señala que además del criterio correcto, éste coincidió con otro criterio que el evaluado también puede considerar como correcto.',
    fuente: cap4('Registro'),
  },
  'cartas.equis': {
    texto: 'La “X” indica que uno o más criterios utilizados son incorrectos.',
    fuente: cap4('Registro'),
  },
  'cartas.no-preguntar': {
    texto:
      'Es importante No preguntar cuál criterio se está utilizando; en vez de ello, se tachan con una X ambos criterios.',
    fuente: cap4('Registro'),
  },
  'cartas.numerar': {
    texto:
      'Es recomendable numerar los aciertos a la derecha de cada fila hasta llegar a 10, para producir el cambio de principio de clasificación, ya que en un número importante de casos no se producen de forma consecutiva y es difícil para el evaluador con poca experiencia contarlos mentalmente.',
    fuente: cap4('Registro'),
  },
  'cartas.minutos': {
    texto:
      'Finalmente, se registra el tiempo total en minutos y segundos que toma el completar la prueba.',
    fuente: cap4('Registro'),
  },
  'cartas.acierto': {
    texto:
      'correspondencia entre el principio de clasificación establecido por la prueba y el criterio de clasificación del sujeto.',
    fuente: cap4('Calificación'),
  },
  'cartas.acierto-doble': {
    texto:
      'Cuando coincide un criterio correcto más una categoría adicional, se traza una línea por debajo de este otro criterio, pero se toma como acierto la clasificación correcta.',
    fuente: cap4('Calificación'),
  },
  'cartas.otro': {
    texto:
      'Se registra con una X en esta opción cuando el evaluador no puede establecer qué criterio utilizó el sujeto para clasificar esa carta en particular (la carta no coincide en forma, ni en color, ni en número).',
    fuente: cap4('Calificación'),
  },
  'cartas.otro-error': {
    texto: 'Cuando se haya marcado la opción “otro”, se califica como error.',
    fuente: cap4('Calificación'),
  },
  'cartas.un-error': {
    texto:
      'Cuando coinciden más de dos criterios equivocados, se marcan ambos criterios, pero sólo se cuenta como un error:',
    fuente: cap4('Calificación'),
  },
  'cartas.error-normal': {
    texto:
      'La no-correspondencia del criterio de clasificación del sujeto con el criterio del evaluador indicado por la secuencia establecida por la prueba.',
    fuente: { obra: 'manual', capitulo: 2, seccion: 'Tabla 2-2', parte: 'Error normal' },
  },
  'cartas.perseveracion': {
    texto:
      'ocurren cuando la colocación de la carta inmediata-posterior a un error corresponde al mismo criterio equivocado.',
    fuente: cap4('Calificación'),
  },
  'cartas.diferida': {
    texto:
      'se produce cuando se utiliza el mismo criterio equivocado elegido en alguno de los cuatro intentos anteriores, sin considerar el principio de clasificación que antecede inmediatamente (en cuyo caso sería perseveración).',
    fuente: cap4('Calificación'),
  },
  'cartas.cinco': {
    texto:
      'Cuando un error ocurre cinco selecciones después de un error similar, ya no se considera una perseveración diferida.',
    fuente: cap4('Calificación'),
  },
  'cartas.mantenimiento': {
    texto:
      'Los errores de mantenimiento ocurren cuando después de por lo menos tres aciertos consecutivos no se mantiene el principio de clasificación y se cambia por otro criterio.',
    fuente: cap4('Calificación'),
  },
  'cartas.elegir': {
    texto: 'se debe elegir un tipo de error para la calificación final.',
    fuente: cap4('Calificación'),
  },
} as const satisfies Record<string, Cita>
