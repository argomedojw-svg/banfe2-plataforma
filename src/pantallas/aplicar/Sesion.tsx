import type { ReactNode } from 'react'
import type { Edicion } from '../../almacen/usar'
import { empezar, estaAbierta, pausar } from '../../aplicar/aplicacion'
import { escribirMomento } from '../../ui/textos'

/** Pausar detiene también el cronómetro que corra. */
export function BotonDePausa({ evaluacion: { aplicacion }, cambiar }: Edicion) {
  if (!estaAbierta(aplicacion)) return null
  return (
    <button
      type="button"
      className="boton"
      onClick={() => cambiar({ aplicacion: pausar(aplicacion, Date.now()) })}
    >
      Pausar
    </button>
  )
}

/** Con la aplicación en pausa se puede mirar y escribir, pero se recuerda que está en pausa. */
export function EnPausa({ edicion, children }: { edicion: Edicion; children?: ReactNode }) {
  const { aplicacion } = edicion.evaluacion
  const ultima = aplicacion.sesiones.at(-1)
  if (!ultima?.hasta) return null
  return (
    <div className="aviso aviso-fuerte en-pausa" role="status">
      <p>
        <strong>En pausa</strong> desde el {escribirMomento(ultima.hasta)}. {children}
      </p>
      <div className="botones">
        <button
          type="button"
          className="boton boton-principal"
          onClick={() => edicion.cambiar({ aplicacion: empezar(aplicacion, Date.now()) })}
        >
          Reanudar
        </button>
      </div>
    </div>
  )
}
