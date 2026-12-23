import { NO_LO_INDICA } from '../guion'
import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_FLUIDEZ: Mesa = {
  regla: 'fluidez.material',
  objetos: [
    { nombre: 'Protocolo', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Una lámina con dibujos de acciones',
      va: false,
      porque: 'No hay lámina: los verbos tienen que salir de la memoria, no de un dibujo.',
    },
    { nombre: 'Cronómetro', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Hoja en blanco para la persona',
      va: false,
      porque: 'Responde en voz alta. Si escribiera, podría releer lo que ya dijo.',
    },
    { nombre: 'Lápiz', va: true, porque: `${DEL_MATERIAL} Es para el evaluador.` },
    {
      nombre: 'Lista de verbos de ejemplo',
      va: false,
      porque: 'Los dos ejemplos, «jugar» y «correr», ya están en la consigna.',
    },
  ],
  lugar: {
    regla: 'fluidez.material',
    pregunta: '¿Indica el manual dónde poner el protocolo?',
    opciones: [
      { texto: 'Sí: entre los dos, a la vista', porque: 'No lo dice, y la persona podría leer lo que ya dijo.' },
      { texto: 'Sí: detrás de la persona', porque: 'El manual no da ningún lugar.' },
      {
        texto: NO_LO_INDICA,
        correcta: true,
        porque: 'Solo enumera el material. Aquí queda fuera de la vista de la persona.',
      },
    ],
  },
  silencio: 'fluidez.mesa',
}
