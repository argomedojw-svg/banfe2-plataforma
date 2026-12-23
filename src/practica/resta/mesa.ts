import { NO_LO_INDICA } from '../guion'
import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_RESTA: Mesa = {
  regla: 'resta.material',
  objetos: [
    { nombre: 'Protocolo', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Hoja y lápiz para la persona',
      va: false,
      porque: 'La cuenta es mental: el manual pide evitar cualquier apoyo externo.',
    },
    { nombre: 'Cronómetro', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Lámina 3',
      va: false,
      porque: 'Es la de los animales, de Clasificaciones semánticas. Aquí todo se dice de palabra.',
    },
    { nombre: 'Lápiz', va: true, porque: `${DEL_MATERIAL} Es para el evaluador.` },
  ],
  lugar: {
    regla: 'resta.material',
    pregunta: 'La hoja trae impresas las respuestas correctas. ¿Dice el manual dónde ponerla?',
    opciones: [
      { texto: 'Sí: entre los dos', porque: 'No lo dice, y la persona podría leer la serie entera.' },
      { texto: 'Sí: de tu lado, sin que la vea', porque: 'Es lo prudente, pero el manual no lo dice.' },
      {
        texto: NO_LO_INDICA,
        correcta: true,
        porque: 'Solo da la lista de material. La nota didáctica explica por qué conviene ocultarla.',
      },
    ],
  },
  silencio: 'resta.mesa',
}
