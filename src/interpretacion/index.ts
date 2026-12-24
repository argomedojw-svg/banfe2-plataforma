/** De una evaluación al borrador del informe, con las reglas de `reglas.ts`. */
import type { EvaluacionGuardada } from '../almacen/evaluacion'
import { escribirFuente, NOTA_DIDACTICA } from '../contenido/tipos'
import { APARTADOS, type IdDeApartado } from '../informe/borrador'
import { leerHechos, type Hechos } from './hechos'
import { REGLAS, SIN_BAREMO, SIN_NADA, type ReglaDeInterpretacion } from './reglas'

export interface Interpretacion {
  /** Una propuesta por apartado, lista para leer o reescribir. Vacía si no hay nada que proponer. */
  readonly propuestas: Readonly<Record<IdDeApartado, string>>
  readonly advertencias: string
  /** Las reglas que escribieron algo, en orden. */
  readonly aplicadas: readonly ReglaDeInterpretacion[]
}

/** Cada párrafo acaba con su fuente entre corchetes, en su propia línea. */
const conFuente = (texto: string, fuente: string) => `${texto}\n[${fuente}]`

function escribir({ decir, fuente }: ReglaDeInterpretacion, hechos: Hechos): string[] {
  const dicho = decir(hechos)
  if (dicho === null) return []
  const suya = typeof fuente === 'string' ? fuente : escribirFuente(fuente)
  return [dicho]
    .flat()
    .map((parrafo) =>
      typeof parrafo === 'string'
        ? conFuente(parrafo, suya)
        : conFuente(parrafo.nota, NOTA_DIDACTICA),
    )
}

/** Los que se quedan sin nada que decir cuando no hay con qué comparar. */
const NECESITAN_BAREMO: readonly IdDeApartado[] = [
  'total',
  'areas',
  'perfil',
  'cualitativo',
  'hipotesis',
]

export function interpretar(evaluacion: EvaluacionGuardada): Interpretacion {
  const hechos = leerHechos(evaluacion)
  const escritas = REGLAS.map((regla) => ({ regla, parrafos: escribir(regla, hechos) }))
  const deApartado = (cual: ReglaDeInterpretacion['apartado']) =>
    escritas.flatMap(({ regla, parrafos }) => (regla.apartado === cual ? parrafos : []))

  function proponer(apartado: IdDeApartado): string {
    if (!hechos.baremo && NECESITAN_BAREMO.includes(apartado)) {
      return conFuente(SIN_BAREMO, NOTA_DIDACTICA)
    }
    const parrafos = deApartado(apartado)
    if (parrafos.length > 0) return parrafos.join('\n\n')
    const sinNada = SIN_NADA[apartado]
    return sinNada ? conFuente(sinNada, NOTA_DIDACTICA) : ''
  }

  return {
    propuestas: Object.fromEntries(
      APARTADOS.map((apartado) => [apartado, proponer(apartado)]),
    ) as Record<IdDeApartado, string>,
    advertencias: deApartado('advertencias').join('\n\n'),
    aplicadas: escritas.filter(({ parrafos }) => parrafos.length > 0).map(({ regla }) => regla),
  }
}
