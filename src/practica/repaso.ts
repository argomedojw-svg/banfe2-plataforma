import type { IdRegla } from '../contenido/reglas'
import { REGLAS } from '../contenido/reglas'
import type { IdSubprueba } from '../contenido/tipos'
import { CASOS_DE_CARTAS } from './cartas/casos'
import { elegidasPorDefecto, guionDeCartas } from './cartas/guion'
import { reglasDelRenglon } from './cartas/marcas'
import { CASOS_DE_LABERINTOS } from './laberintos/casos'
import { guionDeLaberintos } from './laberintos/guion'
import type { Decision, Paso } from './tipos'

/** Un momento de un caso en el que se pone a prueba una regla. */
export interface Parada {
  subprueba: IdSubprueba
  caso: string
  paso: number
  /** Qué decisiones del paso se preguntan. */
  decisiones: readonly number[]
}

type Prueba = (decision: Decision) => boolean

/** Todo lo que se demuestra saber al contestar bien, y lo que se puede romper al fallar. */
export function reglasDeDecision(decision: Exclude<Decision, { tipo: 'marcas' }>): IdRegla[] {
  const otras = decision.tipo === 'opcion' ? decision.opciones.flatMap(({ regla }) => regla ?? []) : []
  return [...new Set([decision.regla, ...otras])]
}

function buscar(
  subprueba: IdSubprueba,
  caso: string,
  pasos: readonly Paso<unknown>[],
  prueba: Prueba,
): Parada[] {
  return pasos.flatMap(({ decisiones }, paso) => {
    const suyas = decisiones.flatMap((decision, i) => (prueba(decision) ? [i] : []))
    return suyas.length > 0 ? [{ subprueba, caso, paso, decisiones: suyas }] : []
  })
}

/** Todos los momentos en que aparece una regla, en los tres casos de su subprueba. */
export function paradasDe(regla: IdRegla): Parada[] {
  const esDeLaRegla: Prueba = (decision) =>
    decision.tipo !== 'marcas' && reglasDeDecision(decision).includes(regla)
  if (REGLAS[regla].subprueba === 'laberintos') {
    return CASOS_DE_LABERINTOS.flatMap((caso) =>
      buscar('laberintos', caso.id, guionDeLaberintos(caso), esDeLaRegla),
    )
  }
  return CASOS_DE_CARTAS.flatMap((caso) =>
    buscar('cartas', caso.id, guionDeCartas(caso, elegidasPorDefecto(caso)), (decision) => {
      if (decision.tipo !== 'marcas') return esDeLaRegla(decision)
      const { numero, letras, criterio, abreSerie } = caso.jugadas[decision.ensayo - 1]!
      // Una carta que coincide en una sola cosa no enseña a mirar todas las coincidencias.
      if (!criterio || (regla === 'cartas.coincidencias' && letras.length < 2)) return false
      return reglasDelRenglon({ numero, letras, criterio, abreSerie }).includes(regla)
    }),
  )
}

/** Unas cuantas, repartidas por toda la lista: así salen de casos distintos. */
export function repartir<T>(lista: readonly T[], cuantas: number): T[] {
  if (lista.length <= cuantas) return [...lista]
  return Array.from(
    { length: cuantas },
    (_, i) => lista[Math.floor(((i + 0.5) * lista.length) / cuantas)]!,
  )
}
