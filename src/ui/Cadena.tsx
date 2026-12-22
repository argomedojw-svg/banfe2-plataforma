import type { Eslabon } from '../motor'

/** Los pasos de «¿De dónde sale este número?», cada uno con su fuente. */
export function Cadena({ eslabones }: { eslabones: readonly Eslabon[] }) {
  return (
    <ol className="cadena">
      {eslabones.map(({ texto, fuente }) => (
        <li key={texto}>
          <p>{texto}</p>
          <p className="nota">{fuente}</p>
        </li>
      ))}
    </ol>
  )
}
