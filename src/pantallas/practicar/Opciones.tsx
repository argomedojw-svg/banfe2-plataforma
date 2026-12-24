import type { Opcion } from '../../practica/tipos'
import { Marca } from '../../ui/Marca'

const LETRAS_DE_OPCION = ['a', 'b', 'c', 'd', 'e']

export function Opciones({
  opciones,
  elegida = null,
  fallidas,
  resuelta,
  alElegir,
}: {
  opciones: readonly Opcion[]
  /** La que se eligió y aún no se corrige: se puede cambiar. */
  elegida?: string | null
  fallidas: readonly string[]
  /** Texto de la opción acertada, si ya se contestó bien. */
  resuelta: string | null
  alElegir: (opcion: Opcion) => void
}) {
  return (
    <ul className="respuestas-posibles">
      {opciones.map((opcion, i) => {
        const { texto } = opcion
        const mal = fallidas.includes(texto)
        const bien = resuelta === texto
        const cerrada = mal || resuelta !== null
        const marcada = !cerrada && elegida === texto
        return (
          <li key={texto}>
            <button
              type="button"
              // No se desactiva: perdería el foco quien usa el teclado.
              aria-disabled={cerrada}
              data-estado={mal ? 'mal' : bien ? 'bien' : marcada ? 'elegida' : undefined}
              onClick={() => !cerrada && alElegir(opcion)}
            >
              <Marca signos={mal ? ['equis'] : bien ? ['diagonal'] : marcada ? ['circulo'] : []}>
                {LETRAS_DE_OPCION[i]}
              </Marca>
              <span>
                {texto}
                {mal && <span className="solo-lector">, incorrecta</span>}
                {bien && <span className="solo-lector">, correcta</span>}
                {marcada && <span className="solo-lector">, elegida</span>}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}
