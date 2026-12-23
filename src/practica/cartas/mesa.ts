import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_CARTAS: Mesa = {
  regla: 'cartas.material',
  objetos: [
    { nombre: 'Lámina 2', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Lámina 1',
      va: false,
      porque: 'Es de Señalamiento autodirigido y de Memoria visoespacial.',
    },
    { nombre: 'Las 64 cartas de respuesta', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Los cinco bloques del juego de cartas',
      va: false,
      porque: 'Son de la subprueba 10, que se llama casi igual: Juego de cartas.',
    },
    { nombre: 'Lápiz', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Una hoja con los nombres de los criterios',
      va: false,
      porque: 'Descubrir los criterios es la tarea. Verlos escritos la anularía.',
    },
    { nombre: 'Protocolo', va: true, porque: DEL_MATERIAL },
    { nombre: 'Cronómetro', va: true, porque: DEL_MATERIAL },
  ],
  lugar: {
    regla: 'cartas.material',
    pregunta: '¿Dónde van la lámina 2 y el grupo de cartas?',
    opciones: [
      {
        texto: 'La lámina frente a la persona; las cartas las guarda el evaluador y las entrega',
        porque:
          'Las cartas también van frente a la persona: ella toma cada una, empezando por la de arriba.',
      },
      {
        texto: 'Las dos frente a la persona',
        correcta: true,
        porque: 'El manual coloca la lámina 2 «frente al examinado», junto con el grupo de cartas.',
      },
      {
        texto: 'Las cartas extendidas sobre la mesa, para que elija',
        porque: 'Van agrupadas: la consigna dice que se toman empezando por la de arriba.',
      },
    ],
  },
  silencio: 'cartas.mesa',
}
