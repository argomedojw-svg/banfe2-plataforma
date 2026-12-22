import type { Aviso } from '../motor'

const ROTULOS: Record<Aviso['clase'], string> = {
  imposible: 'No puede ser',
  improbable: 'Revisa',
  incoherencia: 'No encaja',
  'no-corresponde': 'No se pide aquí',
  errata: 'Errata',
}

/** Rojo solo para lo que hay que corregir y para las erratas del manual. */
const EN_ROJO: readonly Aviso['clase'][] = ['imposible', 'errata']

export function Avisos({ avisos }: { avisos: readonly Aviso[] }) {
  if (avisos.length === 0) return null
  return (
    <ul className="avisos">
      {avisos.map(({ clase, texto, fuente }) => (
        <li key={`${clase}${texto}`}>
          <strong className={EN_ROJO.includes(clase) ? 'rotulo-errata' : undefined}>
            {ROTULOS[clase]}.
          </strong>{' '}
          {texto}. <span className="nota">{fuente}</span>
        </li>
      ))}
    </ul>
  )
}
