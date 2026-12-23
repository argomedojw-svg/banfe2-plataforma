import type { Silencio } from '../tipos'

export const SILENCIOS_DE_CARTAS = {
  'cartas.mesa': {
    situacion: 'De qué lado de la lámina va el grupo de cartas, y dónde el protocolo y el cronómetro.',
    aqui: 'La práctica pide solo lo que el manual coloca: lámina y cartas, frente a la persona.',
    nota: 'Pon las cartas del lado de la mano que usa. El protocolo, de tu lado y fuera de su vista: el criterio encerrado en un círculo es justo lo que la persona tiene que descubrir.',
  },
  'cartas.sexta': {
    situacion: 'Qué criterio sigue si completa las seis categorías antes de la carta 64.',
    aqui: 'Se te pregunta.',
    nota: 'Volver a empezar la secuencia por Color conserva la tarea y permite llegar a las 64 cartas. Decídelo antes de aplicar y escríbelo: quien lea el protocolo debe saber con qué criterio calificaste las últimas.',
  },
  'cartas.pregunta-criterio': {
    situacion: 'Qué responder si la persona pregunta cuál es el criterio.',
    aqui: 'Solo se marca como error revelarlo o preguntarle cuál usa.',
    nota: 'Responde sin informar, por ejemplo: «No puedo decírselo; siga probando». Ten la frase preparada y dila igual a todas las personas: una respuesta improvisada suele traer una pista.',
  },
  'cartas.cual-elegir': {
    situacion: 'Cuál de las clases elegir cuando un mismo ensayo cumple dos.',
    aqui: 'Se acepta cualquiera de las dos y la elección queda a la vista.',
    nota: 'Pregúntate qué describe mejor lo que hizo: ¿volvió a un criterio que ya le había fallado o soltó uno que iba bien? Escribe la otra clase al margen y aplica el mismo orden de preferencia en todo el protocolo.',
  },
  'cartas.tras-el-cambio': {
    situacion:
      'Si el primer error después de un cambio de criterio es «de mantenimiento»: la persona venía de tres o más aciertos, pero quien cambió fue el evaluador.',
    aqui: 'Se propone como error. Es una lectura derivada.',
    nota: 'Mira quién cambió. En un error de mantenimiento la persona suelta un criterio que seguía siendo correcto. Tras el cambio, ella hace lo mismo que antes y es la regla la que se movió: contarlo como mantenimiento le cargaría un fallo que no es suyo.',
  },
  'cartas.ultima': {
    situacion: 'Si cuenta la carta que la persona tiene en la mano al cumplirse los diez minutos.',
    aqui: 'Se cuentan solo las cartas ya colocadas.',
    nota: 'Cuenta lo que ya estaba puesto cuando se cumplió el tiempo. Una carta en la mano todavía puede ir a cualquier montón: aún no es una respuesta.',
  },
} as const satisfies Record<`cartas.${string}`, Silencio>
