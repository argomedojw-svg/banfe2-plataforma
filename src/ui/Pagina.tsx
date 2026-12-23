import { useEffect, useRef, type ReactNode } from 'react'
import { useLocation } from 'react-router'

interface Props {
  titulo: string
  /** Texto breve sobre el título. */
  antetitulo?: ReactNode
  acciones?: ReactNode
  /** `lectura`: una columna para leer. `hoja`: registro. `tabla`: todo el ancho, por el perfil. */
  ancho?: 'lectura' | 'hoja' | 'tabla'
  /** Todo el titular en una línea, para las pantallas que necesitan el alto. */
  compacta?: boolean
  children: ReactNode
}

export function Pagina({
  titulo,
  antetitulo,
  acciones,
  ancho = 'lectura',
  compacta = false,
  children,
}: Props) {
  const encabezado = useRef<HTMLHeadingElement>(null)
  const { key } = useLocation()

  useEffect(() => {
    document.title = `${titulo} · BANFE-2`
  }, [titulo])

  // Al cambiar de pantalla el foco va al título, para que un lector de pantalla diga dónde
  // está. En la primera carga no: ahí el foco es de la página.
  useEffect(() => {
    if (key !== 'default') encabezado.current?.focus()
  }, [key])

  return (
    <div className={`pagina pagina-${ancho}`}>
      <div className="titular" data-compacta={compacta || undefined}>
        <div>
          {antetitulo && <p className="antetitulo">{antetitulo}</p>}
          <h1 ref={encabezado} tabIndex={-1}>
            {titulo}
          </h1>
        </div>
        {acciones && <div className="botones no-imprimir">{acciones}</div>}
      </div>
      {children}
    </div>
  )
}
