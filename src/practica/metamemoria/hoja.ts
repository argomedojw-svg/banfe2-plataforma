import {
  calificarMetamemoria,
  calificarRecuerdo,
  ENSAYOS_DE_METAMEMORIA,
  PALABRAS_DE_METAMEMORIA,
} from '../../motor'
import { contar, enumerar, escribirNumero } from '../../ui/textos'
import { HOJA_SIN_ENSAYOS, type HojaDeEnsayos } from '../ensayos'
import type { Total } from '../reto'
import { claveDeEnsayo, type CasoDeMetamemoria } from './casos'

export interface HojaDeMetamemoria extends HojaDeEnsayos {
  /** Por ensayo, cuántas dijo que aprendería. */
  predicciones: Readonly<Record<string, number | null>>
}

export const HOJA_DE_METAMEMORIA: HojaDeMetamemoria = { ...HOJA_SIN_ENSAYOS, predicciones: {} }

export const NUMEROS_DE_ENSAYO: readonly number[] = Array.from(
  { length: ENSAYOS_DE_METAMEMORIA },
  (_, i) => i + 1,
)

const sumar = (valores: readonly number[]) => valores.reduce((suma, valor) => suma + valor, 0)
const nombrar = (palabras: readonly string[]) =>
  enumerar([...new Set(palabras)].map((palabra) => `«${palabra}»`))

/** «8 − 6 = 2» o «5 − 8 = −3. Se anota 3, sin el signo». */
export function explicarError(prediccion: number, recordadas: number): string {
  const diferencia = prediccion - recordadas
  const resta = `${prediccion} − ${recordadas} = ${escribirNumero(diferencia)}.`
  if (diferencia > 0) return `${resta} Predijo de más: es positivo.`
  if (diferencia === 0) return `${resta} Acertó.`
  return `${resta} Predijo de menos: es negativo, y se anota ${-diferencia}, sin el signo.`
}

/**
 * Todo lo que se calcula al pie de la tabla. Si una predicción quedó en blanco se usa la que dio la
 * persona: olvidarla ya se corrige aparte.
 */
export function totalesDeMetamemoria(
  caso: CasoDeMetamemoria,
  hoja: Pick<HojaDeMetamemoria, 'ensayos' | 'predicciones'>,
) {
  const dichos = caso.ensayos.map((_, i) => hoja.ensayos[claveDeEnsayo(i)] ?? [])
  const predichas = caso.ensayos.map(
    ({ prediccion }, i) => hoja.predicciones[claveDeEnsayo(i)] ?? prediccion,
  )
  const recuerdo = calificarRecuerdo(dichos)
  const { diferencias, positivos, negativos } = calificarMetamemoria(
    predichas.map((prediccion, i) => ({ prediccion, recordadas: recuerdo[i]!.recordadas })),
  )
  const todas = recuerdo.flatMap(({ tipos }, i) =>
    tipos.map((tipo, lugar) => {
      const palabra = dichos[i]![lugar]!
      return { palabra, tipo, ajena: !(PALABRAS_DE_METAMEMORIA as readonly string[]).includes(palabra) }
    }),
  )
  const intrusiones = todas.filter(({ tipo }) => tipo === 'intrusión')
  const repetidas = todas.filter(({ tipo }) => tipo === 'perseveración')
  const vuelven = repetidas.filter(({ ajena }) => ajena)
  const conError = diferencias.filter((una) => una !== 0).length
  const sumandos = (signo: 1 | -1) =>
    diferencias.filter((una) => una * signo > 0).map((una) => Math.abs(una))
  const explicarSuma = (signo: 1 | -1, cuantos: number) => {
    const partes = sumandos(signo)
    const lado = signo === 1 ? 'de más' : 'de menos'
    if (partes.length === 0) return `En ningún ensayo predijo ${lado}.`
    if (partes.length === 1) return `Solo en un ensayo predijo ${lado}: ${cuantos}.`
    return `Predijo ${lado} en ${partes.length} ensayos: ${partes.join(' + ')} = ${cuantos}.`
  }
  const alSumar = (signo: 1 | -1) => [
    {
      valor: sumandos(signo).length,
      porque: 'Contaste los ensayos. Aquí se suman las diferencias.',
    },
    { valor: Math.abs(positivos - negativos), porque: 'Restaste unos de otros. No se compensan: van aparte.' },
    { valor: positivos + negativos, porque: 'Sumaste los dos tipos. Cada uno tiene su casilla.' },
  ]

  const porEnsayo: Total[] = recuerdo.map(({ recordadas, tipos }, i) => ({
    clave: `total-${i + 1}`,
    rotulo: `Total, ensayo ${i + 1}`,
    valor: recordadas,
    regla: 'metamemoria.total',
    porque:
      tipos.length === recordadas
        ? `Dijo ${contar(recordadas, 'palabra', 'palabras')} de la lista.`
        : `Dijo ${tipos.length}, y ${recordadas} son de la lista sin repetir.`,
    trampas: [
      { valor: tipos.length, porque: 'Contaste también las que no son de la lista o las repetidas.' },
    ],
  }))
  const errores: Total[] = diferencias.map((diferencia, i) => {
    const { recordadas, tipos } = recuerdo[i]!
    const prediccion = predichas[i]!
    return {
      clave: `error-${i + 1}`,
      rotulo: `Error, ensayo ${i + 1}`,
      valor: Math.abs(diferencia),
      regla: 'metamemoria.error',
      porque: explicarError(prediccion, recordadas),
      trampas: [
        ...(diferencia === 0
          ? []
          : [
              {
                valor: -Math.abs(diferencia),
                porque: 'El número va sin el signo. Hacia qué lado fue se ve al sumar.',
              },
            ]),
        {
          valor: Math.abs(prediccion - tipos.length),
          porque: 'Restaste todas las palabras que dijo. Solo cuentan las correctas.',
          regla: 'metamemoria.total',
        },
      ],
      conSigno: true,
    }
  })
  const alPie: Total[] = [
    {
      clave: 'intrusiones',
      rotulo: 'Intrusiones',
      valor: intrusiones.length,
      regla: 'metamemoria.intrusion',
      porque:
        intrusiones.length === 0
          ? 'Todas las palabras que dijo son de la lista.'
          : `${intrusiones.length === 1 ? 'No está' : 'No están'} en la lista: ${nombrar(intrusiones.map(({ palabra }) => palabra))}.`,
      trampas: [
        {
          valor: todas.filter(({ ajena }) => ajena).length,
          porque: 'Contaste también las veces que volvió. Desde la segunda es perseveración.',
          regla: 'metamemoria.perseveracion',
        },
      ],
    },
    {
      clave: 'perseveraciones',
      rotulo: 'Perseveraciones',
      valor: repetidas.length,
      regla: 'metamemoria.perseveracion',
      porque:
        repetidas.length === 0
          ? 'No repitió ninguna en un ensayo, ni volvió una palabra ajena.'
          : [
              vuelven.length > 0
                ? `Vuelve en otro ensayo: ${nombrar(vuelven.map(({ palabra }) => palabra))}.`
                : '',
              repetidas.length > vuelven.length
                ? `Repetida en un mismo ensayo: ${nombrar(repetidas.filter(({ ajena }) => !ajena).map(({ palabra }) => palabra))}.`
                : '',
            ]
              .filter(Boolean)
              .join(' '),
      trampas: [
        {
          valor: repetidas.length - vuelven.length,
          porque: 'Falta la palabra ajena que volvió: desde la segunda vez es perseveración.',
        },
      ],
    },
    {
      clave: 'positivos',
      rotulo: 'Errores positivos',
      valor: positivos,
      regla: 'metamemoria.positivos',
      porque: explicarSuma(1, positivos),
      trampas: alSumar(1),
    },
    {
      clave: 'negativos',
      rotulo: 'Errores negativos',
      valor: negativos,
      regla: 'metamemoria.negativos',
      porque: explicarSuma(-1, negativos),
      trampas: alSumar(-1),
    },
    {
      clave: 'errores',
      rotulo: 'Total de errores',
      valor: conError,
      regla: 'metamemoria.total-errores',
      porque: `En ${contar(conError, 'ensayo', 'ensayos')} la predicción y el total no coinciden.`,
      trampas: [
        {
          valor: sumar([positivos, negativos]),
          porque:
            'Sumaste los puntos. El ejemplo del manual cuenta los ensayos con error, y su texto no lo aclara.',
        },
      ],
    },
  ]
  return { porEnsayo, errores, alPie, todos: [...porEnsayo, ...errores, ...alPie] }
}
