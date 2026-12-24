import { barajar, elegir, entre, suerte, type Azar } from '../../azar'
import {
  calificarLista,
  EDAD_CON_CONTEXTO,
  LIMITE_DE_FLUIDEZ,
  LISTAS,
  ordenar,
  PALABRAS_DE_METAMEMORIA,
  REFRANES,
  SERIES,
  type NumeroDeLista,
  type OpcionDeRefran,
  type Serie,
} from '../../motor'
import type { CasoDeFluidez, Interes, PalabraOida, Tirada } from '../fluidez/casos'
import type { CasoDeMetamemoria } from '../metamemoria/casos'
import type { CasoDeOrdenamiento, EnsayoDicho } from '../ordenamiento/casos'
import type { CasoDeRefranes } from '../refranes/casos'
import { LIMITE_DE_SERIE, type CasoDeSerie, type Suceso } from '../series/casos'
import type { Hecho } from './laminas'
import { acotar, apuntar, repartirSegundos, type Quien } from './quien'

/** Palabras que no están en ninguna lista. */
const AJENAS: Record<NumeroDeLista, readonly string[]> = {
  1: ['Abeja', 'Elefante', 'Isla', 'Olla', 'Uña'],
  2: ['Cama', 'Gato', 'Jarra', 'Boca', 'Foco'],
  3: ['Agua', 'Barco', 'Cama', 'Estufa', 'Foca'],
}

/** Un ensayo que no sale: olvida, cambia el orden, repite o añade una palabra. */
function fallarLista(azar: Azar, lista: NumeroDeLista, anterior: readonly string[]): string[] {
  const buena = ordenar(LISTAS[lista])
  const lugar = entre(azar, 0, buena.length - 2)
  const sinUna = buena.filter((_, i) => i !== lugar)
  const ajena = anterior.find((una) => AJENAS[lista].includes(una))
  switch (elegir(azar, ['olvida', 'olvida', 'cambia', 'cambia', 'añade', 'repite'] as const)) {
    case 'olvida':
      return sinUna
    case 'cambia':
      ;[buena[lugar], buena[lugar + 1]] = [buena[lugar + 1]!, buena[lugar]!]
      return buena
    case 'añade':
      // La que ya se coló suele volver.
      return ordenar([...sinUna, ajena ?? elegir(azar, AJENAS[lista])])
    case 'repite':
      return [...sinUna, elegir(azar, sinUna.slice(0, -1))]
  }
}

export function ordenamiento(quien: Quien): Hecho<CasoDeOrdenamiento> {
  const { azar, grupo, nivel } = quien
  const listas = ([1, 2, 3] as const).filter((una) => grupo.tablaA[`ordenamiento_${una}`])
  const ensayos = listas.flatMap((lista): EnsayoDicho[] => {
    const seLeResiste = nivel.DL < -1 && suerte(azar, 0.4)
    const cuando = seLeResiste ? null : apuntar(quien, `ordenamiento_${lista}`, 'DL')
    const hechos: EnsayoDicho[] = []
    for (let ensayo = 1; ensayo <= 5; ensayo += 1) {
      const logra = ensayo === cuando
      const pideOtraVez = !logra && ensayo === 1 && suerte(azar, 0.12)
      const dichas = logra
        ? ordenar(LISTAS[lista])
        : pideOtraVez
          ? []
          : fallarLista(azar, lista, hechos.at(-1)?.dichas ?? [])
      hechos.push({ lista, ensayo, dichas, aparte: pideOtraVez ? '¿Me las repite?' : null })
      if (logra) break
    }
    const { ensayo } = calificarLista(LISTAS[lista], hechos.map(({ dichas }) => dichas))
    if (ensayo !== (cuando ?? 0)) throw new Error(`La lista ${lista} no salió como se pensó`)
    return hechos
  })
  return { ensayos }
}

/** Contar mal una vez: se queda corto, se pasa o se salta una decena. */
const DESVIOS_AL_CONTAR = [-1, 1, -1, 1, -2, 2, 10, -10] as const

/** Lo que va diciendo. La resta acaba cuando ya no se puede quitar más; la suma, en la hoja llena. */
function contar(azar: Azar, serie: Serie, falla: number): number[] {
  const { inicio, paso, maximo } = SERIES[serie]
  const dichas: number[] = []
  for (;;) {
    const anterior = dichas.at(-1) ?? inicio
    const buena = anterior + paso
    if (serie === 'suma' ? dichas.length === maximo : buena < 0) return dichas
    const quedan = maximo - dichas.length - 1
    const cabe = (una: number) =>
      serie === 'suma'
        ? // La última respuesta es la que hay que parar: que no traiga además un error.
          una > anterior && quedan > 1
        : // Si se pasara de largo, restaría más veces de las que caben en la hoja.
          una >= 0 && una < anterior && una + quedan * paso < -paso
    const malas = DESVIOS_AL_CONTAR.map((desvio) => buena + desvio).filter(cabe)
    const seEquivoca = malas.length > 0 && suerte(azar, falla)
    dichas.push(seEquivoca ? elegir(azar, malas) : buena)
  }
}

export function serie(quien: Quien, cuales: readonly Serie[]): Hecho<CasoDeSerie> {
  const { azar, persona, nivel } = quien
  const falla = acotar(0.07 - 0.06 * nivel.DL, 0.01, 0.3)
  const conLosDedos = persona.edad < 12 ? 0.35 : 0.1
  return {
    tareas: cuales.map((una) => {
      const numeros = contar(azar, una, falla)
      const pedido = Math.max(apuntar(quien, `${una}_tiempo`, 'DL'), numeros.length * 2)
      const suspendida = una !== 'suma' && pedido > LIMITE_DE_SERIE - 5
      const tarda = suspendida ? pedido * 1.15 : Math.min(pedido, LIMITE_DE_SERIE - 5)
      const segundos = repartirSegundos(azar, numeros.length, Math.round(tarda))
      const respuestas = numeros
        .map((numero, i): Suceso => {
          const duda = i < numeros.length - 2 && suerte(azar, 0.03)
          return {
            tipo: 'respuesta',
            segundo: segundos[i]!,
            numero,
            antes: duda ? numero + elegir(azar, [1, -1]) : null,
          }
        })
        .filter(({ segundo }) => segundo < LIMITE_DE_SERIE - 2)
      const dedos: Suceso[] = suerte(azar, conLosDedos)
        ? [{ tipo: 'dedos', segundo: respuestas[2]!.segundo - 1 }]
        : []
      const partida: Suceso[] =
        respuestas[0]!.segundo > 1 && suerte(azar, 0.2)
          ? [{ tipo: 'partida', segundo: 1, numero: SERIES[una].inicio }]
          : []
      return {
        serie: una,
        sucesos: [...partida, ...respuestas, ...dedos].sort((a, b) => a.segundo - b.segundo),
        suspendida: respuestas.length < numeros.length,
      }
    }),
  }
}

const VERBOS = [
  'bailar', 'cantar', 'comer', 'dormir', 'leer', 'escribir', 'caminar', 'nadar', 'saltar', 'cocinar',
  'lavar', 'barrer', 'pintar', 'dibujar', 'viajar', 'manejar', 'soñar', 'pensar', 'hablar', 'escuchar',
  'mirar', 'trabajar', 'estudiar', 'aprender', 'correr', 'subir', 'bajar', 'abrir', 'cerrar', 'comprar',
  'vender', 'coser', 'planchar', 'tejer', 'sembrar', 'regar', 'cortar', 'pegar', 'romper', 'limpiar',
  'ordenar', 'llamar', 'reír', 'llorar', 'gritar', 'abrazar', 'tocar', 'volar', 'patear', 'lanzar',
  'empujar', 'cargar', 'contar', 'despertar', 'peinar', 'vestir', 'beber', 'morder', 'oler', 'sentir',
] as const
const CON_CONTEXTO: readonly (readonly [dicha: string, verbo: string])[] = [
  ['hacer la tarea', 'hacer'],
  ['andar en bicicleta', 'andar'],
  ['me baño', 'bañar'],
  ['jugando fútbol', 'jugar'],
  ['ver la tele', 'ver'],
]
const COSAS = ['pelota', 'escuela', 'mesa', 'perro', 'lápiz', 'zapato'] as const

export function fluidez(quien: Quien): Hecho<CasoDeFluidez> {
  const { azar, persona, nivel } = quien
  const aciertos = Math.min(apuntar(quien, 'fluidez_aciertos', 'DL'), 34)
  const repetidas = aciertos === 0 ? 0 : apuntar(quien, 'fluidez_perseveraciones', 'DL')
  const intrusiones = entre(azar, 0, nivel.DL < -0.5 ? 2 : 1)
  const enContexto =
    persona.edad <= EDAD_CON_CONTEXTO ? barajar(CON_CONTEXTO, azar).slice(0, entre(azar, 0, 2)) : []
  const verbos = barajar(VERBOS, azar)
  type Dicha = Omit<PalabraOida, 'segundo'> & { interes: Interes | null }
  const dichas: Dicha[] = barajar(
    [
      ...enContexto.map(([dicha, verbo]) => ({ dicha, verbo, interes: 'contexto' }) as const),
      ...verbos.map((verbo) => ({ dicha: verbo, verbo, interes: null })),
    ].slice(0, aciertos),
    azar,
  )
  for (let i = 0; i < repetidas; i += 1) {
    const lugar = entre(azar, Math.min(2, dichas.length), dichas.length)
    const yaDichos = dichas.slice(0, lugar).flatMap(({ verbo }) => verbo ?? [])
    const verbo = elegir(azar, yaDichos.length > 0 ? yaDichos : [dichas[0]!.verbo!])
    // Si se colara antes que su primera vez, la repetida sería la otra: el conteo no cambia.
    dichas.splice(Math.max(1, lugar), 0, { dicha: verbo, verbo, interes: 'perseveración' })
  }
  for (const cosa of barajar(COSAS, azar).slice(0, intrusiones)) {
    dichas.splice(entre(azar, 0, dichas.length), 0, {
      dicha: cosa,
      verbo: null,
      interes: 'intrusión',
    })
  }
  const seCalla = suerte(azar, 0.3)
  const hasta = seCalla ? entre(azar, 40, 52) : LIMITE_DE_FLUIDEZ - 2
  const segundos = repartirSegundos(azar, dichas.length, Math.max(hasta, dichas.length + 1))
  const tiradas = dichas.map(({ dicha, verbo, interes }, i): Tirada => ({
    palabras: [{ dicha, verbo, segundo: segundos[i]! }],
    interes,
  }))
  const deMas = verbos.slice(-3).map((verbo, i) => ({ dicha: verbo, verbo, segundo: 63 + 6 * i }))
  return {
    tiradas,
    calla: seCalla ? (segundos.at(-1) ?? 0) : null,
    deMas: seCalla ? [] : deMas,
  }
}

export function refranes(quien: Quien): Hecho<CasoDeRefranes> {
  const { azar, persona, nivel } = quien
  const acierta = acotar(0.62 + 0.18 * nivel.PFA, 0.1, 0.97)
  const tarda = Math.max(apuntar(quien, 'refranes_tiempo', 'PFA'), 30)
  // Diez momentos: en cada refrán, cuándo empieza a leerlo y cuándo elige.
  const momentos = repartirSegundos(azar, 2 * REFRANES.length, tarda)
  return {
    respuestas: REFRANES.map(({ correctas, cercana }, i) => {
      const otras = (['a', 'b', 'c'] as const).filter((una) => !correctas.includes(una))
      const cerca = cercana && suerte(azar, 0.7) ? [cercana] : otras
      const opcion: OpcionDeRefran = elegir(azar, suerte(azar, acierta) ? correctas : cerca)
      return { lee: momentos[2 * i]!, elige: [{ opcion, segundo: momentos[2 * i + 1]! }] }
    }),
    termina: tarda,
    noVe: persona.edad > 60 && suerte(azar, 0.15) ? 'No alcanzo a leer esa letra' : null,
    enSilencio: suerte(azar, 0.2) ? entre(azar, 1, 5) : null,
    pregunta: null,
  }
}

const CREE_QUE_TERMINO = ['¿Ya terminamos?', '¿Otra vez?', '¿Una más?', '¿Todavía falta?'] as const
const NO_ESTAN = ['Perro', 'Mesa', 'Silla', 'Libro', 'Cama'] as const

export function metamemoria({ azar, nivel }: Quien): Hecho<CasoDeMetamemoria> {
  const lista = PALABRAS_DE_METAMEMORIA.length
  let recuerda = acotar(Math.round(4.5 + nivel.PFA * 0.5 + azar() * 1.5), 2, 7)
  // Quien mira bien su memoria ajusta la predicción; quien no, se pasa o se queda corto siempre.
  const sesgo = elegir(azar, [1, 1, -1])
  let completas = 0
  const intrusa = nivel.PFA < 0 && suerte(azar, 0.4) ? elegir(azar, NO_ESTAN) : null
  return {
    ensayos: Array.from({ length: 5 }, (_, i) => {
      if (i > 0) recuerda = acotar(recuerda + entre(azar, 0, 2) - (suerte(azar, 0.2) ? 1 : 0), 2, lista)
      const seDesvia = entre(azar, 0, acotar(Math.round(1.6 - nivel.PFA), 0, 3))
      const dichas: string[] = barajar(PALABRAS_DE_METAMEMORIA, azar).slice(0, recuerda)
      if (intrusa && i > 0 && i < 4 && suerte(azar, 0.6)) {
        dichas.splice(entre(azar, 1, dichas.length), 0, intrusa)
      }
      if (nivel.PFA < 0.3 && suerte(azar, 0.12)) dichas.push(dichas[0]!)
      // Con las nueve antes de tiempo, casi todos creen que ya terminaron.
      const comenta = recuerda === lista && i < 4 ? CREE_QUE_TERMINO[completas++] : undefined
      return {
        prediccion: acotar(recuerda + sesgo * seDesvia, 1, lista),
        dichas,
        ...(comenta && { comenta }),
      }
    }),
  }
}
