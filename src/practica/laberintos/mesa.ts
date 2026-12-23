import { DEL_MATERIAL, type Mesa } from '../mesa'

export const MESA_DE_LABERINTOS: Mesa = {
  regla: 'laberintos.material',
  objetos: [
    { nombre: 'Laberintos del 1 al 5', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Goma de borrar',
      va: false,
      porque: 'La consigna dice «No puede borrar en ningún momento». Tenerla a mano invita a hacerlo.',
    },
    { nombre: 'Lápiz', va: true, porque: DEL_MATERIAL },
    {
      nombre: 'Regla',
      va: false,
      porque: 'El manual no la pide, y una línea hecha con regla no muestra el control del trazo.',
    },
    { nombre: 'Cronómetro', va: true, porque: DEL_MATERIAL },
    { nombre: 'Lámina 2', va: false, porque: 'Es de Clasificación de cartas.' },
    { nombre: 'Protocolo de aplicación', va: true, porque: DEL_MATERIAL },
  ],
  lugar: {
    regla: 'laberintos.material',
    pregunta: '¿De qué lado de la persona se pone el lápiz?',
    opciones: [
      {
        texto: 'A su derecha',
        porque: 'Puede ser cómodo si escribe con la derecha, pero el manual no lo dice.',
      },
      {
        texto: 'Entre la persona y el evaluador',
        porque: 'Es una costumbre posible, no una indicación del manual.',
      },
      {
        texto: 'El manual no lo indica',
        correcta: true,
        porque: 'La lista de material no dice dónde va cada cosa.',
      },
    ],
  },
  silencio: 'laberintos.mesa',
}
