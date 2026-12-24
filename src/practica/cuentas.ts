import type { IdRegla } from '../contenido/reglas'
import { pasarASegundos } from './cierre'
import type { FilaDeResumen } from './codigos'
import type { Definicion } from './definicion'
import type { HojaConTotales, Total } from './reto'
import type { DatosDelCaso, Decision } from './tipos'

/** Una cifra que hay que sacar de la hoja de registro. */
export interface Cuenta extends Total {
  /** Lo que marca el cronómetro: no se cuenta, se pasa a segundos. */
  reloj?: number
}

export interface CuentasDeLaHoja {
  cuentas: readonly Cuenta[]
  /** Las que pasan a la hoja de resumen. */
  resumen: readonly FilaDeResumen[]
}

/** La misma cuenta que se pide en la práctica guiada, sin la pregunta. */
export function comoCuenta(clave: string, rotulo: string, decision: Decision): Cuenta {
  if (decision.tipo !== 'numero') throw new Error(`«${rotulo}» no es una cuenta`)
  const { regla, correcto: valor, porque, trampas } = decision
  return { clave, rotulo, valor, regla, porque, trampas }
}

export const conReloj = (clave: string, regla: IdRegla, segundos: number): Cuenta => ({
  ...comoCuenta(clave, 'Tiempo', pasarASegundos(regla, segundos)),
  reloj: segundos,
})

export function cuentasDe<C extends DatosDelCaso, M, H extends HojaConTotales>(
  { guion, resumen, reto }: Definicion<C, M, H>,
  caso: C,
): CuentasDeLaHoja {
  const { hoja } = guion(caso).at(-1)!.escena
  const tiempos = reto.momentos(caso).flatMap((momento): Cuenta[] => {
    if (momento.tipo !== 'acto' || !momento.reloj?.casilla) return []
    const { casilla, reglas } = momento.reloj
    return [conReloj(casilla, reglas.tiempo, hoja.totales[casilla]!)]
  })
  return { cuentas: [...tiempos, ...reto.totales(caso, hoja)], resumen }
}
