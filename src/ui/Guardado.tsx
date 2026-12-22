import { useEffect, useState } from 'react'
import { tienda } from '../almacen'
import type { Edicion } from '../almacen/usar'

const DEMORA_MS = 400

/** Dice si lo escrito está guardado y ofrece salida cuando no se pudo. */
export function Guardado({ evaluacion: { id }, esEjemplo, escritura }: Edicion) {
  // Cada tecla se guarda en milésimas: «Guardando…» solo aparece si de verdad tarda.
  const [tarda, setTarda] = useState(false)
  useEffect(() => {
    if (escritura !== 'guardando') return setTarda(false)
    const espera = setTimeout(() => setTarda(true), DEMORA_MS)
    return () => clearTimeout(espera)
  }, [escritura])

  if (esEjemplo) return null
  if (escritura === 'conflicto') {
    return (
      <div className="aviso aviso-fuerte" role="alert">
        <p>
          <strong className="rotulo-errata">No se guardó.</strong> Esta evaluación cambió o se borró
          en otra pestaña. Elige con cuál te quedas; la otra versión se pierde.
        </p>
        <div className="botones">
          <button
            type="button"
            className="boton"
            onClick={() => void tienda.resolverConflicto(id, 'esta')}
          >
            Quedarme con lo de esta pestaña
          </button>
          <button
            type="button"
            className="boton"
            onClick={() => void tienda.resolverConflicto(id, 'guardada')}
          >
            Quedarme con lo guardado
          </button>
        </div>
      </div>
    )
  }
  if (escritura !== null && escritura !== 'guardando') {
    return (
      <div className="aviso aviso-fuerte" role="alert">
        <p>
          <strong className="rotulo-errata">No se guardó.</strong> El navegador respondió «
          {escritura.fallo}». No cierres esta pestaña hasta que se guarde.
        </p>
        <div className="botones">
          <button type="button" className="boton" onClick={() => tienda.reintentar(id)}>
            Intentar de nuevo
          </button>
        </div>
      </div>
    )
  }
  return (
    <p className="nota" role="status">
      {tarda ? 'Guardando…' : 'Guardado en este navegador'}
    </p>
  )
}
