import type { IdFigura } from '../../../contenido/tipos'
import { FIGURAS_DE_CARTAS } from './cartas'
import { FIGURAS_DE_LABERINTOS } from './laberintos'
import { FIGURAS_DE_ORDENAMIENTO } from './ordenamiento'
import { FIGURAS_DE_SENALAMIENTO } from './senalamiento'
import { FIGURAS_DE_SERIES } from './series'
import { FIGURAS_DE_STROOP } from './stroop'
import { FIGURAS_DE_VISOESPACIAL } from './visoespacial'

const FIGURAS: Record<IdFigura, () => React.JSX.Element | null> = {
  ...FIGURAS_DE_LABERINTOS,
  ...FIGURAS_DE_SENALAMIENTO,
  ...FIGURAS_DE_ORDENAMIENTO,
  ...FIGURAS_DE_SERIES,
  ...FIGURAS_DE_CARTAS,
  ...FIGURAS_DE_STROOP,
  ...FIGURAS_DE_VISOESPACIAL,
}

export function Figura({ figura }: { figura: IdFigura }) {
  const Dibujo = FIGURAS[figura]
  return <Dibujo />
}
