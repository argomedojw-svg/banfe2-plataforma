interface Silencio {
  /** La situación que el manual no resuelve. */
  situacion: string
  /** Qué hace la aplicación mientras tanto. */
  mientras: string
}

/**
 * «El manual no lo indica». Cada uno se puede marcar en la aplicación para pedir después una
 * nota didáctica.
 */
export const SILENCIOS = {
  'laberintos.mesa': {
    situacion: 'De qué lado se colocan los laberintos, el lápiz, el cronómetro y el protocolo.',
    mientras: 'La práctica de la mesa solo pregunta por el material.',
  },
  'laberintos.frase-4-5': {
    situacion:
      'Qué decir al pasar a los laberintos 4 y 5: la frase de continuación nombra solo el 2 y el 3.',
    mientras: 'En las demostraciones se repite la misma frase.',
  },
  'laberintos.levanta': {
    situacion:
      'Qué hacer o anotar si la persona levanta el lápiz: la consigna pide que «trate» de no hacerlo y el protocolo no tiene casilla.',
    mientras: 'No se cuenta como error.',
  },
  'laberintos.medir': {
    situacion: 'Desde dónde se mide «la mitad del camino» sin salida.',
    mientras:
      'Se mide por el centro del pasillo, desde su entrada hasta el fondo. Es una lectura derivada.',
  },
  'laberintos.medio': {
    situacion: 'Hacia dónde redondear un promedio que termina en 0.5 exacto.',
    mientras: 'La aplicación te lo pregunta y guarda tu decisión.',
  },
  'laberintos.ninguno': {
    situacion: 'Qué puntuación corresponde si no resuelve ningún laberinto.',
    mientras: 'No se calcula ninguna: cero errores sería la mejor puntuación posible.',
  },
  'cartas.mesa': {
    situacion: 'De qué lado de la lámina va el grupo de cartas, y dónde el protocolo y el cronómetro.',
    mientras: 'La práctica pide solo lo que el manual coloca: lámina y cartas, frente a la persona.',
  },
  'cartas.sexta': {
    situacion: 'Qué criterio sigue si completa las seis categorías antes de la carta 64.',
    mientras: 'La aplicación te lo pregunta.',
  },
  'cartas.pregunta-criterio': {
    situacion: 'Qué responder si la persona pregunta cuál es el criterio.',
    mientras: 'Solo se marca como error revelarlo o preguntarle cuál usa.',
  },
  'cartas.cual-elegir': {
    situacion: 'Cuál de las clases elegir cuando un mismo ensayo cumple dos.',
    mientras: 'Se acepta cualquiera de las dos y la elección queda a la vista.',
  },
  'cartas.tras-el-cambio': {
    situacion:
      'Si el primer error después de un cambio de criterio es «de mantenimiento»: la persona venía de tres o más aciertos, pero quien cambió fue el evaluador.',
    mientras: 'Se propone como error. Es una lectura derivada.',
  },
  'cartas.ultima': {
    situacion: 'Si cuenta la carta que la persona tiene en la mano al cumplirse los diez minutos.',
    mientras: 'Se cuentan solo las cartas ya colocadas.',
  },
} as const satisfies Record<string, Silencio>
