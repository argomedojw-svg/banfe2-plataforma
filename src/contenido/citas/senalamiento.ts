import type { Cita, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Señalamiento autodirigido',
  parte,
})
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Señalamiento autodirigido',
}

export const CITAS_DE_SENALAMIENTO = {
  'senalamiento.objetivo': {
    texto: 'evaluar la capacidad de memoria de trabajo visoespacial en una tarea autodirigida.',
    fuente: cap4('Objetivo'),
  },
  'senalamiento.supraspan': {
    texto:
      'Una de las condiciones de la tarea es que supere por mucho el número de elementos totales que un sujeto puede recordar produciendo un efecto “supraspan”',
    fuente: cap2,
  },
  'senalamiento.estrategia': {
    texto:
      'El sujeto tiene que desarrollar una estrategia de acción y a la vez mantener en su MT las figuras que ya señaló, para no repetir u omitir ninguna',
    fuente: cap2,
  },
  'senalamiento.areas': {
    texto:
      'Involucra áreas prefrontales dorsolaterales (Lamar y Resnick, 2004; Petrides, 1995), principalmente sus porciones ventrales',
    fuente: cap2,
  },
  'senalamiento.material': {
    texto: 'lámina 1, lápiz, cronómetro y protocolo.',
    fuente: cap4('Material'),
  },
  'senalamiento.limite': {
    texto: 'suspender la prueba a los cinco minutos.',
    fuente: cap4('Tiempo de aplicación'),
  },
  'senalamiento.consigna': {
    texto:
      'Ahora, en esta lámina señale con su dedo una figura distinta cada vez. Las figuras que señale no deben estar juntas, debe señalarlas de forma salteada (separada); por ejemplo, si señala esta figura (se señala la ardilla), no puede señalar la que está a su derecha (se indica el avión), ni la que está abajo (se señala el calcetín) o la que está en diagonal (se indica la casa). Debe señalar todas las figuras, pero trate de no repetir ninguna. Avíseme cuando haya terminado',
    fuente: cap4('Instrucciones'),
  },
  'senalamiento.repita': {
    texto:
      'Pida a la persona que repita la instrucción para cerciorarse de que comprendió la tarea. Se pueden repetir las instrucciones de ser necesario.',
    fuente: cap4('Instrucciones'),
  },
  'senalamiento.no-verbalizar': {
    texto:
      'Es importante que trate de que no se verbalicen los señalamientos que se vayan realizando.',
    fuente: cap4('Instrucciones'),
  },
  'senalamiento.registro': {
    texto:
      'en el protocolo se registra con un número (debajo o al lado) el orden en el cual fueron señaladas cada una de las figuras. En caso de indicar la misma figura más de una vez, se anota el número en que fue señalada nuevamente.',
    fuente: cap4('Registro'),
  },
  'senalamiento.tiempo': {
    texto: 'tiempo en segundos empleado para terminar de señalar las figuras de la lámina.',
    fuente: cap4('Calificación'),
  },
  'senalamiento.perseveraciones': {
    texto:
      'figuras señaladas más de una vez. Se marca la figura con el número que le corresponde y se contará como una perseveración.',
    fuente: cap4('Calificación'),
  },
  'senalamiento.omisiones': {
    texto: 'figuras no señaladas.',
    fuente: cap4('Calificación'),
  },
  'senalamiento.aciertos': {
    texto:
      'el total de aciertos será el número de figuras señaladas de manera no contigua y que no hayan sido perseveradas.',
    fuente: cap4('Calificación'),
  },
  'senalamiento.contigua': {
    texto:
      'Si en un inicio la persona señala dos figuras contiguas, la segunda no se considerará como acierto.',
    fuente: cap4('Calificación'),
  },
  'senalamiento.desde-12': {
    texto:
      'A partir de 12 figuras señaladas, sean correctas o no, se podrá contar como acierto una figura señalada que esté contigua a la figura previa.',
    fuente: cap4('Calificación'),
  },
  'senalamiento.ejemplo-14': {
    texto:
      'La figura 14 está junto a la 13; sin embargo, este señalamiento sí se considera como acierto, ya que la persona ha hecho más de 12 señalamientos (sean correctos o no).',
    fuente: cap4('Ejemplo de calificación'),
  },
  'senalamiento.ejemplo-total': {
    texto:
      'Las figuras 15 y 16 ya habían sido señaladas previamente, por lo que se cuentan como dos perseveraciones. En este ejemplo, hay un total de 13 aciertos, dos perseveraciones y 11 omisiones.',
    fuente: cap4('Ejemplo de calificación'),
  },
} as const satisfies Record<`senalamiento.${string}`, Cita>
