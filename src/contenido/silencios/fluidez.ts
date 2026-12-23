import type { Silencio } from '../tipos'

export const SILENCIOS_DE_FLUIDEZ = {
  'fluidez.mesa': {
    situacion: 'Dónde se colocan el protocolo y el cronómetro.',
    aqui: 'Fuera de la vista de la persona.',
    nota: 'Si ve la lista, puede releer lo que ya dijo y no repetirlo. Si ve el cronómetro, estará pendiente de él. Explora la habitación con sus ojos antes de empezar: también lo que hay encima de la mesa le da ideas, «escribir», «beber», «leer».',
  },
  'fluidez.conjugados': {
    situacion:
      'Cómo contar un verbo conjugado o con contexto desde los 10 años: «cantando», «ir al mercado».',
    aqui: 'No suma como acierto, y tampoco se cuenta como intrusión.',
    nota: 'El manual lo acepta de 6 a 9 años: se deduce que después no. Pero intrusión es «palabras que no sean verbos», y «cantando» lo es. Anótalo aparte. Si se le olvida el infinitivo una y otra vez, el dato no está en el número: no mantiene la instrucción.',
  },
  'fluidez.ejemplos': {
    situacion: 'Si «jugar» y «correr» cuentan cuando se los diste tú como ejemplo.',
    aqui: 'Cuentan, como cualquier otro verbo.',
    nota: 'El manual no los excluye. Aun así, decide antes si darás ejemplos y haz lo mismo con todas las personas: a quien los oye le regalas dos verbos en una prueba de un minuto.',
  },
  'fluidez.tres-veces': {
    situacion: 'Cuántas perseveraciones son un mismo verbo dicho tres veces.',
    aqui: 'Dos: una por cada vez que vuelve a decirlo.',
    nota: 'La definición, «dos o más veces un mismo verbo», también podría leerse como una sola. Contar cada vuelta es lo que hace el manual en Señalamiento, y no esconde a quien se queda dando vueltas al mismo verbo.',
  },
  'fluidez.mismo-verbo': {
    situacion: 'Si «jugar fútbol» y «jugar cartas», o «bañar» y «bañarse», son el mismo verbo.',
    aqui: 'Sí: se mira el verbo, no lo que lo acompaña.',
    nota: 'La regla dice «un mismo verbo». En la infancia es frecuente estirar uno solo: «jugar a la pelota, jugar a las escondidas…». El primero es acierto y los demás, perseveraciones. Descríbelo en observaciones: encontró una buena idea y se quedó en ella.',
  },
  'fluidez.se-calla': {
    situacion: 'Qué hacer si se queda en silencio antes de que acabe el minuto.',
    aqui: 'Se espera sin decir nada hasta que se cumple.',
    nota: 'En Clasificaciones semánticas hay una frase para esto; aquí no. Si prefieres animar, que sea siempre igual y sin pistas: «siga». Apunta en qué segundo se detuvo. No es lo mismo quien empieza rápido y se agota que quien arranca despacio.',
  },
} as const satisfies Record<`fluidez.${string}`, Silencio>
