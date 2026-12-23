import {
  calificarLista,
  LISTAS,
  ordenar,
  type NumeroDeLista,
  type PalabraDicha,
} from '../../motor'
import { enumerar } from '../../ui/textos'
import { ensayosDe, type HojaDeEnsayos } from '../ensayos'
import type { Total } from '../reto'

/** Veces que pasa por encima de una palabra que olvidó: es una omisión, no un error de orden. */
export function contarSaltos(lista: NumeroDeLista, dichas: readonly string[]): number {
  const orden = ordenar(LISTAS[lista])
  const lugares = dichas.filter((una) => orden.includes(una)).map((una) => orden.indexOf(una))
  return lugares.filter((lugar, i) => {
    const saltadas = i > 0 ? orden.slice(lugares[i - 1]! + 1, lugar) : []
    return saltadas.some((una) => !dichas.includes(una))
  }).length
}

/** Cuántas palabras llevan un número distinto del impreso. */
export function contarDistintas(lista: NumeroDeLista, dichas: readonly string[]): number {
  const orden = ordenar(LISTAS[lista])
  return dichas.filter((una, i) => orden.includes(una) && orden.indexOf(una) !== i).length
}

const sumar = (valores: readonly number[]) => valores.reduce((suma, valor) => suma + valor, 0)

/** «Árbol» e «Imán» (2 veces) */
const nombrar = (dichas: readonly PalabraDicha[]) => {
  const palabras = dichas.map(({ palabra }) => palabra)
  return enumerar(
    [...new Set(palabras)].map((palabra) => {
      const veces = palabras.filter((otra) => otra === palabra).length
      return `«${palabra}»${veces > 1 ? ` (${veces} veces)` : ''}`
    }),
  )
}

/** Los cuatro datos al pie de cada lista, en el orden del protocolo. */
function totalesDeLista(lista: NumeroDeLista, hoja: HojaDeEnsayos): Total[] {
  const dichos = ensayosDe(hoja, lista)
  const { ensayos, ensayo, erroresDeOrden, perseveraciones, intrusiones } = calificarLista(
    LISTAS[lista],
    dichos,
  )
  const todas = ensayos.flatMap(({ palabras }) => palabras)
  const ajenas = todas.filter(({ palabra }) => !LISTAS[lista].includes(palabra))
  const repetidas = todas.filter(({ tipo }) => tipo === 'perseveración')
  const vuelven = repetidas.filter((una) => ajenas.includes(una))
  const enElMismo = repetidas.filter((una) => !ajenas.includes(una))
  const enBlanco = dichos.filter((dichas) => dichas.length === 0).length
  const conAlgoDeMas = ensayos.findIndex(({ palabras, lograda }, i) => {
    const suyas = palabras.filter(({ tipo }) => tipo === 'de la lista')
    return (
      !lograda &&
      suyas.length === LISTAS[lista].length &&
      suyas.every(({ desordenada }) => !desordenada) &&
      dichos[i]!.length > suyas.length
    )
  })
  const deLaLista = `lista ${lista}`
  return [
    {
      clave: `ensayo-${lista}`,
      rotulo: `N.º de ensayo, ${deLaLista}`,
      valor: ensayo,
      regla: 'ordenamiento.ensayo',
      porque:
        ensayo === 0
          ? 'No la logró en ninguno de los cinco ensayos: se anota un cero.'
          : `La dijo completa y en orden en el ensayo ${ensayo}.`,
      trampas: [
        ...(ensayo === 0
          ? [{ valor: dichos.length, porque: 'Un 5 diría que la logró en el quinto, y no la logró.' }]
          : []),
        ...(enBlanco > 0
          ? [
              {
                valor: ensayo - enBlanco,
                regla: 'ordenamiento.en-blanco' as const,
                porque: 'El ensayo que quedó en blanco también cuenta en la numeración.',
              },
            ]
          : []),
        ...(conAlgoDeMas >= 0
          ? [
              {
                valor: conAlgoDeMas + 1,
                porque: `En el ensayo ${conAlgoDeMas + 1} hubo una palabra de más. El manual no dice si vale; aquí se pide la lista exacta.`,
              },
            ]
          : []),
      ],
    },
    {
      clave: `orden-${lista}`,
      rotulo: `Errores de orden, ${deLaLista}`,
      valor: erroresDeOrden,
      regla: 'ordenamiento.orden',
      porque:
        erroresDeOrden === 0
          ? 'Ninguna palabra va antes, en el alfabeto, que la anterior que dijo.'
          : `Palabras que van antes, en el alfabeto, que la anterior: ${nombrar(todas.filter(({ desordenada }) => desordenada))}. En total, ${erroresDeOrden}.`,
      trampas: [
        {
          valor: erroresDeOrden + sumar(dichos.map((dichas) => contarSaltos(lista, dichas))),
          porque:
            'Contaste también los saltos que dejan las palabras olvidadas. Se califica lo que dijo, no lo que omitió.',
        },
        {
          valor: sumar(dichos.map((dichas) => contarDistintas(lista, dichas))),
          porque:
            'Comparaste cada número con el impreso. Aquí solo se mira si una palabra va antes que la anterior.',
        },
      ],
    },
    {
      clave: `perseveraciones-${lista}`,
      rotulo: `Perseveraciones, ${deLaLista}`,
      valor: perseveraciones,
      regla: 'ordenamiento.perseveracion',
      porque:
        perseveraciones === 0
          ? 'No repitió palabras en un ensayo ni volvió una intrusión.'
          : [
              vuelven.length > 0 ? `Intrusión que vuelve: ${nombrar(vuelven)}.` : '',
              enElMismo.length > 0 ? `Repetida en un mismo ensayo: ${nombrar(enElMismo)}.` : '',
              `En total, ${perseveraciones}.`,
            ]
              .filter(Boolean)
              .join(' '),
      trampas: [
        {
          valor: perseveraciones - vuelven.length,
          porque: `Falta ${nombrar(vuelven)}: una intrusión que vuelve en otro ensayo ya es perseveración.`,
        },
      ],
    },
    {
      clave: `intrusiones-${lista}`,
      rotulo: `Intrusiones, ${deLaLista}`,
      valor: intrusiones,
      regla: 'ordenamiento.intrusion',
      porque:
        intrusiones === 0
          ? 'Todas las palabras que dijo son de la lista.'
          : `${intrusiones === 1 ? 'No está' : 'No están'} en la lista: ${enumerar([...new Set(ajenas.map(({ palabra }) => `«${palabra}»`))])}.`,
      trampas: [
        {
          valor: ajenas.length,
          regla: 'ordenamiento.perseveracion',
          porque: 'Contaste también las veces que volvió. Desde la segunda es perseveración.',
        },
      ],
    },
  ]
}

export function totalesDeOrdenamiento(
  listas: readonly NumeroDeLista[],
  hoja: HojaDeEnsayos,
): Total[] {
  return listas.flatMap((lista) => totalesDeLista(lista, hoja))
}
