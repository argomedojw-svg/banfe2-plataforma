import { barajar, elegir, entre, suerte, type Azar } from '../../azar'
import { NUMEROS_DE_LABERINTO } from '../../contenido/laminas/laberintos'
import {
  LAMINA_1,
  palabrasStroop,
  respuestaStroop,
  SECUENCIAS_VISOESPACIALES,
  sonContiguas,
  type Figura,
  type FormaStroop,
  type NivelVisoespacial,
} from '../../motor'
import {
  CASOS_DE_LABERINTOS,
  limiteDe,
  type CasoDeLaberintos,
  type Recorrido,
} from '../laberintos/casos'
import { LIMITE, type CasoDeSenalamiento } from '../senalamiento/casos'
import { LIMITE_DE_STROOP, type CasoDeStroop } from '../stroop/casos'
import type { DatosDelCaso } from '../tipos'
import type { CasoDeVisoespacial, EnsayoAplicado } from '../visoespacial/casos'
import { acotar, apuntar, repartirSegundos, type Quien } from './quien'

/** Lo propio de una subprueba: los datos de la persona los pone quien la inventa. */
export type Hecho<C extends DatosDelCaso> = Omit<C, keyof DatosDelCaso>

const FIGURAS: readonly Figura[] = LAMINA_1.flat()

/** Lo que se tarda en cada laberinto frente al promedio: el cuarto es el más largo. */
const PARTE_DEL_PROMEDIO = { 1: 0.55, 2: 0.65, 3: 0.95, 4: 1.7, 5: 1.15 } as const

/**
 * Los trazos son los de los tres ejemplos, dibujados sobre los laberintos reales: aquí se combinan
 * por laberinto y se cambia el ritmo. Cada incidencia sigue en el punto del trazo donde ocurre.
 */
export function laberintos(quien: Quien): Hecho<CasoDeLaberintos> {
  const { azar, persona, nivel } = quien
  const [limpio, ...conFallos] = CASOS_DE_LABERINTOS
  const limite = limiteDe({ persona })
  const promedio = apuntar(quien, 'laberintos_tiempo', 'DL')
  const recorridos = NUMEROS_DE_LABERINTO.map((numero, i): Recorrido => {
    const suyo = suerte(azar, 0.45 - 0.2 * nivel.OM) ? elegir(azar, conFallos) : limpio!
    const seRinde = suyo.recorridos[i]!.segundos === null && nivel.DL > -0.4
    const modelo = (seRinde ? limpio! : suyo).recorridos[i]!
    const ritmo = PARTE_DEL_PROMEDIO[numero] * (0.85 + 0.3 * azar())
    const segundos =
      modelo.segundos === null ? null : Math.round(acotar(promedio * ritmo, 8, limite - 5))
    const cambio = (segundos ?? limite) / (modelo.segundos ?? limiteDe(suyo))
    const ajustar = (valor: number) => Math.round(valor * cambio * 10) / 10
    return {
      ...modelo,
      segundos,
      momentos: modelo.momentos
        // El reloj solo pasa por los cuatro minutos en su propio ejemplo.
        .filter(({ clase }) => clase !== 'cuatro-minutos')
        .map(({ parada, ...uno }) => ({
          ...uno,
          segundo: ajustar(uno.segundo),
          ...(parada && { parada: ajustar(parada) }),
        })),
    }
  })
  return { recorridos }
}

const REPITE_BIEN = [
  'Señalar todas, una por una, sin repetir y sin que la siguiente esté junto a la anterior',
  'Tocar cada dibujo una sola vez, y no pasar al que está pegado',
] as const
const REPITE_A_MEDIAS = ['Tocar todos los dibujos', 'Ir señalando las figuras en orden'] as const

export function senalamiento(quien: Quien): Hecho<CasoDeSenalamiento> {
  const { azar, nivel } = quien
  const omitidas = entre(azar, 0, acotar(Math.round(3 - 2 * nivel.DL), 0, 7))
  const caeAlLado = acotar(0.12 - 0.08 * nivel.DL, 0.02, 0.3)
  let porRepetir = apuntar(quien, 'senalamiento_perseveraciones', 'DL')
  const nuevas = barajar(FIGURAS, azar).slice(omitidas)
  const orden: Figura[] = []
  while (nuevas.length + porRepetir > 0) {
    const anterior = orden.at(-1)
    const repite =
      orden.length > 3 && suerte(azar, porRepetir / (nuevas.length + porRepetir))
    const bolsa = repite ? FIGURAS.filter((una) => orden.includes(una) && una !== anterior) : nuevas
    const juntas = bolsa.filter((una) => anterior && sonContiguas(una, anterior))
    const lejos = bolsa.filter((una) => !juntas.includes(una))
    const alLado = lejos.length === 0 || (juntas.length > 0 && suerte(azar, caeAlLado))
    const figura = elegir(azar, alLado ? juntas : lejos)
    orden.push(figura)
    if (repite) porRepetir -= 1
    else nuevas.splice(nuevas.indexOf(figura), 1)
  }
  const tarda = Math.max(apuntar(quien, 'senalamiento_tiempo', 'DL'), orden.length * 2 + 6)
  const termina = tarda <= LIMITE - 5 ? tarda : null
  const segundos = repartirSegundos(azar, orden.length, (termina ?? LIMITE) - 4)
  const basta = suerte(azar, 0.65 + 0.15 * nivel.DL)
  return {
    senalamientos: orden.map((figura, i) => ({ figura, segundo: segundos[i]! })),
    termina,
    repite: { dice: elegir(azar, basta ? REPITE_BIEN : REPITE_A_MEDIAS), basta },
    nombra: suerte(azar, 0.2) ? entre(azar, 2, 8) : null,
  }
}

const NIVELES_VISOESPACIALES: readonly NivelVisoespacial[] = [1, 2, 3, 4]

/** Cambia dos de lugar, señala una ajena o vuelve a una que ya señaló. */
function equivocarSecuencia(azar: Azar, secuencia: readonly Figura[]): Figura[] {
  const suya = [...secuencia]
  const lugar = entre(azar, 0, suya.length - 2)
  switch (elegir(azar, ['orden', 'orden', 'ajena', 'repetida'] as const)) {
    case 'orden':
      ;[suya[lugar], suya[lugar + 1]] = [suya[lugar + 1]!, suya[lugar]!]
      break
    case 'ajena':
      suya[lugar + 1] = elegir(azar, FIGURAS.filter((una) => !secuencia.includes(una)))
      break
    case 'repetida':
      suya[lugar + 1] = suya[entre(azar, 0, lugar)]!
  }
  return suya
}

export function visoespacial({ azar, persona, nivel }: Quien): Hecho<CasoDeVisoespacial> {
  const ensayos: EnsayoAplicado[] = []
  const pequeno = persona.edad < 10 ? 0.15 : 0
  for (const uno of NIVELES_VISOESPACIALES) {
    const secuencia = SECUENCIAS_VISOESPACIALES[uno]
    const acierta = acotar(1.05 - 0.17 * uno + 0.2 * nivel.DL - pequeno, 0.05, 0.97)
    const poner = (ensayo: 1 | 2): boolean => {
      const bien = suerte(azar, acierta)
      const senaladas = bien ? secuencia : equivocarSecuencia(azar, secuencia)
      ensayos.push({ nivel: uno, ensayo, senaladas, habla: null, corrige: null })
      return bien
    }
    // Con dos fallos seguidos en un nivel, se termina.
    if (!poner(1) && !poner(2)) break
  }
  return { ensayos }
}

/** «ver-café»: empezó a decir una y rectificó. */
const aMedias = (dicho: string, corrige: string) =>
  `${/^[^aeiouáéíóú]*[aeiouáéíóú]/.exec(dicho)?.[0] ?? dicho}-${corrige}`

/** Una palabra cuesta menos que un color. */
const COLOR_FRENTE_A_PALABRA = 1.75

export function stroop(quien: Quien, forma: FormaStroop): Hecho<CasoDeStroop> {
  const { azar, nivel } = quien
  const palabras = palabrasStroop(forma)
  const lugares = palabras.map((_, i) => i)
  const deColor = barajar(lugares.filter((i) => palabras[i]!.pideColor), azar)
  const deLeer = barajar(lugares.filter((i) => !palabras[i]!.pideColor), azar)
  const deStroop = Math.min(apuntar(quien, `stroop${forma}_errores_stroop`, 'OM'), deColor.length)
  const otros = entre(azar, 0, nivel.OM < -0.5 ? 3 : 1)
  const desvios = Object.fromEntries(
    [...deColor.slice(0, deStroop), ...deLeer.slice(0, otros)].map((indice) => {
      const palabra = palabras[indice]!
      const buena = respuestaStroop(palabra)
      const otra = palabra.pideColor ? palabra.palabra : palabra.tinta
      // Donde la tinta y la palabra coinciden, equivocarse es decir una tercera.
      const mala = otra === buena ? (buena === 'rojo' ? 'verde' : 'rojo') : otra
      return [indice, suerte(azar, 0.3) ? aMedias(mala, buena) : mala]
    }),
  )
  const tarda = Math.min(apuntar(quien, `stroop${forma}_tiempo`, 'OM'), LIMITE_DE_STROOP - 10)
  const palabra =
    Math.round((100 * tarda) / (deLeer.length + deColor.length * COLOR_FRENTE_A_PALABRA)) / 100
  return {
    forma,
    desvios,
    ritmo: { palabra, color: Math.round(100 * palabra * COLOR_FRENTE_A_PALABRA) / 100 },
  }
}
