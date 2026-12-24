import { Link } from 'react-router'
import { claseDe, simulacroDe } from '../almacen'

/** Para que una persona inventada no se confunda nunca con una evaluación, ni en papel. */
export function AvisoDePractica({ id }: { id: string }) {
  if (claseDe(id) !== 'practica') return null
  const simulacro = simulacroDe(id)
  return (
    <div className="modo-practica" role="note">
      <p>
        <strong>Modo práctica: ejemplo simulado.</strong> La persona es inventada. Esto se guarda
        aparte y no aparece entre tus evaluaciones.{' '}
        <Link
          className="no-imprimir"
          to={simulacro ? `/practicar/simulacro/${simulacro}` : '/aplicar'}
        >
          {simulacro ? 'Volver al simulacro' : 'Salir de la práctica'}
        </Link>
      </p>
    </div>
  )
}
