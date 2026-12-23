import type { Regla } from '../tipos'

export const REGLAS_DE_ORDENAMIENTO = {
  'ordenamiento.material': {
    nombre: 'Material',
    hacer: 'Protocolo y lápiz. No hay lámina ni cronómetro.',
    fallo: 'Dejar el protocolo a la vista: tiene las palabras impresas.',
    cita: 'ordenamiento.material',
    pantalla: 'mesa',
  },
  'ordenamiento.listas': {
    nombre: 'Qué listas le corresponden',
    hacer:
      'No se aplica a los 6 y 7 años. A los 8 y 9, y de 31 a 55 con escolaridad de 4 a 9, solo las listas 1 y 2.',
    fallo: 'Mirar solo la edad y olvidar la escolaridad entre los 31 y los 55.',
    cita: 'ordenamiento.a-quien',
    pantalla: 'quien',
  },
  'ordenamiento.consigna': {
    nombre: 'Consigna literal',
    hacer: 'Decirla antes de leer la lista, con «vocal» en la primera y «consonante» en la segunda.',
    fallo: 'Pedir que las ordene «de la A a la Z» o dar un ejemplo.',
    cita: 'ordenamiento.consigna',
    pantalla: 'consigna',
  },
  'ordenamiento.mismo-orden': {
    nombre: 'Siempre en el mismo orden',
    hacer: 'Leer la lista igual en cada ensayo, como está en el protocolo.',
    fallo: 'Leerla ya ordenada, o cambiar el orden para que no se aburra.',
    cita: 'ordenamiento.mismo-orden',
    pantalla: 'consigna',
  },
  'ordenamiento.cinco-ensayos': {
    nombre: 'Hasta cinco ensayos',
    hacer: 'Repetir la lista hasta que la diga bien, o hasta el quinto ensayo.',
    fallo: 'Hacer siempre los cinco, aunque ya la haya logrado.',
    cita: 'ordenamiento.cinco-ensayos',
    pantalla: 'consigna',
  },
  'ordenamiento.todas': {
    nombre: 'Se sigue aunque falle una lista',
    hacer: 'Pasar a la siguiente lista también si no logró la anterior en cinco ensayos.',
    fallo: 'Terminar la prueba después de una lista no lograda.',
    cita: 'ordenamiento.todas',
    pantalla: 'consigna',
  },
  'ordenamiento.registro': {
    nombre: 'Se anota todo lo que dice',
    hacer: 'Escribir el número de orden de cada palabra, también de las repetidas y las ajenas.',
    fallo: 'Anotar solo las palabras de la lista.',
    cita: 'ordenamiento.registro',
    pantalla: 'registro',
  },
  'ordenamiento.en-blanco': {
    nombre: 'Si pide que se la repitan',
    hacer: 'Dejar el ensayo en blanco y anotar las respuestas en el siguiente.',
    fallo: 'Leerla otra vez y anotar la respuesta en el primer ensayo.',
    cita: 'ordenamiento.en-blanco',
    pantalla: 'registro',
  },
  'ordenamiento.intrusion': {
    nombre: 'Intrusión',
    hacer: 'Contar cada palabra que no está en la lista, la primera vez que aparece.',
    fallo: 'Contarla otra vez como intrusión en los ensayos siguientes.',
    cita: 'ordenamiento.intrusiones',
    pantalla: 'calificacion',
  },
  'ordenamiento.perseveracion': {
    nombre: 'Perseveración',
    hacer: 'Contar la palabra repetida en un mismo ensayo y la intrusión que vuelve en otro.',
    fallo: 'Tomar como perseveración repetir en otro ensayo una palabra de la lista.',
    cita: 'ordenamiento.perseveraciones',
    pantalla: 'calificacion',
  },
  'ordenamiento.orden': {
    nombre: 'Error de orden',
    hacer: 'Contar la palabra que va antes, en el alfabeto, que la anterior que dijo.',
    fallo: 'Contar como error el salto que deja una palabra olvidada.',
    cita: 'ordenamiento.orden',
    pantalla: 'calificacion',
  },
  'ordenamiento.ensayo': {
    nombre: 'La puntuación es el número de ensayo',
    hacer: 'Anotar en qué ensayo la logró. Si no la logró en cinco, un cero.',
    fallo: 'Escribir 5 cuando no la logró: 5 es haberla logrado en el último.',
    cita: 'ordenamiento.ensayo',
    pantalla: 'calificacion',
  },
} as const satisfies Record<`ordenamiento.${string}`, Regla>
