import { NO_LO_INDICA } from '../guion'
import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_STROOP_A: Mesa = {
  regla: 'stroop-a.material',
  objetos: [
    {
      nombre: 'Lámina 5',
      va: false,
      porque: 'Es la de la forma B. No tiene palabras subrayadas.',
    },
    { nombre: 'Lámina 4', va: true, porque: DEL_MATERIAL },
    { nombre: 'Cronómetro', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Tarjeta para seguir las columnas',
      va: false,
      porque: 'No está en la lista. No perderse entre las columnas también es parte de la tarea.',
    },
    { nombre: 'Protocolo', va: true, porque: DEL_MATERIAL },
    { nombre: 'Lápiz', va: true, porque: `${DEL_MATERIAL} Es para el evaluador.` },
  ],
  lugar: {
    regla: 'stroop-a.material',
    pregunta: 'El protocolo trae escrita la respuesta de cada palabra. ¿Dice el manual dónde ponerlo?',
    opciones: [
      {
        texto: 'Sí: junto a la lámina, para comparar',
        porque: 'No lo dice, y la persona podría leer las respuestas.',
      },
      { texto: 'Sí: detrás de una pantalla', porque: 'No lo dice: solo da la lista de material.' },
      {
        texto: NO_LO_INDICA,
        correcta: true,
        porque: 'Solo da la lista de material. La nota didáctica propone un sitio.',
      },
    ],
  },
  silencio: 'stroop-a.mesa',
}
