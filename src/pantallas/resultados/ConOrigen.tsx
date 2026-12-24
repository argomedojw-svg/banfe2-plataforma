import { useMemo, useState, type ReactNode } from 'react'
import type { EvaluacionGuardada } from '../../almacen/evaluacion'
import type { ResultadoConBaremo } from '../../motor'
import { ProveedorDeOrigen, type Seguido } from './origen'
import { PanelDeOrigen } from './PanelDeOrigen'
import './resultados.css'

/** Un resultado cuyos números se pueden pulsar, con el panel que dice de dónde salen. */
export function ConOrigen({
  evaluacion,
  resultado,
  children,
}: {
  evaluacion: EvaluacionGuardada
  resultado: ResultadoConBaremo
  children: ReactNode
}) {
  const [seguido, seguir] = useState<Seguido | null>(null)
  const origen = useMemo(() => ({ seguido, seguir }), [seguido])
  return (
    <ProveedorDeOrigen value={origen}>
      <div
        className="resultado"
        data-siguiendo={seguido !== null || undefined}
        onKeyDown={({ key }) => key === 'Escape' && seguir(null)}
      >
        <div className="resultado-cuerpo">{children}</div>
        <PanelDeOrigen
          evaluacion={evaluacion}
          resultado={resultado}
          seguido={seguido}
          alCerrar={() => seguir(null)}
        />
      </div>
    </ProveedorDeOrigen>
  )
}
