import { isRouteErrorResponse, Link, useRouteError } from 'react-router'
import { Pagina } from '../ui/Pagina'

export function NoEncontrada() {
  return (
    <Pagina titulo="Esta pantalla no existe">
      <p>La dirección no lleva a ninguna parte de la aplicación.</p>
      <p className="botones enlaces">
        <Link className="boton" to="/">
          Ir al inicio
        </Link>
      </p>
    </Pagina>
  )
}

/** Lo que se ve si una pantalla falla al dibujarse. */
export function Fallo() {
  const fallo = useRouteError()
  if (isRouteErrorResponse(fallo) && fallo.status === 404) return <NoEncontrada />
  return (
    <Pagina titulo="Esta pantalla falló">
      <p>
        Tus evaluaciones siguen guardadas en el navegador. Recarga la página; si vuelve a pasar,
        copia este mensaje para corregirlo:
      </p>
      <p className="aviso">{fallo instanceof Error ? fallo.message : String(fallo)}</p>
      <p className="botones enlaces">
        <button type="button" className="boton" onClick={() => location.reload()}>
          Recargar
        </button>
        <Link className="boton" to="/">
          Ir al inicio
        </Link>
      </p>
    </Pagina>
  )
}
