import type { ReactNode } from 'react'
import { DATOS, describirGrupo, type IdGrupo } from '../motor'

/** Los 11 grupos normativos, para elegir uno. */
export function ElegirGrupo({
  elegido,
  alElegir,
  nota,
}: {
  elegido: IdGrupo
  alElegir: (id: IdGrupo) => void
  /** Lo que se dice de cada uno, en letra pequeña. */
  nota: (id: IdGrupo) => ReactNode
}) {
  return (
    <fieldset className="grupos-normativos">
      <legend>Grupo normativo</legend>
      {DATOS.grupos.map((uno) => (
        <label key={uno.id}>
          <input
            type="radio"
            name="grupo"
            checked={uno.id === elegido}
            onChange={() => alElegir(uno.id)}
          />
          <span>
            {describirGrupo(uno)} <span className="nota">{nota(uno.id)}</span>
          </span>
        </label>
      ))}
    </fieldset>
  )
}
