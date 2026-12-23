import type { Regla } from '../tipos'

export const REGLAS_DE_VISOESPACIAL = {
  'visoespacial.material': {
    nombre: 'Lámina 1, no la 3',
    hacer: 'Lámina 1, lápiz y protocolo. No se toma el tiempo.',
    fallo: 'Poner la lámina 3, como dice por error una frase del manual.',
    cita: 'visoespacial.material',
    pantalla: 'mesa',
  },
  'visoespacial.consigna': {
    nombre: 'Consigna literal',
    hacer: 'Decirla completa, con «no debe hablar en ningún momento».',
    fallo: 'Olvidar que la persona no puede hablar.',
    cita: 'visoespacial.consigna',
    pantalla: 'consigna',
  },
  'visoespacial.registro': {
    nombre: 'Un número por figura',
    hacer: 'Escribir en qué lugar señaló cada figura, en la columna de ese ensayo.',
    fallo: 'Poner solo una marca de «bien» o «mal».',
    cita: 'visoespacial.registro',
    pantalla: 'registro',
  },
  'visoespacial.segundo-ensayo': {
    nombre: 'El segundo ensayo, solo si falla',
    hacer: 'Si acierta a la primera, pasar al nivel siguiente. Si falla, dar el segundo ensayo.',
    fallo: 'Hacer siempre los dos ensayos.',
    cita: 'visoespacial.segundo-ensayo',
    pantalla: 'consigna',
  },
  'visoespacial.termina': {
    nombre: 'Dos fallos seguidos: se termina',
    hacer: 'Terminar la prueba si falla los dos ensayos de un nivel.',
    fallo: 'Pasar al nivel siguiente «por si acaso».',
    cita: 'visoespacial.termina',
    pantalla: 'consigna',
  },
  'visoespacial.orden': {
    nombre: 'Error de orden',
    hacer: 'Contar cada figura cuyo número no coincide con el impreso.',
    fallo: 'Contar un solo error cuando cambia dos figuras de lugar.',
    cita: 'visoespacial.orden',
    pantalla: 'calificacion',
  },
  'visoespacial.sustitucion': {
    nombre: 'Error de sustitución',
    hacer: 'Contar cada figura señalada que no está en la secuencia.',
    fallo: 'Contarla como error de orden.',
    cita: 'visoespacial.sustitucion',
    pantalla: 'calificacion',
  },
  'visoespacial.perseveracion': {
    nombre: 'Perseveración',
    hacer: 'Contar cada vez que repite una figura en el mismo ensayo, sea o no de la secuencia.',
    fallo: 'Contar como perseveración repetir en el segundo ensayo lo que hizo en el primero.',
    cita: 'visoespacial.perseveracion',
    pantalla: 'calificacion',
  },
  'visoespacial.maxima': {
    nombre: 'Secuencia máxima',
    hacer: 'Anotar el nivel más alto que reprodujo sin fallos, de 0 a 4.',
    fallo: 'Anotar el número de figuras, o el nivel en el que se terminó.',
    cita: 'visoespacial.maxima',
    pantalla: 'calificacion',
  },
  'visoespacial.totales': {
    nombre: 'Se suman todos los ensayos',
    hacer: 'Sumar los errores de cada ensayo, también los del nivel que no logró.',
    fallo: 'Contar solo los errores del último ensayo.',
    cita: 'visoespacial.totales',
    pantalla: 'calificacion',
  },
} as const satisfies Record<`visoespacial.${string}`, Regla>
