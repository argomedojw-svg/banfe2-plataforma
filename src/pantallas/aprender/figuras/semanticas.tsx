import { buscarCaso } from '../../../practica/casos'
import { SEMANTICAS } from '../../../practica/semanticas'
import type { GrupoAnotado } from '../../../practica/semanticas/hoja'
import { CuadroYGrupos, Lamina3 } from '../../subpruebas/semanticas'
import { Simulado } from './Simulado'

/** La hoja del ejemplo de la ficha al terminar la aplicación, antes de calificarla. */
function gruposDeLeo() {
  const guion = SEMANTICAS.guion(buscarCaso(SEMANTICAS.casos, 'leo'))
  return guion.findLast(({ escena }) => escena.mesa !== null)!.escena.hoja.grupos
}

const grupo = (criterio: string, animales: string[], extra: Partial<GrupoAnotado> = {}): GrupoAnotado => ({
  criterio,
  animales,
  tachados: [],
  tipo: null,
  repite: null,
  ...extra,
})

const SIN_DECIR = grupo('', [])

/** El ejemplo del capítulo 4. De los grupos 2 y 3 no dice nada. */
const EJEMPLO_DEL_MANUAL = [
  grupo('Animales grandes', ['jirafa', 'león', 'caballo'], { tipo: 'concreta' }),
  SIN_DECIR,
  SIN_DECIR,
  grupo('Animales grandes', ['venado', 'burro', 'ballena'], { repite: 0 }),
]

export const FIGURAS_DE_SEMANTICAS = {
  'lamina-3': () => <Lamina3 />,
  'semanticas-hoja': () => (
    <>
      <Simulado />
      <CuadroYGrupos grupos={gruposDeLeo()} />
    </>
  ),
  'semanticas-repetida': () => <CuadroYGrupos grupos={EJEMPLO_DEL_MANUAL} lugares={4} />,
}
