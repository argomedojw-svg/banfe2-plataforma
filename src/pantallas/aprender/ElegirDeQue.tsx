import { useState } from 'react'
import { useSearchParams } from 'react-router'
import { DE_QUE, nombrarDeQue, type DeQue } from '../../contenido/deQue'

/**
 * De qué se repasa. La dirección (`?de=laberintos`) solo da el punto de partida: cambiarla después
 * movería el foco al título.
 */
export function useDeQue() {
  const [busca] = useSearchParams()
  return useState<DeQue | null>(() => DE_QUE.find((una) => una === busca.get('de')) ?? null)
}

export function ElegirDeQue({
  de,
  alElegir,
}: {
  de: DeQue | null
  alElegir: (de: DeQue | null) => void
}) {
  return (
    <label className="campo">
      <span className="menor">De qué subprueba</span>
      <select
        className="entrada"
        value={de ?? ''}
        onChange={({ target }) => alElegir(DE_QUE.find((una) => una === target.value) ?? null)}
      >
        <option value="">Todas</option>
        {DE_QUE.map((una) => (
          <option key={una} value={una}>
            {nombrarDeQue(una)}
          </option>
        ))}
      </select>
    </label>
  )
}
