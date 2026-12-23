import type { Silencio } from '../tipos'

export const SILENCIOS_DE_VISOESPACIAL = {
  'visoespacial.mesa': {
    situacion: 'Dónde se sienta el evaluador para señalar y ver señalar.',
    aqui: 'La práctica de la mesa solo pregunta por el material.',
    nota: 'Siéntate a su lado o en la esquina de la mesa. De frente verías la lámina al revés, y tu brazo le taparía figuras mientras señalas.',
  },
  'visoespacial.ritmo': {
    situacion: 'A qué velocidad se señalan las figuras.',
    aqui: 'Se supone un ritmo parejo, de una figura por segundo.',
    nota: 'Una figura por segundo, con el dedo quieto un instante en cada una y sin arrastrarlo entre ellas. Ensáyalo con el protocolo delante: es difícil señalar siete figuras de memoria y sin dudar.',
  },
  'visoespacial.segunda-vez': {
    situacion: 'Qué decir antes del segundo ensayo y al pasar de nivel.',
    aqui: 'Se dice que se va a señalar otra vez, sin comentar el resultado.',
    nota: 'Para el segundo ensayo: «Lo hago otra vez». Para el nivel siguiente: «Ahora otras figuras». No digas «casi» ni «muy bien»: el elogio informa, y la persona cambia lo que hace.',
  },
  'visoespacial.omitida': {
    situacion:
      'Cómo contar el orden cuando se salta una figura: todas las que siguen quedan un lugar antes.',
    aqui: 'Se compara cada número anotado con el impreso, así que cada una cuenta como error de orden.',
    nota: 'Es la lectura literal de la regla y castiga mucho un solo olvido. Escribe en observaciones qué figura faltó: tres errores de orden por un salto no dicen lo mismo que tres figuras revueltas.',
  },
  'visoespacial.corrige': {
    situacion: 'Qué hacer si señala una figura y enseguida se corrige.',
    aqui: 'Se anotan las dos, en el orden en que las señaló.',
    nota: 'Anota primero lo que hizo y marca al lado que se corrigió. El Stroop sí dice que un error rectificado sigue siendo error; aquí el manual no se pronuncia, y tu nota permite revisarlo después.',
  },
} as const satisfies Record<`visoespacial.${string}`, Silencio>
