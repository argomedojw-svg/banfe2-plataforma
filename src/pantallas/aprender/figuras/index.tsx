import type { IdFigura } from '../../../contenido/tipos'
import { FIGURAS_DE_CARTAS } from './cartas'
import { FIGURAS_DE_FLUIDEZ } from './fluidez'
import { FIGURAS_DE_HANOI } from './hanoi'
import { FIGURAS_DE_JUEGO } from './juego'
import { FIGURAS_DE_LABERINTOS } from './laberintos'
import { FIGURAS_DE_METAMEMORIA } from './metamemoria'
import { FIGURAS_DE_NUMEROS } from './numeros'
import { FIGURAS_DE_ORDENAMIENTO } from './ordenamiento'
import { FIGURAS_DE_REFRANES } from './refranes'
import { FIGURAS_DE_SEMANTICAS } from './semanticas'
import { FIGURAS_DE_SENALAMIENTO } from './senalamiento'
import { FIGURAS_DE_SERIES } from './series'
import { FIGURAS_DE_STROOP } from './stroop'
import { FIGURAS_DE_TEORIA } from './teoria'
import { FIGURAS_DE_VISOESPACIAL } from './visoespacial'

const FIGURAS: Record<IdFigura, () => React.JSX.Element | null> = {
  ...FIGURAS_DE_LABERINTOS,
  ...FIGURAS_DE_SENALAMIENTO,
  ...FIGURAS_DE_ORDENAMIENTO,
  ...FIGURAS_DE_SERIES,
  ...FIGURAS_DE_CARTAS,
  ...FIGURAS_DE_SEMANTICAS,
  ...FIGURAS_DE_STROOP,
  ...FIGURAS_DE_FLUIDEZ,
  ...FIGURAS_DE_JUEGO,
  ...FIGURAS_DE_REFRANES,
  ...FIGURAS_DE_HANOI,
  ...FIGURAS_DE_METAMEMORIA,
  ...FIGURAS_DE_VISOESPACIAL,
  ...FIGURAS_DE_TEORIA,
  ...FIGURAS_DE_NUMEROS,
}

export function Figura({ figura }: { figura: IdFigura }) {
  const Dibujo = FIGURAS[figura]
  return <Dibujo />
}
