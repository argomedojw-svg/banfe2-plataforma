import { NO_LO_INDICA } from '../guion'
import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_SEMANTICAS: Mesa = {
  regla: 'semanticas.material',
  objetos: [
    {
      nombre: 'Lámina 1',
      va: false,
      porque: 'También es una cuadrícula de dibujos, pero de objetos. La de los animales es la 3.',
    },
    { nombre: 'Lámina 3', va: true, porque: DEL_MATERIAL },
    { nombre: 'Protocolo', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Hoja en blanco para la persona',
      va: false,
      porque: 'Responde en voz alta. Quien escribe eres tú.',
    },
    { nombre: 'Lápiz', va: true, porque: `${DEL_MATERIAL} Es para el evaluador.` },
    { nombre: 'Cronómetro', va: true, porque: DEL_MATERIAL },
  ],
  lugar: {
    regla: 'semanticas.material',
    pregunta: '¿Dónde se pone la lámina?',
    opciones: [
      {
        texto: 'En la mesa',
        correcta: true,
        porque: 'Lo dice el manual: «se coloca en la mesa». Se queda ahí mientras responde.',
      },
      {
        texto: 'En la mano del evaluador, y se retira después de verla',
        porque: 'Entonces mediría memoria. Clasifica «las figuras que ve».',
      },
      { texto: NO_LO_INDICA, porque: 'Sí lo indica: «se coloca en la mesa».' },
    ],
  },
  silencio: 'semanticas.mesa',
}
