import { Link } from 'react-router'
import type { Estado } from '../almacen/tienda'
import { NOMBRE_ENTORNO, ENTORNO } from '../entorno'
import { Pagina } from './Pagina'

/** Lo que se ve en lugar de una evaluación que no está. */
export function Carga({ carga }: { carga: Estado['carga'] }) {
  if (carga === 'cargando') return <p role="status">Cargando…</p>
  if (carga === 'lista') {
    return (
      <Pagina titulo="No encuentro esa evaluación">
        <p>
          No está en este navegador y en esta dirección ({NOMBRE_ENTORNO[ENTORNO].toLowerCase()}).
          Puede que la hayas borrado o que la guardaras en otra dirección o en otro equipo.
        </p>
        <p className="botones enlaces">
          <Link className="boton" to="/evaluaciones">
            Ver las evaluaciones
          </Link>
        </p>
      </Pagina>
    )
  }
  return <FalloDeCarga fallo={carga.fallo} />
}

export function FalloDeCarga({ fallo }: { fallo: string }) {
  return (
    <div className="aviso aviso-fuerte" role="alert">
      <p>
        <strong className="rotulo-errata">No puedo leer las evaluaciones.</strong> El navegador
        respondió «{fallo}».
      </p>
      <p>
        Suele pasar en ventanas privadas o cuando el navegador bloquea los datos del sitio. Abre la
        aplicación en una ventana normal y permite guardar datos.
      </p>
    </div>
  )
}
