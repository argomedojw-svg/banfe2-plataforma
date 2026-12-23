import { Link } from 'react-router'
import { Marca, type Signo } from '../../ui/Marca'

/** El mismo corte que en `aprender.css`: el índice deja de ir al lado y queda encima. */
const INDICE_ENCIMA = '(max-width: 60rem)'

export interface Entrada {
  ruta: string
  titulo: string
  numero: number
  leida: boolean
  actual: boolean
}

/** Dónde estás y qué te falta: círculo en la pantalla abierta, diagonal en las leídas. */
export function IndiceDeLectura({
  rotulo,
  resumen,
  grupos,
}: {
  rotulo: string
  /** «Pantalla 3 de 9»: lo que queda a la vista cuando el índice está plegado. */
  resumen: string
  grupos: readonly { nombre: string; entradas: readonly Entrada[] }[]
}) {
  return (
    <nav className="indice-ficha" aria-label={rotulo}>
      <details open={!matchMedia(INDICE_ENCIMA).matches}>
        <summary>{resumen}</summary>
        <ul>
          {grupos.map(({ nombre, entradas }) => (
            <li key={nombre}>
              <p className="menor secundario">{nombre}</p>
              <ol>
                {entradas.map(({ ruta, titulo, numero, leida, actual }) => {
                  const signos: Signo[] = [
                    ...(leida ? (['diagonal'] as const) : []),
                    ...(actual ? (['circulo'] as const) : []),
                  ]
                  return (
                    <li key={ruta}>
                      <span className="numero-de-pantalla">
                        <Marca signos={signos}>{numero}</Marca>
                      </span>
                      <Link to={ruta} aria-current={actual ? 'page' : undefined}>
                        {titulo}
                      </Link>
                      {leida && <span className="solo-lector">, leída</span>}
                    </li>
                  )
                })}
              </ol>
            </li>
          ))}
        </ul>
      </details>
    </nav>
  )
}
