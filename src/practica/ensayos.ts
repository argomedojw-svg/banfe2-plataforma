import type { IdRegla } from '../contenido/reglas'
import type { Ensayos } from '../detalle/ensayos'
import { alinear } from './alinear'
import type { HojaConTotales } from './reto'
import type { Cotejo } from './tipos'

export { claveDe, ensayosDe, leerClave } from '../detalle/ensayos'

/** Una hoja con una columna por ensayo: en cada una, lo que dijo o señaló, en orden. */
export interface HojaDeEnsayos extends HojaConTotales {
  ensayos: Ensayos
  /** Dónde se anota ahora. `null` al calificar: se ve la hoja entera. */
  abierto: string | null
  /** Listas que no le corresponden: se cruzan con una raya. */
  tachadas?: readonly number[]
}

export const HOJA_SIN_ENSAYOS: HojaDeEnsayos = { ensayos: {}, abierto: null, totales: {} }

export function anotarEnsayo<H extends HojaDeEnsayos>(
  hoja: H,
  clave: string,
  dicho: readonly string[],
): H {
  return { ...hoja, abierto: clave, ensayos: { ...hoja.ensayos, [clave]: dicho } }
}

/** Compara lo anotado en orden con lo que ocurrió en orden, sin arrastrar un olvido. */
export function cotejarSecuencia<T>(
  cotejo: Cotejo,
  { donde, regla, suya, correcta, escribir, noEsta, porque }: {
    donde: string
    regla: IdRegla
    suya: readonly T[]
    correcta: readonly T[]
    escribir: (una: T) => string
    /** Lo que se dice cuando se anotó algo que no ocurrió: «No la señaló». */
    noEsta: string
    porque: string
  },
): void {
  const cambios = alinear(suya, correcta).filter(({ tipo }) => tipo !== 'igual')
  if (cambios.length === 0 && correcta.length > 0) return cotejo.bien(regla)
  for (const cambio of cambios) {
    const suyo = cambio.tipo === 'falta' ? null : cambio.suya
    const bueno = cambio.tipo === 'sobra' ? null : cambio.correcta
    cotejo.mal({
      regla,
      donde: `${donde}, n.º ${(bueno ?? suyo)! + 1}`,
      tuyo: suyo === null ? 'Sin anotar' : escribir(suya[suyo]!),
      correcto: bueno === null ? noEsta : escribir(correcta[bueno]!),
      porque,
    })
  }
}
