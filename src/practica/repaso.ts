import { subpruebaDeRegla, type IdRegla } from '../contenido/reglas'
import type { IdSubprueba } from '../contenido/tipos'
import { PRACTICAS } from '.'
import { reglasDeDecision } from './tipos'

/** Un momento de un caso en el que se pone a prueba una regla. */
export interface Parada {
  subprueba: IdSubprueba
  caso: string
  paso: number
  /** Qué decisiones del paso se preguntan. */
  decisiones: readonly number[]
}

/** Todos los momentos en que aparece una regla, en los tres casos de su subprueba. */
export function paradasDe(regla: IdRegla): Parada[] {
  const subprueba = subpruebaDeRegla(regla)
  const { casos, guion, marcasDeRegla } = PRACTICAS[subprueba]
  return casos.flatMap(({ id: caso }) =>
    guion(caso).flatMap(({ decisiones }, paso) => {
      const suyas = decisiones.flatMap((decision, i) => {
        const aparece =
          decision.tipo === 'marcas'
            ? marcasDeRegla?.(caso, decision, regla)
            : reglasDeDecision(decision).includes(regla)
        return aparece ? [i] : []
      })
      return suyas.length > 0 ? [{ subprueba, caso, paso, decisiones: suyas }] : []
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
