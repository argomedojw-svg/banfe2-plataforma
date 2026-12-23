import { Link } from 'react-router'
import { subpruebaDe } from '../../contenido/fichas'
import { REGLAS, subpruebaDeRegla } from '../../contenido/reglas'
import type { PorRepetir as Pendiente } from '../../estudio/progreso'
import { rutaDeRepaso } from '../estudio/rutas'

export function PorRepetir({ pendientes }: { pendientes: readonly Pendiente[] }) {
  return (
    <ul className="por-repetir">
      {pendientes.map(({ regla, fallos, aciertos }) => {
        const { nombre, hacer } = REGLAS[regla]
        return (
          <li key={regla}>
            <div>
              <p>
                <strong>{nombre}</strong>{' '}
                <span className="nota">
                  {subpruebaDe(subpruebaDeRegla(regla)).nombre}. Fallada {fallos} de {fallos + aciertos}
                </span>
              </p>
              <p className="menor">{hacer}</p>
            </div>
            <Link className="boton boton-chico" to={rutaDeRepaso(regla)}>
              Repetir
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
