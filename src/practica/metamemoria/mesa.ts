import { NO_LO_INDICA } from '../guion'
import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_METAMEMORIA: Mesa = {
  regla: 'metamemoria.material',
  objetos: [
    { nombre: 'Protocolo', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Cronómetro',
      va: false,
      porque: 'No está en la lista: no hay límite de tiempo, y tampoco se mide.',
    },
    {
      nombre: 'Tarjeta con las nueve palabras',
      va: false,
      porque: 'Las palabras se oyen. Si las viera, no sabrías cuántas retuvo.',
    },
    { nombre: 'Lápiz', va: true, porque: `${DEL_MATERIAL} Es para el evaluador.` },
    {
      nombre: 'Hoja en blanco para la persona',
      va: false,
      porque: 'El manual no la pide: las palabras se dicen en voz alta.',
    },
  ],
  lugar: {
    regla: 'metamemoria.material',
    pregunta: 'Las nueve palabras están impresas en el protocolo. ¿Puede verlo la persona?',
    opciones: [
      { texto: 'Sí: el manual lo permite', porque: 'No lo dice, y leerlas sería otra prueba.' },
      { texto: 'No: el manual lo prohíbe', porque: 'Es lo prudente, pero el manual no lo dice.' },
      {
        texto: NO_LO_INDICA,
        correcta: true,
        porque: 'Solo pide protocolo y lápiz. La nota didáctica explica por qué conviene ocultarlo.',
      },
    ],
  },
  silencio: 'metamemoria.mesa',
}
