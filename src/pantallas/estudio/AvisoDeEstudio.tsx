import { useEstudio } from '../../estudio'

/** Si el navegador no deja guardar, el progreso se pierde al cerrar: conviene saberlo. */
export function AvisoDeEstudio() {
  const { fallo } = useEstudio()
  if (!fallo) return null
  return (
    <div className="aviso aviso-fuerte" role="alert">
      <p>
        <strong className="rotulo-errata">No puedo guardar tu progreso.</strong> El navegador
        respondió «{fallo}». Puedes estudiar y practicar, pero al cerrar la pestaña se perderá lo
        hecho.
      </p>
    </div>
  )
}
