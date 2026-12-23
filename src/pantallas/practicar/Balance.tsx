import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { REGLAS, type IdRegla } from '../../contenido/reglas'
import type { Intento } from '../../estudio'
import { contar } from '../../ui/textos'
import { rutaDeRepaso } from '../estudio/rutas'

/** Lo que falló y lo que no, con el camino para repetirlo. */
export function Balance({
  reglas,
  children,
}: {
  reglas: Intento['reglas']
  children: ReactNode
}) {
  const ids = Object.keys(reglas) as IdRegla[]
  const falladas = ids.filter((regla) => reglas[regla]!.mal > 0)
  const [bien, mal] = ids.reduce(
    ([b, m], regla) => [b + reglas[regla]!.bien, m + reglas[regla]!.mal],
    [0, 0],
  )
  return (
    <div className="balance">
      <h2>Terminaste</h2>
      <p>
        {contar(bien, 'acierto', 'aciertos')} y {contar(mal, 'fallo', 'fallos')} a la primera, en{' '}
        {contar(ids.length, 'regla', 'reglas')}.
      </p>
      {falladas.length > 0 && (
        <>
          <h3>Para repetir</h3>
          <ul className="por-repetir">
            {falladas.map((regla) => (
              <li key={regla}>
                <span>
                  <strong>{REGLAS[regla].nombre}</strong>
                  <span className="nota">
                    {' '}
                    {reglas[regla]!.mal} de {reglas[regla]!.mal + reglas[regla]!.bien} mal
                  </span>
                </span>
                <Link className="boton boton-chico" to={rutaDeRepaso(regla)}>
                  Repasar
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
      <div className="botones">{children}</div>
    </div>
  )
}
