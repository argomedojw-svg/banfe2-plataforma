import {
  clasificarFluidez,
  contarFluidez,
  LIMITE_DE_FLUIDEZ,
  type ClaseDeVerbo,
} from '../../motor'
import { contar, enumerar } from '../../ui/textos'
import type { HojaConTotales, Total } from '../reto'
import { palabrasDe, type CasoDeFluidez } from './casos'

/** Lo que se escribe junto a una palabra. Sin marca, es un acierto. */
export type MarcaDeFluidez = Exclude<ClaseDeVerbo, 'acierto'>

export const MARCAS_DE_FLUIDEZ: readonly MarcaDeFluidez[] = ['perseveración', 'intrusión', 'sin regla']

export interface LineaDeFluidez {
  palabra: string
  marca: MarcaDeFluidez | null
}

export interface HojaDeFluidez extends HojaConTotales {
  lineas: readonly LineaDeFluidez[]
}

export const HOJA_DE_FLUIDEZ: HojaDeFluidez = { lineas: [], totales: {} }

/** Las líneas de una persona, con la marca que le toca a cada una. */
export function lineasDe(caso: CasoDeFluidez): (LineaDeFluidez & { segundo: number })[] {
  const palabras = palabrasDe(caso)
  const clases = clasificarFluidez(palabras, caso.persona.edad)
  return palabras.map(({ dicha, segundo }, i) => ({
    palabra: dicha,
    segundo,
    marca: clases[i] === 'acierto' ? null : clases[i]!,
  }))
}

/** Lo que dijo dentro del minuto hasta un momento, sin calificar. */
export const oidasHasta = (caso: CasoDeFluidez, segundo: number) =>
  palabrasDe(caso).filter((una) => una.segundo <= Math.min(segundo, LIMITE_DE_FLUIDEZ))

/** Los tres conteos de una hoja, con los errores de cuenta que se reconocen. */
export function totalesDeFluidez({ lineas }: HojaDeFluidez): Total[] {
  const { aciertos, perseveraciones, intrusiones } = contarFluidez(
    lineas.map(({ marca }) => marca ?? 'acierto'),
  )
  const sinRegla = lineas.length - aciertos - perseveraciones - intrusiones
  const con = (marca: MarcaDeFluidez) => lineas.filter((una) => una.marca === marca)
  const repetidas = [...new Set(con('perseveración').map(({ palabra }) => palabra))]
  const nombrar = (palabras: readonly string[]) => enumerar(palabras.map((una) => `«${una}»`))
  return [
    {
      clave: 'intrusiones',
      rotulo: 'Intrusiones',
      valor: intrusiones,
      regla: 'fluidez.intrusiones',
      porque:
        intrusiones === 0
          ? 'Todo lo que dijo son verbos.'
          : `${nombrar(con('intrusión').map(({ palabra }) => palabra))}: ${intrusiones === 1 ? 'no es un verbo' : 'no son verbos'}.`,
      trampas:
        sinRegla === 0
          ? []
          : [
              {
                valor: intrusiones + sinRegla,
                porque: 'Contaste un verbo conjugado. Intrusión es lo que no es un verbo.',
              },
            ],
    },
    {
      clave: 'perseveraciones',
      rotulo: 'Perseveraciones',
      valor: perseveraciones,
      regla: 'fluidez.perseveraciones',
      porque:
        perseveraciones === 0
          ? 'No volvió a ningún verbo.'
          : `Volvió a ${nombrar(repetidas)}: ${contar(perseveraciones, 'vez', 'veces')}.`,
      trampas: [
        {
          valor: perseveraciones + repetidas.length,
          porque: 'Contaste también la primera vez que lo dijo, que es un acierto.',
        },
      ],
    },
    {
      clave: 'aciertos',
      rotulo: 'Aciertos',
      valor: aciertos,
      regla: 'fluidez.aciertos',
      porque:
        aciertos === lineas.length
          ? `${contar(aciertos, 'verbo', 'verbos')}, ninguno repetido.`
          : [
              contar(lineas.length, 'palabra', 'palabras'),
              ...(perseveraciones > 0
                ? [contar(perseveraciones, 'perseveración', 'perseveraciones')]
                : []),
              ...(intrusiones > 0 ? [contar(intrusiones, 'intrusión', 'intrusiones')] : []),
              ...(sinRegla > 0 ? [`${sinRegla} sin infinitivo`] : []),
            ]
              .join(' − ')
              .concat(` = ${aciertos}.`),
      trampas: [
        {
          valor: lineas.length,
          porque: 'Ese es el número de líneas escritas. Falta quitar lo que no es acierto.',
        },
        {
          valor: aciertos + perseveraciones,
          regla: 'fluidez.perseveraciones',
          porque: 'No quitaste las perseveraciones.',
        },
        {
          valor: aciertos + intrusiones,
          regla: 'fluidez.intrusiones',
          porque: 'No quitaste las intrusiones.',
        },
        {
          valor: aciertos - repetidas.length,
          regla: 'fluidez.perseveraciones',
          porque: 'Quitaste también la primera vez que dijo el verbo repetido. Esa es un acierto.',
        },
      ],
    },
  ]
}
