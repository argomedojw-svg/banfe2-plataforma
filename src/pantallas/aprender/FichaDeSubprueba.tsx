import { Link, useNavigate, useParams } from 'react-router'
import {
  esSubprueba,
  FICHAS,
  NOMBRE_DE_PARTE,
  pantallaDe,
  subpruebaDe,
} from '../../contenido/fichas'
import type { IdSubprueba, Pantalla } from '../../contenido/tipos'
import { estudio, useEstudio } from '../../estudio'
import { claveDePantalla, PARTES } from '../../estudio/progreso'
import { Marca, type Signo } from '../../ui/Marca'
import { Pagina } from '../../ui/Pagina'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { NoEncontrada } from '../Fallo'
import { VistaDeBloque } from './Bloques'
import './aprender.css'

/** El mismo corte que en `aprender.css`: el índice deja de ir al lado y queda encima. */
const INDICE_ENCIMA = '(max-width: 60rem)'

/** Las pantallas de la ficha: círculo en la que estás, diagonal en las leídas. */
function Indice({ subprueba, actual }: { subprueba: IdSubprueba; actual: Pantalla }) {
  const { vistas } = useEstudio()
  const { pantallas } = FICHAS[subprueba]
  const lista = PARTES.map((parte) => (
    <li key={parte}>
      <p className="menor secundario">{NOMBRE_DE_PARTE[parte]}</p>
      <ol>
        {pantallas
          .filter((pantalla) => pantalla.parte === parte)
          .map((pantalla) => {
            const leida = vistas[claveDePantalla(subprueba, pantalla.id)] !== undefined
            const signos: Signo[] = [
              ...(leida ? (['diagonal'] as const) : []),
              ...(pantalla === actual ? (['circulo'] as const) : []),
            ]
            return (
              <li key={pantalla.id}>
                <span className="numero-de-pantalla">
                  <Marca signos={signos}>{pantallas.indexOf(pantalla) + 1}</Marca>
                </span>
                <Link
                  to={`/aprender/${subprueba}/${pantalla.id}`}
                  aria-current={pantalla === actual ? 'page' : undefined}
                >
                  {pantalla.titulo}
                </Link>
                {leida && <span className="solo-lector">, leída</span>}
              </li>
            )
          })}
      </ol>
    </li>
  ))
  return (
    <nav className="indice-ficha" aria-label="Pantallas de la ficha">
      <details open={!matchMedia(INDICE_ENCIMA).matches}>
        <summary>
          Pantalla {pantallas.indexOf(actual) + 1} de {pantallas.length}
        </summary>
        <ul>{lista}</ul>
      </details>
    </nav>
  )
}

export function FichaDeSubprueba() {
  const { subprueba, pantalla: id } = useParams()
  const navegar = useNavigate()
  if (!esSubprueba(subprueba)) return <NoEncontrada />
  const pantalla = pantallaDe(subprueba, id)
  if (!pantalla) return <NoEncontrada />

  const { pantallas } = FICHAS[subprueba]
  const lugar = pantallas.indexOf(pantalla)
  const [anterior, siguiente] = [pantallas[lugar - 1], pantallas[lugar + 1]]
  const { nombre, numero } = subpruebaDe(subprueba)
  const { titulo, parte, bloques, detalle } = pantalla

  function seguir() {
    estudio.marcarVista(claveDePantalla(subprueba as IdSubprueba, pantalla!.id))
    void navegar(siguiente ? `/aprender/${subprueba}/${siguiente.id}` : `/practicar/${subprueba}`)
  }

  return (
    <Pagina
      titulo={titulo}
      antetitulo={
        <>
          <Link to="/aprender">Aprender</Link> · {numero}. {nombre} · {NOMBRE_DE_PARTE[parte]}
        </>
      }
      ancho="hoja"
    >
      <AvisoDeEstudio />
      <div className="ficha-de-estudio">
        <Indice key={pantalla.id} subprueba={subprueba} actual={pantalla} />
        <article key={pantalla.id} className="bloques">
          {bloques.map((bloque, i) => (
            <VistaDeBloque key={i} bloque={bloque} subprueba={subprueba} />
          ))}
          {detalle && (
            <details className="detalle">
              <summary>{detalle.titulo}</summary>
              <div className="bloques">
                {detalle.bloques.map((bloque, i) => (
                  <VistaDeBloque key={i} bloque={bloque} subprueba={subprueba} />
                ))}
              </div>
            </details>
          )}
          <div className="botones pasar-pantalla">
            {anterior && (
              <Link className="boton" to={`/aprender/${subprueba}/${anterior.id}`}>
                Anterior
              </Link>
            )}
            <button type="button" className="boton boton-principal" onClick={seguir}>
              {siguiente ? `Leída. Sigue: ${siguiente.titulo}` : 'Leída. Ir a practicar'}
            </button>
          </div>
        </article>
      </div>
    </Pagina>
  )
}
