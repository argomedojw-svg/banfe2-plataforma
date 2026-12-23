import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DEL_JUEGO: Mesa = {
  regla: 'juego.material',
  objetos: [
    { nombre: 'Cartas de puntos, del 1 al 5', va: true, porque: `${DEL_MATERIAL} Son cinco bloques de 18.` },
    {
      nombre: 'Las 64 tarjetas de figuras',
      va: false,
      porque: 'Son de Clasificación de cartas, la subprueba 6.',
    },
    { nombre: 'Cartas de castigo', va: true, porque: `${DEL_MATERIAL} Un bloque por cada uno de puntos.` },
    { nombre: 'Lápiz', va: true, porque: `${DEL_MATERIAL} Es para el evaluador.` },
    {
      nombre: 'Fichas o monedas para llevar la cuenta',
      va: false,
      porque: 'El manual no las pide. La cuenta se hace al final, con lo anotado.',
    },
    { nombre: 'Cronómetro', va: true, porque: DEL_MATERIAL },
    { nombre: 'Protocolo', va: true, porque: DEL_MATERIAL },
  ],
  lugar: {
    regla: 'juego.montaje',
    pregunta: 'Todo está puesto. Desde tu silla, ¿en qué orden ves los bloques de puntos?',
    opciones: [
      {
        texto: 'Del 5 al 1, de izquierda a derecha',
        correcta: true,
        porque: 'Para la persona van del 1 al 5. Desde enfrente se ven al revés.',
      },
      {
        texto: 'Del 1 al 5, de izquierda a derecha',
        porque: 'Entonces la persona los vería del 5 al 1, y el manual los pide en orden para ella.',
      },
      {
        texto: 'En cualquier orden: están numerados',
        porque: 'El manual pide una fila del 1 al 5.',
      },
    ],
  },
  silencio: 'juego.mesa',
}
