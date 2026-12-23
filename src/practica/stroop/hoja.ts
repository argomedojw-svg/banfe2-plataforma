import {
  calificarStroop,
  MAXIMO_STROOP,
  type FormaStroop,
  type MarcaStroop,
  type Variable,
} from '../../motor'
import type { IdRegla } from '../../contenido/reglas'
import type { FilaDeResumen } from '../codigos'
import type { HojaConTotales, Total } from '../reto'
import { esParcial, marcaEn, type CasoDeStroop } from './casos'

export type Aviso = 'leer' | 'color'

export interface HojaDeStroop extends HojaConTotales {
  /** Solo lo que no lleva palomita. */
  marcas: Readonly<Record<number, MarcaStroop>>
  /** Cuántas palabras van ya marcadas. */
  leidas: number
  /** En la forma B, lo que se dijo antes de cada columna, por su número. */
  avisos: Readonly<Record<number, { dice: Aviso; tarde: boolean }>>
}

export const HOJA_DE_STROOP: HojaDeStroop = { marcas: {}, leidas: 0, avisos: {}, totales: {} }

type ReglaComun =
  | 'material'
  | 'edad'
  | 'consigna'
  | 'registro'
  | 'stroop'
  | 'no-stroop'
  | 'parcial'
  | 'aciertos'
  | 'tiempo'
  | 'limite'

/** Las dos formas repiten sus reglas, cada una con su cita. */
export const reglaDe = (forma: FormaStroop, regla: ReglaComun) =>
  `stroop-${forma === 'A' ? 'a' : 'b'}.${regla}` as const satisfies IdRegla

export const resumenDeStroop = (forma: FormaStroop): FilaDeResumen[] => [
  { variable: `stroop${forma}_aciertos` satisfies Variable, rotulo: 'Aciertos', clave: 'aciertos' },
  { variable: `stroop${forma}_tiempo` satisfies Variable, rotulo: 'Tiempo', clave: 'tiempo' },
  {
    variable: `stroop${forma}_errores_stroop` satisfies Variable,
    rotulo: 'Errores Stroop',
    clave: 'stroop',
  },
]

/** Los tres totales de la hoja, con las cuentas que se suelen hacer mal. */
export function totalesDeStroop(caso: CasoDeStroop, marcas: HojaDeStroop['marcas']): Total[] {
  const { forma } = caso
  const { aciertos, erroresStroop, erroresNoStroop, omitidas } = calificarStroop(forma, marcas)
  const errores = erroresStroop + erroresNoStroop
  // Solo se puede saber cuáles fueron parciales si están bien marcados.
  const parciales = (deStroop: boolean) =>
    Object.keys(marcas).filter((clave) => {
      const indice = Number(clave)
      if (marcas[indice] !== 'error' || marcaEn(caso, indice) !== 'error') return false
      return esParcial(caso.desvios[indice] ?? null) && seraStroop(caso, indice) === deStroop
    }).length
  const donde = forma === 'A' ? 'palabras subrayadas' : 'columnas de «color»'
  const lasOtras = forma === 'A' ? 'palabras sin subrayar' : 'columnas de «leer»'
  const hay = (cuantas: number, cuales: string) =>
    `${cuantas === 0 ? 'No hay ninguna X' : `Hay ${cuantas} X`} en ${cuales}.`
  const sinCorregidas = 'Dejaste fuera las que corrigió: una equivocación parcial también cuenta.'
  const sinOmitir = { omitidas, aciertos: MAXIMO_STROOP - errores }
  return [
    {
      clave: 'stroop',
      rotulo: 'Errores Stroop',
      valor: erroresStroop,
      regla: reglaDe(forma, 'stroop'),
      porque: hay(erroresStroop, donde),
      trampas: [
        {
          valor: errores,
          porque: `Esas son todas las X. Las de ${lasOtras} van aparte.`,
          regla: reglaDe(forma, 'no-stroop'),
        },
        {
          valor: erroresStroop - parciales(true),
          porque: sinCorregidas,
          regla: reglaDe(forma, 'parcial'),
        },
      ],
    },
    {
      clave: 'no-stroop',
      rotulo: 'Errores no Stroop',
      valor: erroresNoStroop,
      regla: reglaDe(forma, 'no-stroop'),
      porque: hay(erroresNoStroop, lasOtras),
      trampas: [
        {
          valor: errores,
          porque: `Esas son todas las X. Las de ${donde} son errores Stroop.`,
          regla: reglaDe(forma, 'stroop'),
        },
        {
          valor: erroresNoStroop - parciales(false),
          porque: sinCorregidas,
          regla: reglaDe(forma, 'parcial'),
        },
      ],
    },
    {
      clave: 'aciertos',
      rotulo: 'Aciertos',
      valor: aciertos,
      regla: reglaDe(forma, 'aciertos'),
      porque: `${[MAXIMO_STROOP, erroresStroop, erroresNoStroop, ...(omitidas > 0 ? [omitidas] : [])].join(' − ')} = ${aciertos}: de las 84, menos los dos tipos de error${omitidas > 0 ? ' y las que no leyó' : ''}.`,
      trampas: [
        ...(omitidas > 0
          ? [
              {
                valor: sinOmitir.aciertos,
                porque: `Contaste como aciertos las ${omitidas} palabras que se saltó. No las leyó.`,
              },
            ]
          : []),
        {
          valor: aciertos + erroresNoStroop,
          porque: 'Faltan por restar los errores no Stroop. Tampoco son aciertos.',
        },
        {
          valor: aciertos + erroresStroop,
          porque: 'Faltan por restar los errores Stroop.',
        },
        { valor: MAXIMO_STROOP, porque: 'Ese es el máximo posible. Hay que restar lo que falló.' },
      ],
    },
  ]
}

/** Si un fallo en esa palabra sería error Stroop. */
export function seraStroop({ forma }: Pick<CasoDeStroop, 'forma'>, indice: number): boolean {
  return calificarStroop(forma, { [indice]: 'error' }).erroresStroop === 1
}
