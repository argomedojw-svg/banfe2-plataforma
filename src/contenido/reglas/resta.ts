import type { Regla } from '../tipos'

export const REGLAS_DE_RESTA = {
  'resta.material': {
    nombre: 'Material',
    hacer: 'Protocolo, lápiz y cronómetro. No hay lámina: todo se dice de palabra.',
    fallo: 'Dejar a la vista el protocolo, que trae impresa la serie completa.',
    cita: 'resta.material',
    pantalla: 'mesa',
  },
  'resta.tareas': {
    nombre: 'Qué tareas se aplican',
    hacer: 'La A, 40 menos 3, desde los 8 años. La B, 100 menos 7, desde los 10.',
    fallo: 'Pasar la tarea B a los 8 o 9 años porque la A salió bien.',
    cita: 'resta.tareas',
    pantalla: 'quien',
  },
  'resta.consigna': {
    nombre: 'Consigna literal',
    hacer: 'Decirla completa, con «hasta que yo le diga». «Comience» pone en marcha el reloj.',
    fallo: 'Hacer la primera resta de ejemplo: «40 menos 3, 37…».',
    cita: 'resta.consigna',
    pantalla: 'consigna',
  },
  'resta.dedos': {
    nombre: 'Sin dedos ni otros apoyos',
    hacer: 'Procurar que reste mentalmente: ni dedos, ni papel, ni marcas en la mesa.',
    fallo: 'Verlo y callar porque las respuestas son correctas.',
    cita: 'resta.dedos',
    pantalla: 'consigna',
  },
  'resta.registro': {
    nombre: 'Se anota cada número',
    hacer: 'Escribir cada respuesta como la dice, también las equivocadas.',
    fallo: 'Poner solo una X en el error: sin el número no se puede calificar el siguiente.',
    cita: 'resta.registro',
    pantalla: 'registro',
  },
  'resta.inicio': {
    nombre: 'El 40 y el 100 no se anotan',
    hacer: 'Si empieza diciendo el número de partida, dejarlo sin registrar.',
    fallo: 'Escribirlo en la primera casilla y correr todas las demás.',
    cita: 'resta.inicio',
    pantalla: 'registro',
  },
  'resta.anterior': {
    nombre: 'Cada una contra la anterior',
    hacer: 'Restar 3 (o 7) a la respuesta anterior, sea correcta o no, y ver si coincide.',
    fallo: 'Comparar con la serie impresa: después de un error parecerían todas malas.',
    cita: 'resta.errores',
    pantalla: 'calificacion',
  },
  'resta.vacias': {
    nombre: 'Una casilla vacía no es un error',
    hacer: 'Contar como errores solo las respuestas que dio y no correspondían.',
    fallo: 'Sacar los errores restando los aciertos del máximo.',
    cita: 'resta.errores',
    pantalla: 'calificacion',
  },
  'resta.tiempo': {
    nombre: 'Tiempo en segundos',
    hacer: 'Medir cada tarea desde «Comience» hasta la última resta, y anotarla en segundos.',
    fallo: 'Escribir 124 al leer 1:24 en el cronómetro.',
    cita: 'resta.tiempo',
    pantalla: 'registro',
  },
  'resta.limite': {
    nombre: 'Cinco minutos por tarea',
    hacer: 'Suspender cada tarea a los cinco minutos. El reloj vuelve a cero en la siguiente.',
    fallo: 'Contar cinco minutos para las dos juntas.',
    cita: 'resta.limite',
    pantalla: 'quien',
  },
} as const satisfies Record<`resta.${string}`, Regla>
