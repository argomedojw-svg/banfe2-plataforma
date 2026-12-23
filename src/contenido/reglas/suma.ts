import type { Regla } from '../tipos'

export const REGLAS_DE_SUMA = {
  'suma.material': {
    nombre: 'Material',
    hacer: 'Protocolo, lápiz y cronómetro. No hay lámina: todo se dice de palabra.',
    fallo: 'Dejar a la vista el protocolo, que trae impresas las 20 respuestas.',
    cita: 'suma.material',
    pantalla: 'mesa',
  },
  'suma.edad': {
    nombre: 'Desde los 8 años',
    hacer: 'Aplicarla a partir de los ocho años.',
    fallo: 'Esperar a los 10, como en la tarea B de la resta.',
    cita: 'suma.edad',
    pantalla: 'quien',
  },
  'suma.consigna': {
    nombre: 'Consigna literal',
    hacer: 'Decirla completa, con «yo le diré cuándo parar». «Comience» pone en marcha el reloj.',
    fallo: 'Decir «hasta 100»: le pondrías una meta que la prueba no da.',
    cita: 'suma.consigna',
    pantalla: 'consigna',
  },
  'suma.dedos': {
    nombre: 'Sin dedos ni otros apoyos',
    hacer: 'Procurar que sume mentalmente: ni dedos, ni papel, ni marcas en la mesa.',
    fallo: 'Verlo y callar porque las respuestas son correctas.',
    cita: 'suma.dedos',
    pantalla: 'consigna',
  },
  'suma.parar': {
    nombre: 'Decirle cuándo parar',
    hacer: 'Avisar en la respuesta 20. Si no se ha equivocado, es el 101.',
    fallo: 'Quedarse esperando: la persona sigue sumando, porque le dijiste que avisarías.',
    cita: 'suma.parar',
    pantalla: 'consigna',
  },
  'suma.registro': {
    nombre: 'Se anota cada número',
    hacer: 'Escribir cada respuesta como la dice, también las equivocadas.',
    fallo: 'Poner solo una X en el error: sin el número no se puede calificar el siguiente.',
    cita: 'suma.registro',
    pantalla: 'registro',
  },
  'suma.inicio': {
    nombre: 'El «uno» no se anota',
    hacer: 'Si empieza diciendo «uno», dejarlo sin registrar.',
    fallo: 'Escribirlo en la primera casilla y quedarse sin sitio para la última.',
    cita: 'suma.inicio',
    pantalla: 'registro',
  },
  'suma.anterior': {
    nombre: 'Cada una contra la anterior',
    hacer: 'Sumar 5 a la respuesta anterior, sea correcta o no, y ver si coincide.',
    fallo: 'Comparar con la serie impresa: después de un error parecerían todas malas.',
    cita: 'suma.errores',
    pantalla: 'calificacion',
  },
  'suma.tiempo': {
    nombre: 'Tiempo en segundos',
    hacer: 'Medir desde «Comience» hasta la última suma, y anotarlo en segundos.',
    fallo: 'Escribir 128 al leer 1:28 en el cronómetro.',
    cita: 'suma.tiempo',
    pantalla: 'registro',
  },
  'suma.limite': {
    nombre: 'Límite de cinco minutos',
    hacer: 'Suspender la prueba a los cinco minutos, con cualquier edad.',
    fallo: 'Confundir el límite con el final: casi siempre se acaba antes, en la respuesta 20.',
    cita: 'suma.limite',
    pantalla: 'quien',
  },
} as const satisfies Record<`suma.${string}`, Regla>
