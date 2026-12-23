import type { IdRegla } from '../contenido/reglas'
import type { IdSilencio, IdSubprueba } from '../contenido/tipos'
import type { Opcion } from './tipos'

export interface Objeto {
  nombre: string
  /** Si el manual lo pide para esta subprueba. */
  va: boolean
  porque: string
}

export interface Mesa {
  regla: IdRegla
  objetos: readonly Objeto[]
  /** Dónde se coloca, solo hasta donde lo dice el manual. */
  lugar: { regla: IdRegla; pregunta: string; opciones: readonly Opcion[] }
  silencio: IdSilencio
}

const DEL_MATERIAL = 'Está en la lista de material del manual.'

export const MESAS: Record<IdSubprueba, Mesa> = {
  laberintos: {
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
  },
  cartas: {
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
  },
}
