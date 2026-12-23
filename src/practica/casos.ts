import type { DatosDelCaso } from './tipos'

export function buscarCaso<C extends DatosDelCaso>(casos: readonly C[], id: string): C {
  const caso = casos.find((uno) => uno.id === id)
  if (!caso) throw new Error(`No hay ningún caso «${id}»`)
  return caso
}
