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

/** Las seis de la interpretación, de lo general a lo particular. */
export const INTERPRETACION = [
  'validez',
  'total',
  'areas',
  'perfil',
  'cualitativo',
  'hipotesis',
] as const satisfies readonly IdDeApartado[]

export const TITULOS: Readonly<Record<IdDeApartado | 'advertencias', string>> = {
  motivo: 'Motivo de la evaluación',
  pruebas: 'Pruebas aplicadas',
  validez: 'Validez de la aplicación',
  total: 'Total de la batería',
  areas: 'Las tres áreas',
  perfil: 'Subpruebas fuertes y débiles',
  cualitativo: 'Análisis cualitativo',
  hipotesis: 'Hipótesis',
  observaciones: 'Observaciones',
  cuestionario: 'Cuestionario de daño frontal (MP100-3)',
  advertencias: 'Advertencias',
}

/** Va en la pantalla, en el papel y en la copia como texto. */
export const MARCA_DE_BORRADOR =
  'Borrador de estudio: requiere revisión de un profesional supervisor'

export interface TextoEditado {
  readonly texto: string
  /** La propuesta que había al reescribirlo. Si la de hoy es otra, se avisa. */
  readonly propuesta: string
}

/** Lo reescrito a mano. El apartado que falta muestra la propuesta de las reglas. */
export type Borrador = { readonly [K in IdDeApartado]?: TextoEditado }

/** Lo que se lee cuando un apartado está vacío. */
export const siEstaVacio = (id: IdDeApartado): string =>
  id === 'cuestionario'
    ? 'Espacio reservado: se aplica y se califica aparte, con su propio formato.'
    : 'Sin anotar.'

/** Quita lo reescrito: el apartado vuelve a seguir a las reglas. */
export function volverALaPropuesta(borrador: Borrador, id: IdDeApartado): Borrador {
  const { [id]: _, ...resto } = borrador
  return resto
}

/** Guarda lo reescrito. Si dice lo mismo que la propuesta de hoy, deja de contar como cambio. */
export function reescribir(
  borrador: Borrador,
  id: IdDeApartado,
  texto: string,
  propuesta: string,
): Borrador {
  if (texto === propuesta) return volverALaPropuesta(borrador, id)
  return { ...borrador, [id]: { texto, propuesta: borrador[id]?.propuesta ?? propuesta } }
}

/** Se queda con lo reescrito aunque la propuesta haya cambiado, y deja de avisar. */
export function conservar(borrador: Borrador, id: IdDeApartado, propuesta: string): Borrador {
  const suyo = borrador[id]
  return suyo ? { ...borrador, [id]: { ...suyo, propuesta } } : borrador
}
