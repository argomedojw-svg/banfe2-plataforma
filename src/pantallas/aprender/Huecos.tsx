import { Link } from 'react-router'
import { CON_FICHA, subpruebaDe } from '../../contenido/fichas'
import { SILENCIOS } from '../../contenido/silencios'
import type { IdSilencio } from '../../contenido/tipos'
import { Pagina } from '../../ui/Pagina'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { Hueco } from '../estudio/Citas'
import './aprender.css'

const TODOS = Object.keys(SILENCIOS) as IdSilencio[]

export function Huecos() {
  return (
    <Pagina
      titulo="Lo que el manual no indica"
      antetitulo={<Link to="/aprender">Aprender</Link>}
    >
      <AvisoDeEstudio />
      <p>
        En estas situaciones la respuesta correcta es «el manual no lo indica». Cada una trae una
        nota didáctica con una salida razonada: no es del manual ni tiene su autoridad. Consúltala
        con quien supervise tu práctica.
      </p>
      {CON_FICHA.map((id) => (
        <section key={id} className="seccion" aria-labelledby={`huecos-${id}`}>
          <h2 id={`huecos-${id}`}>{subpruebaDe(id).nombre}</h2>
          <div className="huecos">
            {TODOS.filter((silencio) => silencio.startsWith(`${id}.`)).map((silencio) => (
              <Hueco key={silencio} silencio={silencio} sinRotulo />
            ))}
          </div>
        </section>
      ))}
    </Pagina>
  )
}
