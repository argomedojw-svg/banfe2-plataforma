import type { Regla } from '../tipos'

export const REGLAS_DE_FLUIDEZ = {
  'fluidez.material': {
    nombre: 'Material',
    hacer: 'Protocolo, lápiz y cronómetro. No lleva lámina.',
    fallo: 'Empezar sin el cronómetro a mano: aquí un segundo es una palabra.',
    cita: 'fluidez.material',
    pantalla: 'mesa',
  },
  'fluidez.limite': {
    nombre: 'Un minuto',
    hacer: 'Detener a la persona al minuto. Lo que diga después no cuenta.',
    fallo: 'Dejarle acabar la idea y anotar dos o tres verbos de más.',
    cita: 'fluidez.limite',
    pantalla: 'quien',
  },
  'fluidez.consigna': {
    nombre: 'Consigna literal',
    hacer: 'Pedir verbos, todos los que pueda, en un minuto y en infinitivo.',
    fallo: 'Olvidar «en infinitivo»: después no sabrás cómo contar «cantando».',
    cita: 'fluidez.consigna',
    pantalla: 'consigna',
  },
  'fluidez.registro': {
    nombre: 'Una línea por palabra',
    hacer: 'Escribir todo lo que dice, en orden, también lo que no es verbo y lo que repite.',
    fallo: 'Ir haciendo palotes: sin las palabras no se ven las repeticiones.',
    cita: 'fluidez.registro',
    pantalla: 'registro',
  },
  'fluidez.aciertos': {
    nombre: 'Aciertos',
    hacer: 'Contar los verbos distintos, sin intrusiones ni perseveraciones.',
    fallo: 'Tomar el número de la última línea escrita.',
    cita: 'fluidez.aciertos',
    pantalla: 'calificacion',
  },
  'fluidez.contexto': {
    nombre: 'De 6 a 9 años, con contexto o conjugados',
    hacer: 'Contar como acierto «hacer la tarea», «comiendo» o «me baño».',
    fallo: 'Exigir el infinitivo a esa edad, o aceptar lo mismo a los 10.',
    cita: 'fluidez.contexto',
    pantalla: 'calificacion',
  },
  'fluidez.intrusiones': {
    nombre: 'Intrusiones',
    hacer: 'Contar aparte lo que no es un verbo: sustantivos, pronombres, adverbios.',
    fallo: 'Aceptar «pelota» porque quiso decir jugar.',
    cita: 'fluidez.intrusiones',
    pantalla: 'calificacion',
  },
  'fluidez.perseveraciones': {
    nombre: 'Perseveraciones',
    hacer: 'Contar cada vez que vuelve a un verbo que ya dijo. La primera es un acierto.',
    fallo: 'Anular también la primera, o llamar repetición a un verbo parecido.',
    cita: 'fluidez.perseveraciones',
    pantalla: 'calificacion',
  },
} as const satisfies Record<`fluidez.${string}`, Regla>
