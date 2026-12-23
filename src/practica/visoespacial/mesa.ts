import { NO_LO_INDICA } from '../guion'
import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_VISOESPACIAL: Mesa = {
  regla: 'visoespacial.material',
  objetos: [
    { nombre: 'Lámina 1', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Lámina 3',
      va: false,
      porque:
        'Las instrucciones la nombran por error. Es la de los animales, y las listas piden una casa, un pantalón o un martillo.',
    },
    { nombre: 'Lápiz', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Cronómetro',
      va: false,
      porque: 'No está en la lista: esta subprueba no tiene límite ni se toma el tiempo.',
    },
    { nombre: 'Protocolo', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Cubos de Corsi',
      va: false,
      porque: 'La tarea se basa en ellos, según el capítulo 2, pero aquí se señalan figuras.',
    },
  ],
  lugar: {
    regla: 'visoespacial.material',
    pregunta: '¿Dónde se sienta el evaluador para señalar?',
    opciones: [
      { texto: 'Enfrente de la persona', porque: 'El manual no lo dice, y así verías la lámina al revés.' },
      { texto: 'A su lado', porque: 'Es lo más cómodo para señalar, pero el manual no lo dice.' },
      {
        texto: NO_LO_INDICA,
        correcta: true,
        porque: 'Solo dice que el evaluador señala con su dedo, no desde dónde.',
      },
    ],
  },
  silencio: 'visoespacial.mesa',
}
