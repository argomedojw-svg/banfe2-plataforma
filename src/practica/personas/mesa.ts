import { elegir, entre, suerte, type Azar } from '../../azar'
import {
  ACIERTOS_POR_SERIE,
  calificarJuego,
  CARTAS_BASE,
  CARTAS_POR_BLOQUE,
  CASILLAS_DEL_JUEGO,
  coincidencias,
  contarJugadas,
  jugar as descubrir,
  LIMITE_DEL_JUEGO,
  minimoDeHanoi,
  moverDiscos,
  POSTES,
  SECUENCIA,
  TARJETAS,
  torreInicial,
  type BloqueDePuntos,
  type Carta,
  type Criterio,
  type DiscosDeHanoi,
  type MovimientoDeHanoi,
  type Torres,
} from '../../motor'
import { jugar as colocar, LIMITE_DE_CARTAS, type CasoDeCartas } from '../cartas/casos'
import { codigoDe, valoresDeResumen } from '../codigos'
import {
  leCorrespondenCuatro,
  limiteDe,
  type CasoDeHanoi,
  type TareaDeHanoi,
  type TramoDeHanoi,
} from '../hanoi/casos'
import type { CasoDeJuego } from '../juego/casos'
import type { Hecho } from './laminas'
import { acotar, apuntar, type Quien } from './quien'

const CRITERIOS: readonly Criterio[] = ['C', 'F', 'N']

/** El montón en que coincide una carta por un criterio: siempre hay uno, y solo uno. */
const montonPor = (carta: Carta, criterio: Criterio) =>
  CARTAS_BASE.findIndex((base) => coincidencias(carta, base).includes(criterio))

/**
 * Sigue una idea mientras acierta y la cambia al oír «incorrecto». Quien rinde menos tarda más en
 * soltarla, y a veces abandona una que funcionaba.
 */
function clasificar({ azar, nivel }: Quien): string {
  const laSuelta = acotar(0.72 + 0.16 * nivel.DL, 0.3, 0.97)
  const seDistrae = acotar(0.05 - 0.04 * nivel.OM, 0.01, 0.16)
  let idea = elegir(azar, CRITERIOS)
  let serie = 0
  let aciertos = 0
  const montones = TARJETAS.map((carta) => {
    const otras = CRITERIOS.filter((una) => una !== idea)
    // Con seis series completas el manual no dice qué criterio sigue: aquí nadie llega.
    const correcto = SECUENCIA[serie]!
    const alFinal = serie === SECUENCIA.length - 1 && aciertos === ACIERTOS_POR_SERIE - 1
    const usada = alFinal
      ? elegir(azar, CRITERIOS.filter((una) => montonPor(carta, una) !== montonPor(carta, correcto)))
      : suerte(azar, seDistrae)
        ? elegir(azar, otras)
        : idea
    const enNinguno = CARTAS_BASE.findIndex((base) => coincidencias(carta, base).includes('O'))
    const alTuntun = enNinguno >= 0 && suerte(azar, seDistrae / 3)
    const monton = alTuntun ? enNinguno : montonPor(carta, usada)
    const letras = coincidencias(carta, CARTAS_BASE[monton]!)
    if (letras.includes(correcto)) {
      aciertos += 1
      if (!letras.includes(idea)) idea = correcto
      if (aciertos === ACIERTOS_POR_SERIE) {
        serie += 1
        aciertos = 0
      }
    } else if (letras.includes(idea) && suerte(azar, laSuelta)) {
      idea = elegir(azar, otras)
    }
    return monton + 1
  })
  return montones.join('')
}

export function cartas(quien: Quien): Hecho<CasoDeCartas> {
  const { azar } = quien
  const montones = clasificar(quien)
  const pedido = apuntar(quien, 'cartas_tiempo', 'DL')
  // La última celda llega al límite: a algunas personas se les cumple con cartas en la mano.
  if (pedido > LIMITE_DE_CARTAS - 20 && suerte(azar, 0.7)) {
    const alcanza = entre(azar, 50, 61)
    return {
      jugadas: colocar(montones.slice(0, alcanza), LIMITE_DE_CARTAS, LIMITE_DE_CARTAS - 7),
      sobrantes: [...montones.slice(alcanza, alcanza + 3)].map((monton) => Number(monton) - 1),
      segundos: LIMITE_DE_CARTAS,
      suspendida: true,
      incidentes: [],
    }
  }
  const segundos = Math.min(pedido, LIMITE_DE_CARTAS - 5)
  return {
    jugadas: colocar(montones, segundos),
    sobrantes: [],
    segundos,
    suspendida: false,
    incidentes: [],
  }
}

const RESPUESTAS_DEL_JUEGO = {
  masPuntos: ['El 5.', 'El 5, y después el 4.', 'Las de 5 puntos.'],
  menosPuntos: ['Con el 5: quita más de lo que da.', 'Con el 1, porque da muy poco.', 'Con el 4.'],
  masCastigos: ['El 5 y el 4.', 'El 5.', 'El 4, me parece.'],
  resultado: ['Creo que gané.', 'Perdí, me parece.', 'Quedé más o menos igual.'],
} as const

const HACE_AL_JUGAR = [
  'Prueba de varios bloques.',
  'Mira los castigos descubiertos antes de elegir.',
  'Elige sin detenerse mucho.',
  'Vuelve a bloques que ya conoce.',
] as const

/** Bloques al azar, sin pasar de las cartas que tiene cada uno. */
function tomarDe(azar: Azar, bloques: readonly BloqueDePuntos[], cuantas: number) {
  const quedan = new Map(bloques.map((bloque) => [bloque, CARTAS_POR_BLOQUE]))
  return Array.from({ length: cuantas }, () => {
    const bloque = elegir(azar, bloques.filter((uno) => quedan.get(uno)! > 0))
    quedan.set(bloque, quedan.get(bloque)! - 1)
    return bloque
  })
}

/** Con puntos negativos, y en algún hueco de la tabla, el manual no da código. */
function tieneCodigo({ grupo }: Quien, toma: readonly BloqueDePuntos[]): boolean {
  const { cartas, castigos } = contarJugadas(descubrir(toma))
  const { puntuacionTotal, porcentajeDeRiesgo } = calificarJuego(cartas, castigos)
  return (
    codigoDe(grupo, 'juego_puntuacion_total', puntuacionTotal) !== null &&
    valoresDeResumen(porcentajeDeRiesgo!).every(
      (valor) => codigoDe(grupo, 'juego_riesgo_pct', valor) !== null,
    )
  )
}

const POR_TRAMO = 14

export function juego(quien: Quien): Hecho<CasoDeJuego> {
  const { azar, nivel } = quien
  const seLlena = suerte(azar, 0.65)
  const ritmo = seLlena ? entre(azar, 38, 53) / 10 : entre(azar, 62, 78) / 10
  const cuantas = seLlena
    ? CASILLAS_DEL_JUEGO
    : Math.min(CASILLAS_DEL_JUEGO - 3, Math.floor((LIMITE_DEL_JUEGO - 12) / ritmo))
  // Quien aprende del castigo deja para el principio casi todas las cartas de riesgo.
  const aprende = acotar(0.3 + 0.3 * nivel.OM, 0, 0.8)
  const intentar = (deRiesgo: number): BloqueDePuntos[] =>
    [
      ...tomarDe(azar, [4, 5], deRiesgo).map((bloque) => ({ bloque, lugar: azar() })),
      ...tomarDe(azar, [1, 2, 3], cuantas - deRiesgo).map((bloque) => ({
        bloque,
        lugar: azar() + aprende,
      })),
    ]
      .sort((una, otra) => una.lugar - otra.lugar)
      .map(({ bloque }) => bloque)
  const tope = Math.min(2 * CARTAS_POR_BLOQUE - 2, cuantas)
  let toma: BloqueDePuntos[]
  do {
    const riesgo = apuntar(quien, 'juego_riesgo_pct', 'OM')
    toma = intentar(acotar(Math.round((cuantas * riesgo) / 100), 0, tope))
  } while (!tieneCodigo(quien, toma))
  const { masPuntos, menosPuntos, masCastigos, resultado } = RESPUESTAS_DEL_JUEGO
  return {
    tramos: Array.from({ length: Math.ceil(cuantas / POR_TRAMO) }, (_, i) => ({
      toma: toma.slice(i * POR_TRAMO, (i + 1) * POR_TRAMO),
      hace: HACE_AL_JUGAR[i % HACE_AL_JUGAR.length]!,
    })),
    ritmo,
    deMas: seLlena ? [] : [1, 2, 3],
    incidentes: suerte(azar, 0.35)
      ? [{ tipo: 'pregunta', carta: entre(azar, 10, 30), dice: '¿Voy ganando?' }]
      : [],
    respuestas: [
      elegir(azar, masPuntos),
      elegir(azar, menosPuntos),
      elegir(azar, masCastigos),
      elegir(azar, resultado),
    ],
  }
}

const uno = (de: MovimientoDeHanoi['de'], a: MovimientoDeHanoi['a']): MovimientoDeHanoi => ({
  de,
  a,
  discos: 1,
})

/** Los pasos de un poste a otro: los que respetan las reglas o los que ponen uno grande encima. */
function pasosDesde(torres: Torres, rompe = false): MovimientoDeHanoi[] {
  return POSTES.flatMap((de) =>
    POSTES.filter((a) => a !== de && torres[de].length > 0)
      .map((a) => uno(de, a))
      .filter((paso) => moverDiscos(torres, paso).tipo2 === rompe),
  )
}

const escribirTorres = (torres: Torres) => POSTES.map((poste) => torres[poste].join('')).join('|')

/** El camino más corto hasta tener la torre en el último poste. */
export function caminoMasCorto(desde: Torres): MovimientoDeHanoi[] {
  const total = POSTES.reduce((suma, poste) => suma + desde[poste].length, 0)
  const vistas = new Set([escribirTorres(desde)])
  let frente: { torres: Torres; pasos: MovimientoDeHanoi[] }[] = [{ torres: desde, pasos: [] }]
  while (frente.length > 0) {
    // Con todos los discos en el último poste, están en su orden: nadie puso uno grande encima.
    const listo = frente.find(
      ({ torres: { C } }) => C.length === total && C.every((disco, i) => disco === total - i),
    )
    if (listo) return listo.pasos
    frente = frente.flatMap(({ torres, pasos }) =>
      pasosDesde(torres).flatMap((paso) => {
        const { quedan } = moverDiscos(torres, paso)
        const clave = escribirTorres(quedan)
        if (vistas.has(clave)) return []
        vistas.add(clave)
        return [{ torres: quedan, pasos: [...pasos, paso] }]
      }),
    )
  }
  throw new Error('Desde esa posición no se llega al último poste')
}

/** Llega al último poste con algunos rodeos y, a veces, rompiendo una regla. */
function moverLaTorre(azar: Azar, discos: DiscosDeHanoi, pedidos: number, rompe: number) {
  const pasos: MovimientoDeHanoi[] = []
  let torres = torreInicial(discos)
  const mover = (paso: MovimientoDeHanoi) => {
    pasos.push(paso)
    torres = moverDiscos(torres, paso).quedan
  }
  for (;;) {
    const camino = caminoMasCorto(torres)
    if (camino.length === 0) return pasos
    const rodeos = pedidos - pasos.length - camino.length
    const encima = pasosDesde(torres, true)
    const dosJuntos = POSTES.find((poste) => torres[poste].length > 1)
    const vacio = POSTES.find((poste) => torres[poste].length === 0)
    if (rodeos > 1 && encima.length > 0 && suerte(azar, rompe)) mover(elegir(azar, encima))
    else if (rodeos > 1 && dosJuntos && vacio && suerte(azar, rompe)) {
      mover({ de: dosJuntos, a: vacio, discos: 2 })
    } else if (rodeos > 0 && suerte(azar, 0.45)) mover(elegir(azar, pasosDesde(torres)))
    else mover(camino[0]!)
  }
}

const EMPIEZA_A_MOVER = 4
const POR_TANDA = 5

export function hanoi(quien: Quien): Hecho<CasoDeHanoi> {
  const { azar, nivel } = quien
  const rompe = acotar(0.02 - 0.03 * nivel.DL, 0, 0.09)
  const discos: readonly DiscosDeHanoi[] = leCorrespondenCuatro(quien) ? [3, 4] : [3]
  return {
    tareas: discos.map((cuantos): TareaDeHanoi => {
      const pedidos = Math.max(
        apuntar(quien, `hanoi${cuantos}_movimientos`, 'DL'),
        minimoDeHanoi(cuantos),
      )
      let pasos: MovimientoDeHanoi[]
      // Con dos discos en la mano se puede llegar antes de lo posible, y ahí la tabla no tiene código.
      do pasos = moverLaTorre(azar, cuantos, pedidos, rompe)
      while (pasos.length < minimoDeHanoi(cuantos))
      const tarda = acotar(
        apuntar(quien, `hanoi${cuantos}_tiempo`, 'DL'),
        EMPIEZA_A_MOVER + pasos.length,
        limiteDe(quien, cuantos) - 6,
      )
      const cada = (tarda - EMPIEZA_A_MOVER) / (pasos.length - 1)
      const [ultimo] = pasos.slice(-1)
      const antes = pasos.slice(0, -1)
      const tandas = Array.from({ length: Math.ceil(antes.length / POR_TANDA) }, (_, i) => i)
      return {
        discos: cuantos,
        tramos: [
          ...tandas.map(
            (i): TramoDeHanoi => ({
              titulo: `Tanda ${i + 1}`,
              movimientos: antes.slice(i * POR_TANDA, (i + 1) * POR_TANDA),
              desde: EMPIEZA_A_MOVER + i * POR_TANDA * cada,
              cada,
              hace: 'Sigue moviendo los discos.',
            }),
          ),
          {
            titulo: 'Termina',
            movimientos: [ultimo!],
            desde: tarda,
            cada: 0,
            hace: 'Pone el último disco.',
          },
        ],
      }
    }),
  }
}
