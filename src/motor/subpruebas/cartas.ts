/** Clasificación de cartas (subprueba 6): el material, los criterios y las clases de error. */

/** Los tres principios de clasificación: color, forma y número. */
export type Criterio = 'C' | 'F' | 'N'
/** Lo que se marca en el protocolo. «O», otro: la carta no coincide en nada. */
export type Letra = Criterio | 'O'

export const LETRAS: readonly Letra[] = ['C', 'F', 'N', 'O']

export type Color = 'azul' | 'café' | 'celeste' | 'naranja'
export type Forma = 'cuadrado' | 'octágono' | 'rombo' | 'trapecio'

export interface Carta {
  numero: number
  forma: Forma
  color: Color
}

/** Lámina 2 (MP100-4), de izquierda a derecha. */
export const CARTAS_BASE = [
  { numero: 1, forma: 'cuadrado', color: 'celeste' },
  { numero: 2, forma: 'octágono', color: 'naranja' },
  { numero: 3, forma: 'rombo', color: 'café' },
  { numero: 4, forma: 'trapecio', color: 'azul' },
] as const satisfies readonly Carta[]

const FORMAS: Record<string, Forma> = {
  c: 'cuadrado',
  o: 'octágono',
  r: 'rombo',
  t: 'trapecio',
}

/** Cada tanda: el color de las tarjetas de 1, 2, 3 y 4 figuras, y la forma de las dieciséis. */
const TANDAS: readonly { colores: readonly Color[]; formas: string }[] = [
  { colores: ['azul', 'café', 'celeste', 'naranja'], formas: 'crto rcor otrc toct' },
  { colores: ['celeste', 'naranja', 'azul', 'café'], formas: 'otcr rotc tcro crot' },
  { colores: ['café', 'azul', 'naranja', 'celeste'], formas: 'ortc roct ctro tcor' },
  { colores: ['naranja', 'celeste', 'café', 'azul'], formas: 'otrc tocr rcot crto' },
]

/** Las 64 tarjetas (MP100-6), en su orden. */
export const TARJETAS: readonly Carta[] = TANDAS.flatMap(({ colores, formas }) =>
  [...formas.replaceAll(' ', '')].map((forma, i) => ({
    numero: (i % 4) + 1,
    forma: FORMAS[forma]!,
    color: colores[i % 4]!,
  })),
)

/** En qué coincide una tarjeta con la carta base bajo la que se coloca. */
export function coincidencias(carta: Carta, base: Carta): Letra[] {
  const letras: Letra[] = []
  if (carta.color === base.color) letras.push('C')
  if (carta.forma === base.forma) letras.push('F')
  if (carta.numero === base.numero) letras.push('N')
  return letras.length > 0 ? letras : ['O']
}

/** Orden de los criterios (cap. 4, «Clasificación de cartas», Instrucciones). */
export const SECUENCIA: readonly Criterio[] = ['C', 'F', 'N', 'F', 'N', 'C']
/** Con estos aciertos, seguidos o no, cambia el criterio. */
export const ACIERTOS_POR_SERIE = 10
/** Aciertos seguidos a partir de los cuales abandonar el criterio es error de mantenimiento. */
const SEGUIDOS_PARA_MANTENIMIENTO = 3
/** Ensayos anteriores en los que se busca una perseveración diferida. */
const ENSAYOS_DE_LA_DIFERIDA = 4

export type ClaseDeError = 'error' | 'perseveracion' | 'diferida' | 'mantenimiento'

/** Una clase que la regla admite para un ensayo, y el hecho en que se apoya. */
export interface ClaseAdmitida {
  clase: ClaseDeError
  /** Ensayo anterior con el mismo criterio equivocado. `null` si la clase no depende de otro. */
  desde: number | null
}

export interface EnsayoDeCartas {
  /** Del 1 al 64. */
  numero: number
  letras: readonly Letra[]
  /** Criterio en curso. `null`: completó las seis series y el manual no indica cuál sigue. */
  criterio: Criterio | null
  /** Primera fila de su serie: ahí el criterio se encierra en un círculo. */
  abreSerie: boolean
  /** Qué acierto de la serie es, del 1 al 10. `null` si no es acierto. */
  acierto: number | null
  /** Coincide además del criterio correcto: se subraya. */
  subrayadas: readonly Letra[]
  /** Criterio equivocado, u «otro»: se tacha con una X. */
  tachadas: readonly Letra[]
  /** Aciertos seguidos justo antes, dentro de la serie. */
  seguidos: number
  /** Llevaba tres o más aciertos seguidos, pero con el criterio anterior al cambio. */
  trasElCambio: boolean
  /** Vacía si es acierto. Con más de una, el manual pide elegir. */
  clases: readonly ClaseAdmitida[]
}

/** Busca en qué clases de error cabe un ensayo (tabla 2-2 y cap. 4, Calificación). */
function clasificarError(
  tachadas: readonly Letra[],
  previos: readonly EnsayoDeCartas[],
  seguidos: number,
): ClaseAdmitida[] {
  // «Cuando se haya marcado la opción "otro", se califica como error».
  if (tachadas.includes('O')) return [{ clase: 'error', desde: null }]

  const clases: ClaseAdmitida[] = []
  const repite = (letra: Letra, ensayo: EnsayoDeCartas | undefined) =>
    ensayo?.tachadas.includes(letra) ?? false
  const anterior = previos.at(-1)
  if (anterior && tachadas.some((letra) => repite(letra, anterior))) {
    clases.push({ clase: 'perseveracion', desde: anterior.numero })
  }
  // El que antecede inmediatamente no cuenta: si coincide, es perseveración.
  const diferida = previos
    .slice(-ENSAYOS_DE_LA_DIFERIDA, -1)
    .findLast((ensayo) =>
      tachadas.some((letra) => repite(letra, ensayo) && !repite(letra, anterior)),
    )
  if (diferida) clases.push({ clase: 'diferida', desde: diferida.numero })
  if (seguidos >= SEGUIDOS_PARA_MANTENIMIENTO) {
    clases.push({ clase: 'mantenimiento', desde: null })
  }
  return clases.length > 0 ? clases : [{ clase: 'error', desde: null }]
}

/**
 * Lee las letras anotadas en cada ensayo y dice qué fue cada uno (cap. 4, «Clasificación de
 * cartas»). Propone la clase de cada error; quien califica la confirma.
 *
 * Lectura derivada: los aciertos seguidos se cuentan dentro de la serie. El primer error tras
 * un cambio de criterio no se propone como de mantenimiento, porque el manual habla de quien
 * «cambia por otro criterio», y ahí quien cambió fue el evaluador.
 *
 * @param trasLaSexta Criterio que sigue al completar las seis series. El manual no lo indica.
 */
export function calificarCartas(
  anotadas: readonly (readonly Letra[])[],
  trasLaSexta: Criterio | null = null,
): EnsayoDeCartas[] {
  const ensayos: EnsayoDeCartas[] = []
  let serie = 0
  let aciertosDeSerie = 0
  let seguidos = 0
  let seguidosEnTotal = 0
  let abreSerie = true
  for (const letras of anotadas) {
    const criterio = SECUENCIA[serie] ?? trasLaSexta
    const esAcierto = criterio !== null && letras.includes(criterio)
    if (esAcierto) aciertosDeSerie += 1
    const tachadas = criterio === null || esAcierto ? [] : letras
    ensayos.push({
      numero: ensayos.length + 1,
      letras,
      criterio,
      abreSerie,
      acierto: esAcierto ? aciertosDeSerie : null,
      subrayadas: esAcierto ? letras.filter((letra) => letra !== criterio) : [],
      tachadas,
      seguidos,
      trasElCambio:
        seguidosEnTotal >= SEGUIDOS_PARA_MANTENIMIENTO && seguidos < SEGUIDOS_PARA_MANTENIMIENTO,
      clases: tachadas.length > 0 ? clasificarError(tachadas, ensayos, seguidos) : [],
    })
    abreSerie = false
    seguidos = esAcierto ? seguidos + 1 : 0
    seguidosEnTotal = esAcierto ? seguidosEnTotal + 1 : 0
    if (aciertosDeSerie === ACIERTOS_POR_SERIE) {
      serie += 1
      aciertosDeSerie = 0
      seguidos = 0
      abreSerie = true
    }
  }
  return ensayos
}

export interface CalificacionCartas {
  aciertos: number
  /** Errores que no son de ninguna de las otras tres clases: cada carta cuenta en una sola. */
  errores: number
  perseveraciones: number
  diferidas: number
  mantenimiento: number
  /** Ensayos que esperan una decisión: varias clases a la vez, o criterio sin definir. */
  porDecidir: number[]
}

/** Cuenta los ensayos. `elegidas`: la clase que confirmó quien califica, por ensayo. */
export function contarCartas(
  ensayos: readonly EnsayoDeCartas[],
  elegidas: Readonly<Record<number, ClaseDeError>> = {},
): CalificacionCartas {
  const total = { error: 0, perseveracion: 0, diferida: 0, mantenimiento: 0 }
  const porDecidir: number[] = []
  let aciertos = 0
  for (const { numero, acierto, clases } of ensayos) {
    if (acierto !== null) {
      aciertos += 1
      continue
    }
    const [unica, ...otras] = clases
    const clase = elegidas[numero] ?? (otras.length === 0 ? unica?.clase : undefined)
    if (clase) total[clase] += 1
    else porDecidir.push(numero)
  }
  return {
    aciertos,
    errores: total.error,
    perseveraciones: total.perseveracion,
    diferidas: total.diferida,
    mantenimiento: total.mantenimiento,
    porDecidir,
  }
}
