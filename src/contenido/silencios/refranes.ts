import type { Silencio } from '../tipos'

export const SILENCIOS_DE_REFRANES = {
  'refranes.mesa': {
    situacion: 'Cómo lee la persona en la misma hoja en la que tú tienes que anotar.',
    aqui: 'La hoja se muestra y se queda delante de la persona; tú anotas la letra aparte y la pasas al terminar.',
    nota: 'Si rodeas cada respuesta delante de quien lee, verá lo que marcas y buscará tu aprobación. Una copia limpia para leer y el protocolo para ti resuelve el problema. Y no dejes a la vista la tabla de respuestas.',
  },
  'refranes.pregunta': {
    situacion: 'Qué responder si pregunta «¿voy bien?» o qué significa una palabra.',
    aqui: 'Se responde algo neutral y no se explica nada: «Siga, por favor».',
    nota: 'Decir si acertó cambia cómo responderá los siguientes, y explicar «madruga» ya es ayudar a interpretar. Una frase que sirve para todo: «Elija la que le parezca que mejor lo describe». Anota la pregunta: dice qué le resultó difícil.',
  },
  'refranes.cambia': {
    situacion: 'Qué respuesta vale si elige una y enseguida cambia.',
    aqui: 'La última, con la primera tachada y legible.',
    nota: 'Aquí se pide comparar tres opciones, y corregirse es parte de comparar. No es como en Stroop, donde el manual sí dice que la equivocación parcial es un error. Conserva las dos letras: muestran la duda.',
  },
  'refranes.explica': {
    situacion: 'Qué hacer si explica el refrán con sus palabras en lugar de elegir.',
    aqui: 'Se le pide que elija una de las tres.',
    nota: 'Apunta lo que dijo antes de pedirle la letra. A veces la explicación es mejor que las opciones, y otras revela una lectura literal: «si te regalan un caballo, no le abras la boca». Ninguna de las dos da puntos, pero ayudan a interpretar.',
  },
  'refranes.suspendido': {
    situacion: 'Qué se anota si se cumplen los cinco minutos con refranes sin responder.',
    aqui: 'Los que faltan valen cero, y en Tiempo va el del límite: 300.',
    nota: 'Escribe «suspendida en el quinto» junto al número. Trescientos segundos con cinco respuestas y trescientos con cuatro no significan lo mismo, y en la hoja de resumen se ven iguales.',
  },
  'refranes.otra-version': {
    situacion: 'Qué hacer si la persona conoce el refrán con otras palabras.',
    aqui: 'Se le pide que lea el que está impreso.',
    nota: 'El manual es mexicano, y varios refranes se dicen de otra forma en otros países: «a caballo regalado no le mires el diente». No cambies el texto, porque el baremo se obtuvo con este. Sí conviene anotar si no conocía alguno: también baja la puntuación.',
  },
} as const satisfies Record<`refranes.${string}`, Silencio>
