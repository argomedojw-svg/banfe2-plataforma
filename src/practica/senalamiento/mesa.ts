import { NO_LO_INDICA } from '../guion'
import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_SENALAMIENTO: Mesa = {
  regla: 'senalamiento.material',
  objetos: [
    { nombre: 'Lámina 1', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Lámina 3',
      va: false,
      porque: 'Es la de los animales, de Clasificaciones semánticas.',
    },
    { nombre: 'Lápiz', va: true, porque: `${DEL_MATERIAL} Es para el evaluador: la persona señala con el dedo.` },
    { nombre: 'Cronómetro', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Hoja en blanco para la persona',
      va: false,
      porque: 'Podría apuntar lo que ya señaló, y la prueba mide si lo recuerda.',
    },
    { nombre: 'Protocolo', va: true, porque: DEL_MATERIAL },
  ],
  lugar: {
    regla: 'senalamiento.material',
    pregunta: '¿Con qué señala la persona?',
    opciones: [
      { texto: 'Con el lápiz', porque: 'Podría dejar una marca en la lámina, y esa marca le ayudaría.' },
      {
        texto: 'Con el dedo',
        correcta: true,
        porque: 'Lo dice la consigna: «señale con su dedo una figura distinta cada vez».',
      },
      { texto: NO_LO_INDICA, porque: 'Sí lo indica, y en la primera frase de la consigna.' },
    ],
  },
  silencio: 'senalamiento.mesa',
}
