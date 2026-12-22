import type { IdCita } from './citas'
import type { IdSubprueba } from './tipos'

export interface Regla {
  subprueba: IdSubprueba
  nombre: string
  /** Qué hay que hacer, en una frase. */
  hacer: string
  /** Cómo se suele fallar. No viene del manual: es nota didáctica. */
  fallo: string
  cita: IdCita
  /** Pantalla de la ficha que la explica. */
  pantalla: string
}

/**
 * Las reglas que se practican. Cada decisión de un caso apunta a una de estas: de ahí salen la
 * corrección, el enlace a la ficha y el registro de errores frecuentes.
 */
export const REGLAS = {
  'laberintos.material': {
    subprueba: 'laberintos',
    nombre: 'Material',
    hacer: 'Cinco laberintos, lápiz, cronómetro y protocolo.',
    fallo: 'Dejar una goma de borrar al alcance, cuando la consigna prohíbe borrar.',
    cita: 'laberintos.material',
    pantalla: 'mesa',
  },
  'laberintos.consigna': {
    subprueba: 'laberintos',
    nombre: 'Consigna literal',
    hacer: 'Decirla completa y con sus palabras: rapidez, inicio, final y las tres condiciones.',
    fallo: 'Pedir que lo haga «con calma» o adelantar una pista sobre el camino.',
    cita: 'laberintos.consigna',
    pantalla: 'consigna',
  },
  'laberintos.siguiente': {
    subprueba: 'laberintos',
    nombre: 'Paso al siguiente laberinto',
    hacer: 'Señalar inicio y salida, y decir la frase de continuación.',
    fallo: 'Pasar la hoja sin señalar, o felicitar por el anterior.',
    cita: 'laberintos.siguiente',
    pantalla: 'consigna',
  },
  'laberintos.borrar': {
    subprueba: 'laberintos',
    nombre: 'No se borra',
    hacer: 'Recordar la condición de la consigna y dejar que siga.',
    fallo: 'Permitirlo «solo esta vez»: el trazo borrado es un error que ya no se puede contar.',
    cita: 'laberintos.borrar',
    pantalla: 'consigna',
  },
  'laberintos.cronometro': {
    subprueba: 'laberintos',
    nombre: 'Inicio del cronómetro',
    hacer: 'Ponerlo en marcha al decir «Comience», no cuando el lápiz toca el papel.',
    fallo: 'Esperar al primer trazo y perder el tiempo que la persona dedicó a mirar.',
    cita: 'laberintos.cronometro',
    pantalla: 'registro',
  },
  'laberintos.limite': {
    subprueba: 'laberintos',
    nombre: 'Límite de tiempo',
    hacer: 'Suspender el laberinto a los 5 minutos con 6 y 7 años; a los 4 desde los 8.',
    fallo: 'Aplicar cuatro minutos a todos, o tomar el límite como el de toda la prueba.',
    cita: 'laberintos.tiempo',
    pantalla: 'quien',
  },
  'laberintos.toca': {
    subprueba: 'laberintos',
    nombre: 'Tocar no es atravesar',
    hacer: 'Anotarlo en «Toca». No pasa a la hoja de resumen.',
    fallo: 'Sumarlo a «Atraviesa», que sí se califica.',
    cita: 'laberintos.registro-cap2',
    pantalla: 'registro',
  },
  'laberintos.atraviesa': {
    subprueba: 'laberintos',
    nombre: 'Atravesar una pared',
    hacer: 'Contar cada vez que la línea del lápiz cruza una pared.',
    fallo: 'Dejarlo pasar porque la persona corrige enseguida.',
    cita: 'laberintos.atraviesa',
    pantalla: 'registro',
  },
  'laberintos.mitad': {
    subprueba: 'laberintos',
    nombre: 'Más de la mitad del camino',
    hacer: 'Contar la entrada solo si el recorrido pasa de la mitad, llegue o no a la pared.',
    fallo: 'Contar toda entrada, o contar solo las que topan con la pared.',
    cita: 'laberintos.mitad',
    pantalla: 'registro',
  },
  'laberintos.segundos': {
    subprueba: 'laberintos',
    nombre: 'Tiempo en segundos',
    hacer: 'Convertir los minutos antes de anotar: 1:12 son 72 segundos.',
    fallo: 'Escribir 112 al leer 1:12 en el cronómetro.',
    cita: 'laberintos.segundos',
    pantalla: 'calificacion',
  },
  'laberintos.suma': {
    subprueba: 'laberintos',
    nombre: 'Los errores se suman',
    hacer: 'Sumar por separado las veces que atraviesa y las que entra a un camino sin salida.',
    fallo: 'Promediar los errores, como el tiempo.',
    cita: 'laberintos.total',
    pantalla: 'calificacion',
  },
  'laberintos.promedio': {
    subprueba: 'laberintos',
    nombre: 'El tiempo se promedia',
    hacer: 'Dividir la suma de los tiempos entre los laberintos resueltos.',
    fallo: 'Anotar la suma, o dividir siempre entre cinco.',
    cita: 'laberintos.total',
    pantalla: 'calificacion',
  },
  'laberintos.resueltos': {
    subprueba: 'laberintos',
    nombre: 'Solo cuentan los resueltos',
    hacer: 'Dejar fuera el laberinto suspendido: su tiempo y también sus errores.',
    fallo: 'Quitar el tiempo, pero seguir sumando los errores de ese laberinto.',
    cita: 'laberintos.resueltos',
    pantalla: 'calificacion',
  },
  'laberintos.redondeo': {
    subprueba: 'laberintos',
    nombre: 'Redondeo',
    hacer: 'Menos de 0.5 baja y más de 0.5 sube. Con 0.5 exacto, el manual no lo indica.',
    fallo: 'Dar por hecho que 0.5 sube.',
    cita: 'general.redondeo',
    pantalla: 'calificacion',
  },
  'cartas.material': {
    subprueba: 'cartas',
    nombre: 'Material',
    hacer: 'Lámina 2, las 64 cartas, lápiz, protocolo y cronómetro.',
    fallo: 'Confundir la lámina, o no revisar que las 64 cartas estén en su orden.',
    cita: 'cartas.material',
    pantalla: 'mesa',
  },
  'cartas.consigna': {
    subprueba: 'cartas',
    nombre: 'Consigna literal',
    hacer: 'Avisar de que los criterios cambiarán, sin decir cuáles son ni cuándo.',
    fallo: 'Nombrar color, forma o número: es lo que la persona debe descubrir.',
    cita: 'cartas.consigna',
    pantalla: 'consigna',
  },
  'cartas.respuesta': {
    subprueba: 'cartas',
    nombre: 'Qué se dice tras cada carta',
    hacer: 'Decir «incorrecto» si falla y no decir nada si acierta.',
    fallo: 'Decir «bien» en los aciertos, o callar ante un error por distracción.',
    cita: 'cartas.respuesta',
    pantalla: 'consigna',
  },
  'cartas.refuerzo': {
    subprueba: 'cartas',
    nombre: 'Evitar el refuerzo',
    hacer: 'Decir «correcto» solo si lo necesita para continuar, y lo menos posible.',
    fallo: 'Responder que sí cada vez que pregunta si va bien.',
    cita: 'cartas.refuerzo',
    pantalla: 'consigna',
  },
  'cartas.no-mover': {
    subprueba: 'cartas',
    nombre: 'La carta puesta no se mueve',
    hacer: 'Dejarla donde está y poner la siguiente encima.',
    fallo: 'Permitir que la recoloque después de oír «incorrecto».',
    cita: 'cartas.no-mover',
    pantalla: 'consigna',
  },
  'cartas.no-preguntar': {
    subprueba: 'cartas',
    nombre: 'No preguntar el criterio',
    hacer: 'Tachar los dos criterios equivocados sin preguntar cuál usó.',
    fallo: 'Preguntar «¿por qué la puso ahí?».',
    cita: 'cartas.no-preguntar',
    pantalla: 'signos',
  },
  'cartas.coincidencias': {
    subprueba: 'cartas',
    nombre: 'Todas las coincidencias',
    hacer: 'Mirar color, forma y número en cada carta, y marcar todo lo que coincide.',
    fallo: 'Marcar solo el criterio correcto, o solo el primero que salta a la vista.',
    cita: 'cartas.acierto-doble',
    pantalla: 'signos',
  },
  'cartas.circulo': {
    subprueba: 'cartas',
    nombre: 'Círculo al empezar la serie',
    hacer: 'Encerrar la inicial del criterio solo en la primera fila de cada serie.',
    fallo: 'No encerrarla, y olvidar después qué criterio está en curso.',
    cita: 'cartas.circulo',
    pantalla: 'criterios',
  },
  'cartas.cambio': {
    subprueba: 'cartas',
    nombre: 'Cambio a los diez aciertos',
    hacer: 'Pasar al criterio siguiente al décimo acierto, sean seguidos o no.',
    fallo: 'Esperar diez aciertos seguidos, o perder la cuenta.',
    cita: 'cartas.cambio',
    pantalla: 'criterios',
  },
  'cartas.no-avisar': {
    subprueba: 'cartas',
    nombre: 'No avisar del cambio',
    hacer: 'Cambiar en silencio: la persona lo descubre con el primer «incorrecto».',
    fallo: 'Decir «ahora es distinto», o hacer una pausa que lo delate.',
    cita: 'cartas.no-avisar',
    pantalla: 'criterios',
  },
  'cartas.limite': {
    subprueba: 'cartas',
    nombre: 'Límite de diez minutos',
    hacer: 'Suspender a los diez minutos, aunque queden cartas.',
    fallo: 'Dejar que termine las que faltan.',
    cita: 'cartas.tiempo',
    pantalla: 'quien',
  },
  'cartas.otro': {
    subprueba: 'cartas',
    nombre: '«Otro» es siempre error',
    hacer: 'Tachar la O si no coincide en nada, y calificarla como error.',
    fallo: 'Llamar perseveración a dos «otro» seguidos.',
    cita: 'cartas.otro-error',
    pantalla: 'clases',
  },
  'cartas.error': {
    subprueba: 'cartas',
    nombre: 'Error sin más',
    hacer: 'Es el error que no repite un criterio reciente ni rompe una racha de tres.',
    fallo: 'Buscarle una clase especial a todo error.',
    cita: 'cartas.error-normal',
    pantalla: 'clases',
  },
  'cartas.perseveracion': {
    subprueba: 'cartas',
    nombre: 'Perseveración',
    hacer: 'Repite, en la carta siguiente a un error, el mismo criterio equivocado.',
    fallo: 'Llamar perseveración a cualquier error seguido de otro.',
    cita: 'cartas.perseveracion',
    pantalla: 'clases',
  },
  'cartas.diferida': {
    subprueba: 'cartas',
    nombre: 'Perseveración diferida',
    hacer:
      'Vuelve a un criterio equivocado de los cuatro ensayos anteriores, sin contar el inmediato.',
    fallo: 'Mirar solo el ensayo anterior, o contar más de cuatro hacia atrás.',
    cita: 'cartas.diferida',
    pantalla: 'clases',
  },
  'cartas.mantenimiento': {
    subprueba: 'cartas',
    nombre: 'Error de mantenimiento',
    hacer: 'Abandona el criterio correcto después de tres o más aciertos seguidos.',
    fallo: 'Pasarlo por alto cuando la racha fue corta, o verlo tras solo dos aciertos.',
    cita: 'cartas.mantenimiento',
    pantalla: 'mantenimiento',
  },
  'cartas.elegir': {
    subprueba: 'cartas',
    nombre: 'Un ensayo, una clase',
    hacer: 'Si cumple dos clases, elegir una para la calificación final.',
    fallo: 'Sumar la misma carta en dos casillas.',
    cita: 'cartas.elegir',
    pantalla: 'elegir',
  },
  'cartas.conteo': {
    subprueba: 'cartas',
    nombre: 'Conteo final',
    hacer: 'Contar cada clase por separado, repasando las 64 filas.',
    fallo: 'Contar de memoria o saltarse una columna.',
    cita: 'cartas.numerar',
    pantalla: 'calificacion',
  },
  'cartas.tiempo': {
    subprueba: 'cartas',
    nombre: 'Tiempo total',
    hacer: 'Anotar minutos y segundos, y pasarlos a segundos para la tabla A.',
    fallo: 'Buscar 5:12 en la tabla como si fuera 512.',
    cita: 'cartas.minutos',
    pantalla: 'calificacion',
  },
} as const satisfies Record<string, Regla>

export type IdRegla = keyof typeof REGLAS

export function reglasDe(subprueba: IdSubprueba): IdRegla[] {
  return (Object.keys(REGLAS) as IdRegla[]).filter((id) => REGLAS[id].subprueba === subprueba)
}
