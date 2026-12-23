import { NO_LO_INDICA } from '../guion'
import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_ORDENAMIENTO: Mesa = {
  regla: 'ordenamiento.material',
  objetos: [
    { nombre: 'Protocolo', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Cronómetro',
      va: false,
      porque: 'No está en la lista: esta subprueba no tiene límite de tiempo.',
    },
    { nombre: 'Lápiz', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Tarjetas con las palabras',
      va: false,
      porque: 'Las palabras se oyen, no se ven: tiene que ordenarlas en la memoria.',
    },
    {
      nombre: 'Hoja en blanco para la persona',
      va: false,
      porque: 'Si pudiera escribirlas, ya no dependería de su memoria de trabajo.',
    },
  ],
  lugar: {
    regla: 'ordenamiento.material',
    pregunta: '¿Dónde va el protocolo mientras lees la lista?',
    opciones: [
      { texto: 'Entre los dos', porque: 'El manual no lo dice, y ella vería las palabras impresas.' },
      { texto: 'De tu lado, sin que lo vea', porque: 'Es lo prudente, pero el manual no lo dice.' },
      {
        texto: NO_LO_INDICA,
        correcta: true,
        porque: 'Solo pide protocolo y lápiz. La nota didáctica explica por qué conviene ocultarlo.',
      },
    ],
  },
  silencio: 'ordenamiento.mesa',
}
