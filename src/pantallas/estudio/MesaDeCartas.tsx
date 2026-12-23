import { CARTAS_BASE, type Carta as DatosDeCarta } from '../../motor'
import { Carta } from './Carta'

export interface CartaPuesta {
  numero: number
  carta: DatosDeCarta
  monton: number
}

/** La lámina 2 y, debajo de cada carta de base, la última que se puso en ese montón. */
export function MesaDeCartas({ puestas }: { puestas: readonly CartaPuesta[] }) {
  const ultima = puestas.at(-1)
  return (
    <ol className="mesa-cartas" aria-label="Cartas de base y sus montones">
      {CARTAS_BASE.map((base, monton) => {
        const arriba = puestas.findLast((una) => una.monton === monton)
        const reciente = arriba !== undefined && arriba === ultima
        return (
          <li key={monton}>
            <Carta carta={base} />
            <div className="monton" data-reciente={reciente || undefined}>
              {arriba && <Carta key={arriba.numero} carta={arriba.carta} />}
            </div>
          </li>
        )
      })}
    </ol>
  )
}
