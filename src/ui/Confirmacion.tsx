import { useEffect, useRef, type ReactNode } from 'react'

/** Pregunta antes de algo que no se puede deshacer. */
export function Confirmacion({
  abierta,
  titulo,
  accion,
  alConfirmar,
  alCancelar,
  children,
}: {
  abierta: boolean
  titulo: string
  accion: string
  alConfirmar: () => void
  alCancelar: () => void
  children: ReactNode
}) {
  const dialogo = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    if (abierta) dialogo.current?.showModal()
    else dialogo.current?.close()
  }, [abierta])

  return (
    <dialog ref={dialogo} aria-labelledby="titulo-confirmacion" onClose={alCancelar}>
      <div>
        <h2 id="titulo-confirmacion">{titulo}</h2>
        {children}
        <div className="botones">
          <button type="button" className="boton boton-peligro" onClick={alConfirmar}>
            {accion}
          </button>
          <button type="button" className="boton" onClick={alCancelar} autoFocus>
            Cancelar
          </button>
        </div>
      </div>
    </dialog>
  )
}
