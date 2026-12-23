import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_REFRANES: Mesa = {
  regla: 'refranes.material',
  objetos: [
    { nombre: 'Protocolo, con la hoja de los refranes', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Tarjetas con un refrán en cada una',
      va: false,
      porque: 'No existen: los cinco están impresos en el protocolo.',
    },
    { nombre: 'Lápiz', va: true, porque: `${DEL_MATERIAL} Es para el evaluador.` },
    { nombre: 'Cronómetro', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'La tabla de respuestas del manual',
      va: false,
      porque: 'Se usa después, para calificar. En la mesa, la persona podría verla.',
    },
    {
      nombre: 'Hoja en blanco para la persona',
      va: false,
      porque: 'No escribe nada: lee y dice qué opción elige.',
    },
  ],
  lugar: {
    regla: 'refranes.material',
    pregunta: '¿Quién lee los refranes?',
    opciones: [
      {
        texto: 'La persona, en voz alta',
        correcta: true,
        porque: 'Se le muestra la hoja y la consigna pide «leer cada uno de los refranes en voz alta».',
      },
      {
        texto: 'El evaluador, siempre',
        porque: 'Solo si es estrictamente necesario, por una dificultad visual.',
      },
      { texto: 'La persona, en silencio', porque: 'La consigna dice «en voz alta».' },
    ],
  },
  silencio: 'refranes.mesa',
}
