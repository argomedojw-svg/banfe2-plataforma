import type { Cita, Fuente } from '../tipos'

const cap4 = (parte: string): Fuente => ({
  obra: 'manual',
  capitulo: 4,
  seccion: 'Juego de cartas',
  parte,
})
const cap2: Fuente = {
  obra: 'manual',
  capitulo: 2,
  seccion: 'Descripción de las pruebas',
  parte: 'Juego de cartas',
}

export const CITAS_DE_JUEGO = {
  'juego.objetivo': {
    texto:
      'evalúa la capacidad para determinar relaciones riesgo-beneficio y obtener la mayor ganancia.',
    fuente: cap4('Objetivo'),
  },
  'juego.estima': {
    texto:
      'Estima la capacidad para detectar y evitar selecciones de riesgo, así como para detectar y mantener selecciones de beneficio.',
    fuente: { obra: 'manual', capitulo: 2, seccion: 'Estructura', parte: 'Juego de cartas' },
  },
  'juego.incierto': {
    texto: 'se dan pocas instrucciones al sujeto para crear un escenario incierto.',
    fuente: cap2,
  },
  'juego.corto-plazo': {
    texto:
      'Los grupos de cartas con los que se obtienen mayores ganancias a corto plazo son a su vez los que más pérdidas representan; en cambio, el grupo de cartas que representa menos pérdidas a corto plazo, aunque no proporciona una cantidad significativa de ganancias, sí las obtiene a mediano y largo plazo.',
    fuente: cap2,
  },
  'juego.orbitofrontal': {
    texto:
      'Es particularmente sensible al daño en la región orbitofrontal, particularmente ventro-medial',
    fuente: cap2,
  },
  'juego.material': {
    texto:
      'juego de cartas de puntos marcadas del 1 al 5 y juego de cartas de "castigo", lápiz, cronómetro y protocolo.',
    fuente: cap4('Material'),
  },
  'juego.limite': {
    texto:
      'suspender la prueba a los cinco minutos o cuando se hayan terminado las casillas dentro del tiempo límite.',
    fuente: cap4('Tiempo de aplicación'),
  },
  'juego.montaje': {
    texto:
      'Estos bloques de cartas se colocan en fila (del 1 al 5 de izquierda a derecha) enfrente de la persona, para que las seleccione. Del lado del examinador (enfrente de cada uno de estos grupos de cartas), se colocan los bloques de cartas de "castigo" correspondientes a cada grupo.',
    fuente: cap4('Instrucciones'),
  },
  'juego.boca-abajo': {
    texto:
      'Los bloques de cartas de "castigo" se colocan boca abajo de forma que la persona no vea los números que contiene.',
    fuente: cap4('Instrucciones'),
  },
  'juego.secuencia': {
    texto:
      'Es necesario ordenarlas en secuencia inversa, de forma tal que al colocarlas hacia abajo, la carta que corresponde a la posición uno siempre sea la primera en ser tomada por el evaluador y la carta 18 siempre sea la última.',
    fuente: cap4('Instrucciones'),
  },
  'juego.frecuencia': {
    texto: 'a mayor valor, mayor es la frecuencia de castigos.',
    fuente: cap4('Instrucciones'),
  },
  'juego.consigna': {
    texto:
      'El objetivo de esta tarea es lograr la mayor cantidad posible de puntos. Para esto, puede escoger cartas con valor desde uno hasta cinco puntos (señalar las cartas de "puntos"), en el orden que usted quiera y las veces que quiera. Cada vez que tome una carta de cualquier grupo, yo tomaré la carta que le corresponde del grupo de enfrente (señalar las cartas de "castigo"), las cuales pueden o no contener castigos. Si la carta de castigo contiene el número "0", conservará los puntos obtenidos; si por ejemplo la carta tiene -2, usted perderá esos puntos',
    fuente: cap4('Instrucciones'),
  },
  'juego.voz-alta': {
    texto:
      'Cada vez que se muestre una carta de "castigo" se menciona en voz alta el castigo que le corresponde, al mismo tiempo que se muestra la carta a la persona.',
    fuente: cap4('Instrucciones'),
  },
  'juego.columnas': {
    texto:
      'Cada carta de puntos seleccionada tiene que ser colocada en una columna adicional que corresponda con el grupo original de donde se obtuvo la carta. De la misma forma, el evaluador colocará en una columna adicional las cartas de castigos ya volteadas, para que la persona pueda ver siempre el resultado de los castigos.',
    fuente: cap4('Instrucciones'),
  },
  'juego.registro': {
    texto: 'En las filas del 1 al 5 se marca con un punto el valor de la carta seleccionada.',
    fuente: cap4('Registro'),
  },
  'juego.castigo': {
    texto:
      'En la fila superior se anotan los "castigos" (representada por la letra "C") con un punto; si aparece un 0 (cero) no se registra nada.',
    fuente: cap4('Registro'),
  },
  'juego.esperar': {
    texto:
      'Durante la prueba, la persona deberá esperar a que el evaluador descubra la carta de enfrente (castigos) y la registre para continuar con la siguiente elección.',
    fuente: cap4('Registro'),
  },
  'juego.ritmo': {
    texto:
      'el evaluador debe marcar el ritmo (pausado) de la prueba, de modo que los cinco minutos sean adecuados para que no sobre ni falte espacio de las casillas de registro (54 casillas).',
    fuente: cap4('Registro'),
  },
  'juego.preguntas': {
    texto:
      'Al terminar esta prueba se realizan las siguientes preguntas: ¿Qué grupo de cartas era el que más puntos le daba? ¿Con qué grupo de cartas se quedaba con menos puntos? ¿Qué grupos de cartas le quitaban puntos con más frecuencia?',
    fuente: cap4('Registro'),
  },
  'juego.tres-preguntas': {
    texto:
      '¿Qué grupo de cartas era el que más puntos le daba? ¿Con qué grupo de cartas se quedaba con menos puntos? ¿Qué grupos de cartas le quitaban puntos con más frecuencia?',
    fuente: cap4('Registro'),
  },
  'juego.puntos': {
    texto:
      'se anota el número de cartas que la persona escogió de cada uno de los bloques (del 1 al 5) y se multiplica por su valor; al sumar los puntos se obtendrá el subtotal de los puntos obtenidos en la prueba.',
    fuente: cap4('Calificación, número de cartas'),
  },
  'juego.quita': {
    texto:
      'se anota el número de castigos que se obtuvieron para cada grupo de cartas (del 1 al 5) y se multiplica por el castigo que le corresponde a cada una de ellas (2 puntos de castigo para las cartas número 1, 3 puntos de castigo para las cartas 2, 5 puntos de castigo para las cartas 3, 8 puntos de castigo para las cartas 4 y 12 puntos de castigo para las cartas 5).',
    fuente: cap4('Calificación, número de castigos'),
  },
  'juego.total': {
    texto:
      'se obtiene al restar los puntos de castigo de los puntos ganados. Las puntuaciones obtenidas pueden contener valores negativos (por ejemplo -5), lo cual es indicativo de que escogió una cantidad significativa de cartas de riesgo.',
    fuente: cap4('Calificación, puntuación total'),
  },
  'juego.riesgo': {
    texto:
      'se obtiene del total de cartas que toma la persona y el número de cartas de riesgo (cartas de 4 puntos más las cartas de 5 puntos) tomadas.',
    fuente: cap4('Calificación, porcentaje de cartas de riesgo'),
  },
} as const satisfies Record<`juego.${string}`, Cita>
