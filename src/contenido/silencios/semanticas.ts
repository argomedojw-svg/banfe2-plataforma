import type { Silencio } from '../tipos'

export const SILENCIOS_DE_SEMANTICAS = {
  'semanticas.mesa': {
    situacion: 'Dónde va el protocolo, y si la lámina se queda a la vista los cinco minutos.',
    aqui: 'La lámina sigue delante de la persona hasta el final.',
    nota: 'La consigna habla de «las figuras que ve», así que no la retires. El protocolo, en cambio, fuera de su vista: trae impresas las palabras «concretas», «funcionales» y «abstractas», y eso ya es una pista de lo que se puntúa.',
  },
  'semanticas.insistir': {
    situacion:
      'Cuántas veces se pregunta por otras clasificaciones, y si se termina cuando la persona dice que ya no puede.',
    aqui: 'Se pregunta cada vez que se detiene y se espera a los cinco minutos.',
    nota: 'Deja pasar unos segundos de silencio antes de preguntar: buscar otra categoría también es callar. Si te dice que no hay más, pregunta una vez y no la presiones. Anota en qué minuto se detuvo: agotar las ideas al segundo minuto dice algo que el total no muestra.',
  },
  'semanticas.sin-ejemplo': {
    situacion:
      'De qué tipo es un criterio que no está entre sus ejemplos: «vuelan», «reptiles», «carnívoros».',
    aqui: 'Se decide por lo que describe: lo que se ve, lo que hacen o la clase a la que pertenecen.',
    nota: '¿Podrías señalarlo en el dibujo? Concreta. ¿Es algo que hacen? Funcional. ¿Es el nombre de una clase? Abstracta. Manda cómo lo dice la persona, no lo que tú entiendes: «comen carne» es funcional y «carnívoros», abstracta. Apunta los dudosos y consúltalos con quien te supervisa.',
  },
  'semanticas.sinonimas': {
    situacion:
      'Si dos criterios parecidos son la misma categoría: «viven en el mar» y, después, «marinos».',
    aqui: 'Se cuentan como dos: uno dice dónde viven y el otro nombra una clase.',
    nota: 'En el ejemplo del manual el criterio se repite palabra por palabra. Si solo cambia un adjetivo («enormes» por «grandes»), es la misma idea y se junta. Si cambia de tipo, la persona pasó de describir a nombrar, y juntarlas borraría justo ese paso. Decide siempre igual y déjalo escrito.',
  },
  'semanticas.personal': {
    situacion:
      'Qué hacer con un criterio que no describe a los animales: «los que me gustan», «los que he visto».',
    aqui: 'Se anota el grupo, pero no recibe ningún tipo ni suma puntos.',
    nota: 'Los tres tipos describen algo de los animales; este habla de quien clasifica. Es una respuesta frecuente en la infancia, y merece una línea en observaciones: agrupa por su experiencia, no por lo que los animales comparten. No le pidas otro criterio: sería una pista.',
  },
  'semanticas.a-medias': {
    situacion: 'Si cuenta el grupo que estaba diciendo cuando se cumplen los cinco minutos.',
    aqui: 'Cuenta lo que dijo hasta el límite. Si no llegó a dos figuras, no se toma en cuenta.',
    nota: 'El límite detiene la tarea, no borra lo anterior. Traza una raya donde se cortó, para que quien lea la hoja sepa que ese grupo quedó abierto y no que a la persona solo se le ocurrió un animal.',
  },
  'semanticas.mismo-animal': {
    situacion: 'Si un animal dicho dos veces en la misma categoría cuenta dos.',
    aqui: 'Cuenta una vez.',
    nota: 'El promedio quiere saber cuántas figuras distintas reúne. Al juntar dos grupos repetidos, el manual habla de «diferentes animales»: la misma lógica sirve dentro de uno. Subraya la repetición, porque es un dato cualitativo.',
  },
  'semanticas.no-esta': {
    situacion: 'Qué hacer si menciona un animal que no está en la lámina: «el perro», «la vaca».',
    aqui: 'Se anota y se tacha: no cuenta.',
    nota: 'La consigna pide clasificar «las figuras que ve». Antes de tachar, piensa si es otro nombre para la misma figura: en el Perú se dice «loro» por perico, «chancho» por cerdo y «langostino» por camarón. Eso sí cuenta. El propio manual llama «ballena» a la que parece una orca.',
  },
  'semanticas.medio': {
    situacion: 'Hacia dónde se redondea un promedio que acaba en 0.5 exacto.',
    aqui: 'Decides tú, y la elección queda escrita. Es la misma para toda la evaluación.',
    nota: 'Elige una regla antes de ver qué código sale con cada opción y aplícala siempre, también en Laberintos y en Refranes. Si la eliges después, estarás escogiendo el resultado.',
  },
} as const satisfies Record<`semanticas.${string}`, Silencio>
