import { NO_LO_INDICA } from '../guion'
import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_HANOI: Mesa = {
  regla: 'hanoi.material',
  objetos: [
    { nombre: 'Torre de Hanoi con cuatro discos', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Dibujo de la torre terminada',
      va: false,
      porque: 'El manual no lo pide: la meta se explica con la consigna, señalando los postes.',
    },
    { nombre: 'Cronómetro', va: true, porque: DEL_MATERIAL },
    { nombre: 'Lápiz', va: true, porque: `${DEL_MATERIAL} Es para el evaluador.` },
    {
      nombre: 'Hoja en blanco para la persona',
      va: false,
      porque: 'Si pudiera dibujar los pasos, ya no los planearía de memoria.',
    },
    { nombre: 'Protocolo', va: true, porque: DEL_MATERIAL },
  ],
  lugar: {
    regla: 'hanoi.material',
    pregunta: 'Vas a empezar con la torre de tres. ¿Qué haces con el cuarto disco?',
    opciones: [
      {
        texto: 'Ponerlo debajo de los otros',
        porque: 'Entonces ya sería la torre de cuatro, que es la segunda tarea.',
      },
      {
        texto: 'Dejarlo a un lado, a la vista',
        porque: 'El manual no lo dice, y es fácil que la persona pregunte por él.',
      },
      {
        texto: NO_LO_INDICA,
        correcta: true,
        porque: 'Solo dice que se colocan tres. Aquí se guarda hasta la segunda tarea.',
      },
    ],
  },
  silencio: 'hanoi.mesa',
}
