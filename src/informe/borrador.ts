/** Las partes del informe que se pueden reescribir. Las tablas y las advertencias no. */
export const APARTADOS = [
  'motivo',
  'pruebas',
  'validez',
  'total',
  'areas',
  'perfil',
  'cualitativo',
  'hipotesis',
  'observaciones',
  'cuestionario',
] as const

export type IdDeApartado = (typeof APARTADOS)[number]

export interface TextoEditado {
  readonly texto: string
  /** La propuesta que había al reescribirlo. Si la de hoy es otra, se avisa. */
  readonly propuesta: string
}

/** Lo reescrito a mano. El apartado que falta muestra la propuesta de las reglas. */
export type Borrador = { readonly [K in IdDeApartado]?: TextoEditado }
