import { Link } from 'react-router'
import { sinCopiar } from '../almacen/tienda'
import { useTienda } from '../almacen/usar'
import { escribirMomento } from './textos'

/** Las evaluaciones viven solo en este navegador: sin copia, borrar sus datos las pierde. */
export function RecordatorioDeCopia() {
  const estado = useTienda()
  const cuantas = sinCopiar(estado).length
  if (cuantas === 0) return null
  const { fecha } = estado.copia
  return (
    <div className="aviso recordatorio">
      <p>
        <strong>
          {cuantas === 1
            ? 'Hay 1 evaluación sin copia de seguridad.'
            : `Hay ${cuantas} evaluaciones sin copia de seguridad.`}
        </strong>{' '}
        Solo están en este navegador: si borras los datos del sitio, se pierden.{' '}
        {fecha && <span className="nota">Última copia: {escribirMomento(fecha)}.</span>}
      </p>
      <div className="botones">
        <Link className="boton boton-chico" to="/ajustes">
          Hacer una copia
        </Link>
      </div>
    </div>
  )
}
