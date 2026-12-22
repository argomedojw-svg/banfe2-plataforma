import {
  calificar,
  DATOS,
  VARIABLES,
  variablesDelGrupo,
  type Evaluacion,
  type Naturales,
  type ResultadoConBaremo,
  type Variable,
} from '../../src/motor'
import { errataA } from '../../src/motor/erratas'
import type { Columna, GrupoNormativo, IdGrupo } from '../../src/motor/tipos'

export function grupo(id: IdGrupo): GrupoNormativo {
  const encontrado = DATOS.grupos.find((candidato) => candidato.id === id)
  if (!encontrado) throw new Error(`No existe el grupo ${id}`)
  return encontrado
}

/** Califica y exige que haya baremo. */
export function conBaremo(evaluacion: Evaluacion): ResultadoConBaremo {
  const resultado = calificar(evaluacion)
  if (resultado.tipo !== 'con-baremo') throw new Error(resultado.motivo)
  return resultado
}

/** El caso del manual, con los cambios que se indiquen. */
export function casoDelManual(cambios: Naturales = {}): Evaluacion {
  const { edad, escolaridad, naturales } = DATOS.caso_manual
  return { edad, escolaridad, naturales: { ...naturales, ...cambios } }
}

type Opcion = { aporta: number; natural: number }

/** Todo lo que puede aportar una puntuación sin tocar ninguna errata. */
function opcionesDe(g: GrupoNormativo, variable: Variable, via: 'codigo' | 'directa'): Opcion[] {
  if (via === 'directa') {
    const maximo = VARIABLES[variable].maximo ?? 0
    return Array.from({ length: maximo + 1 }, (_, n) => ({ aporta: n, natural: n }))
  }
  const fila = g.tablaA[variable] ?? []
  const contiene = (n: number) =>
    fila.filter((rango) => rango && n >= rango.min && (rango.max === null || n <= rango.max))
  return fila.flatMap((rango, i) => {
    if (!rango) return []
    for (let n = rango.min; n <= (rango.max ?? rango.min); n += 1) {
      const valido = VARIABLES[variable].esTiempo ? n > 0 : true
      if (valido && contiene(n).length === 1 && !errataA(g.id, variable, n)) {
        return [{ aporta: i + 1, natural: n }]
      }
    }
    return []
  })
}

/**
 * Inventa una evaluación completa cuya columna suma justo `objetivo`. Así cada fila de la
 * tabla B se prueba con el recorrido entero, no solo con la función que la busca.
 */
export function evaluacionQueSuma(
  id: IdGrupo,
  columna: Columna,
  objetivo: number,
): Evaluacion {
  const g = grupo(id)
  const pedidas = variablesDelGrupo(g)
  const naturales: Naturales = {}
  const enJuego: { variable: Variable; opciones: Opcion[] }[] = []
  for (const { variable, area, via } of pedidas) {
    const opciones = opcionesDe(g, variable, via)
    const [primera] = opciones
    if (!primera) throw new Error(`${variable} no tiene ningún valor sin errata en ${id}`)
    naturales[variable] = primera.natural
    if (columna === 'TOTAL' || columna === area) enJuego.push({ variable, opciones })
  }

  // Sumas alcanzables tras cada puntuación, y con qué opción se llega a cada una.
  const pasos = [new Map<number, Opcion | null>([[0, null]])]
  for (const { opciones } of enJuego) {
    const siguientes = new Map<number, Opcion | null>()
    for (const suma of (pasos.at(-1) ?? new Map()).keys() as Iterable<number>) {
      for (const opcion of opciones) {
        const nueva = suma + opcion.aporta
        if (nueva <= objetivo && !siguientes.has(nueva)) siguientes.set(nueva, opcion)
      }
    }
    pasos.push(siguientes)
  }
  let resto = objetivo
  for (let i = enJuego.length - 1; i >= 0; i -= 1) {
    const opcion = pasos[i + 1]?.get(resto)
    const puntuacion = enJuego[i]
    if (!opcion || !puntuacion) throw new Error(`${id} ${columna} no puede sumar ${objetivo}`)
    naturales[puntuacion.variable] = opcion.natural
    resto -= opcion.aporta
  }
  return { edad: g.edad[1], escolaridad: g.escolaridad?.[1] ?? null, naturales }
}
