import { calificarSerie, serieImpresa, SERIES, type Serie } from '../../motor'
import type { FilaDeResumen } from '../codigos'
import type { HojaConTotales, Total } from '../reto'
import type { Trampa } from '../tipos'
import { conMayuscula, enumerar } from '../../ui/textos'
import { escribirCuenta, reglaDe, TAREAS } from './casos'

export interface HojaDeSerie extends HojaConTotales {
  /** Lo que dijo, casilla por casilla. `null`: quedó un hueco. */
  anotadas: Readonly<Partial<Record<Serie, readonly (number | null)[]>>>
  /** La tarea que se está aplicando. `null` al calificar: se ven todas. */
  abierta: Serie | null
  /** Las que no le corresponden: se cruzan con una raya. */
  tachadas: readonly Serie[]
  /** Las que llevan la cuenta y su signo debajo de cada casilla. */
  revisadas?: readonly Serie[]
}

export const HOJA_DE_SERIE: HojaDeSerie = {
  anotadas: {},
  abierta: null,
  tachadas: [],
  totales: {},
}

/** Lo anotado en una tarea, sin los huecos. */
export const anotadasEn = ({ anotadas }: HojaDeSerie, serie: Serie): number[] =>
  (anotadas[serie] ?? []).filter((numero) => numero !== null)

export const resumenDeSerie = (serie: Serie): FilaDeResumen[] => [
  {
    variable: `${serie}_aciertos`,
    rotulo: `Aciertos${TAREAS[serie].en}`,
    clave: `${serie}-aciertos`,
  },
  { variable: `${serie}_tiempo`, rotulo: `Tiempo${TAREAS[serie].en}`, clave: `${serie}-tiempo` },
]

/** Los dos totales de una tarea, con las cuentas que se suelen hacer mal. */
export function totalesDeSerie(serie: Serie, dichas: readonly number[]): Total[] {
  const { respuestas, aciertos, errores } = calificarSerie(serie, dichas)
  const { inicio, maximo } = SERIES[serie]
  const { en, cambia } = TAREAS[serie]
  const impresos = serieImpresa(serie)
  const comoLaHoja = respuestas.filter(({ dicha }, i) => dicha === impresos[i]).length
  const anterior = reglaDe(serie, 'anterior')
  const todas = cambia.replace(/^(baja|sube)/, '$1n')
  const malas = respuestas.flatMap(({ dicha, esperada, esAcierto }) =>
    esAcierto
      ? []
      : [{ dicha, cuenta: `${escribirCuenta(serie, esperada - SERIES[serie].paso)} son ${esperada}` }],
  )
  const conLaHoja = (valor: number, cuales: string): Trampa => ({
    valor,
    porque: `Esas son las que ${cuales} con el número impreso. Después de un error, la persona sigue desde su propio número, no desde el de la hoja.`,
  })
  return [
    {
      clave: `${serie}-aciertos`,
      rotulo: `Aciertos${en}`,
      valor: aciertos,
      regla: anterior,
      porque:
        errores === 0
          ? `Cada una de las ${respuestas.length} ${cambia} desde la anterior.`
          : `De ${respuestas.length} respuestas, ${aciertos} ${todas} desde la anterior.`,
      trampas: [
        conLaHoja(comoLaHoja, 'coinciden'),
        {
          valor: respuestas.length,
          porque: `Ese es el número de respuestas, y ${errores === 1 ? 'una no es correcta' : `${errores} no son correctas`}.`,
        },
        {
          valor: aciertos + 1,
          porque: `¿Contaste el ${inicio}? El número de partida no se registra.`,
          regla: reglaDe(serie, 'inicio'),
        },
      ],
    },
    {
      clave: `${serie}-errores`,
      rotulo: `Errores${en}`,
      valor: errores,
      regla: anterior,
      porque:
        malas.length === 0
          ? `Ninguna respuesta se aparta: todas ${todas}.`
          : `${
              malas.length === 1
                ? `Solo el ${malas[0]!.dicha}: ${malas[0]!.cuenta}`
                : conMayuscula(enumerar(malas.map(({ dicha, cuenta }) => `el ${dicha} (${cuenta})`)))
            }. Las demás salen bien de la anterior, aunque no sean las impresas.`,
      trampas: [
        conLaHoja(respuestas.length - comoLaHoja, 'no coinciden'),
        ...(serie === 'suma'
          ? []
          : [
              {
                valor: maximo - aciertos,
                porque: 'Contaste las casillas vacías. Una respuesta que no dio no es un error.',
                regla: 'resta.vacias',
              } as const,
            ]),
      ],
    },
  ]
}
