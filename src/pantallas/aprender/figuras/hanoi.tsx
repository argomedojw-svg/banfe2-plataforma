import type { ReactNode } from 'react'
import {
  calificarHanoi,
  torreInicial,
  type Lugar,
  type Poste,
  type Torres,
} from '../../../motor'
import { TorreDeHanoi } from '../../subpruebas/hanoi'

/** La solución más corta con tres discos. */
const SIETE: readonly (readonly [Poste, Poste])[] = [
  ['A', 'C'],
  ['A', 'B'],
  ['C', 'B'],
  ['A', 'C'],
  ['B', 'A'],
  ['B', 'C'],
  ['A', 'C'],
]

const SIN_DISCOS: Torres = { A: [], B: [], C: [], mano: [] }

function Torre({
  titulo,
  torres,
  deDonde = null,
  children,
}: {
  titulo: ReactNode
  torres: Torres
  deDonde?: Lugar | null
  children?: ReactNode
}) {
  return (
    <li className="figura-de-hanoi">
      <p className="titulo-de-lista">{titulo}</p>
      <TorreDeHanoi discos={3} torres={torres} deDonde={deDonde} />
      {children}
    </li>
  )
}

export const FIGURAS_DE_HANOI = {
  'hanoi-inicio-fin': () => (
    <ul className="torres-en-fila">
      <Torre titulo="Inicio" torres={torreInicial(3)} />
      <Torre titulo="Fin" torres={{ ...SIN_DISCOS, C: torreInicial(3).A }} />
    </ul>
  ),
  'hanoi-minimo': () => (
    <ol className="torres-en-fila" data-pequenas>
      {calificarHanoi(
        3,
        SIETE.map(([de, a]) => ({ de, a, discos: 1 })),
      ).hechos.map(({ de, a, quedan }, i) => (
        <Torre
          key={i}
          titulo={
            <>
              {i + 1}. {de}
              <span aria-hidden="true"> → </span>
              <span className="solo-lector"> a </span>
              {a}
            </>
          }
          torres={quedan}
        />
      ))}
    </ol>
  ),
  'hanoi-errores': () => (
    <ul className="torres-en-fila">
      <Torre titulo="Error tipo 1" torres={{ ...SIN_DISCOS, A: [3], mano: [2, 1] }} deDonde="A">
        <p className="menor">Mueve más de un disco a la vez.</p>
      </Torre>
      <Torre titulo="Error tipo 2" torres={{ ...SIN_DISCOS, B: [2], C: [1, 3] }}>
        <p className="menor">Un disco grande queda encima de uno más pequeño.</p>
      </Torre>
    </ul>
  ),
}
