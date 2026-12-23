import type { ReactNode } from 'react'

/** Una lámina de dibujos con un sitio encima de cada figura, para señalar o escribir en él. */
export function LaminaConLugares<F extends string>({
  numero,
  imagen,
  ancho,
  alto,
  filas,
  sobre,
}: {
  numero: 1 | 3
  imagen: string
  ancho: number
  alto: number
  filas: readonly (readonly F[])[]
  sobre?: ((figura: F) => ReactNode) | undefined
}) {
  const nombres = filas.map((fila) => fila.join(', ')).join('; ')
  return (
    <div className="lamina-de-figuras sobre-lamina" data-numero={numero}>
      <img
        src={imagen}
        width={ancho}
        height={alto}
        alt={`Lámina ${numero}, por filas: ${nombres}.`}
      />
      {sobre && (
        <ul>
          {filas.flat().map((figura) => (
            <li key={figura}>{sobre(figura)}</li>
          ))}
        </ul>
      )}
    </div>
  )
}
