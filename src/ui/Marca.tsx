import type { ReactNode } from 'react'

/**
 * Los cuatro signos con los que se marca el registro de cartas del protocolo. En la
 * aplicación significan lo mismo en todas partes: círculo, paso actual; diagonal, hecho;
 * subrayado, algo más que mirar; X, incorrecto.
 */
export type Signo = 'circulo' | 'diagonal' | 'subrayado' | 'equis'

/** Trazos de bolígrafo sobre un lienzo de 100 × 60 que se estira hasta cubrir el texto. */
const TRAZOS: Record<Signo, string> = {
  circulo:
    'M70 5 C48 -3 13 3 4 23 C-5 45 20 59 51 58 C83 57 102 42 97 24 C92 8 66 1 40 5',
  diagonal: 'M16 58 C38 40 62 20 86 3',
  subrayado: 'M3 58 C28 55 64 60 97 56',
  equis: 'M14 6 C38 22 64 40 87 55 M85 5 C64 21 38 38 15 56',
}

export function Marca({ signos, children }: { signos: readonly Signo[]; children: ReactNode }) {
  return (
    <span className="marca">
      {children}
      {signos.map((signo) => (
        <svg
          key={signo}
          data-signo={signo}
          viewBox="0 0 100 60"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          <path d={TRAZOS[signo]} vectorEffect="non-scaling-stroke" />
        </svg>
      ))}
    </span>
  )
}
