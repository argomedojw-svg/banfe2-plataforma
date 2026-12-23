export type OpcionDeRefran = 'a' | 'b' | 'c'

export interface Refran {
  texto: string
  opciones: Record<OpcionDeRefran, string>
  /** Valen 1 punto. El quinto admite dos. */
  correctas: readonly OpcionDeRefran[]
  /** Vale 0.5. El segundo no tiene ninguna. */
  cercana: OpcionDeRefran | null
}

/** Lo que trae impreso el protocolo, con las dos tablas del cap. 4, «Selección de refranes». */
export const REFRANES: readonly Refran[] = [
  {
    texto: 'A caballo regalado no se le ve el colmillo',
    opciones: {
      a: 'Cuando las cosas no nos cuestan no las valoramos',
      b: 'Los regalos son buenos por sí mismos',
      c: 'No todos los regalos son buenos',
    },
    correctas: ['a'],
    cercana: 'b',
  },
  {
    texto: 'Una golondrina no hace verano',
    opciones: {
      a: 'No importa el tamaño de los problemas siempre hay que tener cuidado',
      b: 'Los problemas más pequeños son los más peligrosos',
      c: 'A veces exageramos algo pequeño',
    },
    correctas: ['c'],
    cercana: null,
  },
  {
    texto: 'Camarón que se duerme se lo lleva la corriente',
    opciones: {
      a: 'Las oportunidades de la vida son evidentes',
      b: 'Hay pocas oportunidades en la vida y debemos aprovecharlas',
      c: 'Hay que dejar que las oportunidades vengan a nosotros',
    },
    correctas: ['b'],
    cercana: 'a',
  },
  {
    texto: 'Al que madruga Dios le ayuda',
    opciones: {
      a: 'Si se pone suficiente empeño las cosas salen bien',
      b: 'El que empieza a trabajar temprano le va mejor',
      c: 'En la mañana las cosas salen mejor',
    },
    correctas: ['a'],
    cercana: 'b',
  },
  {
    texto: 'En boca cerrada no entran moscas',
    opciones: {
      a: 'Las personas discretas son reservadas',
      b: 'Las personas prudentes son bien recibidas',
      c: 'Siempre hay que decir la verdad',
    },
    correctas: ['a', 'b'],
    cercana: 'c',
  },
]

/** Cinco minutos para los cinco refranes. */
export const LIMITE_DE_REFRANES = 300

/** Lo que vale una opción: 1 la correcta, 0.5 la cercana y 0 las demás, o si no respondió. */
export function puntosDeRefran(numero: number, elegida: OpcionDeRefran | null): 0 | 0.5 | 1 {
  const refran = REFRANES[numero - 1]
  if (!refran || elegida === null) return 0
  if (refran.correctas.includes(elegida)) return 1
  return refran.cercana === elegida ? 0.5 : 0
}

/** Los aciertos de la hoja: la suma de los puntos, que puede acabar en 0.5. */
export function calificarRefranes(elegidas: readonly (OpcionDeRefran | null)[]): number {
  return elegidas.reduce<number>((suma, una, i) => suma + puntosDeRefran(i + 1, una), 0)
}
