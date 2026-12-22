import { createContext, useContext, type ReactNode } from 'react'
import type { Columna, Seccion, Variable } from '../../motor'

/** Qué número se está siguiendo: en la suma del área o en el perfil. */
export type Seguido =
  | { vista: 'suma'; puntuacion: Variable | Seccion | Columna }
  | { vista: 'perfil'; puntuacion: Variable }

interface Origen {
  seguido: Seguido | null
  seguir: (seguido: Seguido) => void
}

const Contexto = createContext<Origen | null>(null)

export const ProveedorDeOrigen = Contexto.Provider

/** Un número que se puede pulsar para ver de dónde sale. */
export function Puntaje({
  vista = 'suma',
  puntuacion,
  nombre,
  clase = '',
  repetido = false,
  children,
}: {
  vista?: Seguido['vista']
  puntuacion: Seguido['puntuacion']
  /** Qué es, para quien usa lector de pantalla. */
  nombre: string
  clase?: string
  /** Hay otro botón igual al lado: este se pulsa, pero no detiene el tabulador. */
  repetido?: boolean
  children: ReactNode
}) {
  const origen = useContext(Contexto)
  if (!origen) throw new Error('Puntaje necesita un ProveedorDeOrigen')
  const { seguido, seguir } = origen
  return (
    <button
      type="button"
      className={`puntaje ${clase}`}
      aria-pressed={seguido?.vista === vista && seguido.puntuacion === puntuacion}
      tabIndex={repetido ? -1 : undefined}
      onClick={({ currentTarget }) => {
        seguir({ vista, puntuacion } as Seguido)
        // En pantallas sin columna lateral el panel sube desde abajo y podría tapar el número.
        requestAnimationFrame(() => currentTarget.scrollIntoView({ block: 'nearest' }))
      }}
    >
      <span className="solo-lector">{nombre}: </span>
      {children}
    </button>
  )
}
