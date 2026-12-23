import { NO_LO_INDICA } from '../guion'
import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_SUMA: Mesa = {
  regla: 'suma.material',
  objetos: [
    {
      nombre: 'Fichas o palitos para contar',
      va: false,
      porque: 'La cuenta es mental: el manual pide evitar cualquier apoyo externo.',
    },
    { nombre: 'Protocolo', va: true, porque: DEL_MATERIAL },
    { nombre: 'Lápiz', va: true, porque: `${DEL_MATERIAL} Es para el evaluador.` },
    {
      nombre: 'Hoja en blanco para la persona',
      va: false,
      porque: 'Podría apuntar el último número, y retenerlo es parte de la tarea.',
    },
    { nombre: 'Cronómetro', va: true, porque: DEL_MATERIAL },
  ],
  lugar: {
    regla: 'suma.material',
    pregunta: '¿Dice el manual cómo evitar que la persona vea las respuestas impresas?',
    opciones: [
      {
        texto: 'Sí: tapándolas con una hoja',
        porque: 'No lo dice. Es una salida razonable, y va en la nota didáctica.',
      },
      {
        texto: 'Sí: la persona cierra los ojos',
        porque: 'No lo dice en ningún sitio. Cambiaría la tarea.',
      },
      {
        texto: NO_LO_INDICA,
        correcta: true,
        porque: 'Solo da la lista de material: protocolo, lápiz y cronómetro.',
      },
    ],
  },
  silencio: 'suma.mesa',
}
