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
import { Pagina } from '../../ui/Pagina'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { NoEncontrada } from '../Fallo'
import { VistaDeBloque } from './Bloques'
import { IndiceDeLectura } from './IndiceDeLectura'
import './aprender.css'

/** Las pantallas de la ficha, por partes. */
function Indice({ subprueba, actual }: { subprueba: IdSubprueba; actual: Pantalla }) {
  const { vistas } = useEstudio()
  const { pantallas } = FICHAS[subprueba]
  return (
    <IndiceDeLectura
      rotulo="Pantallas de la ficha"
      resumen={`Pantalla ${pantallas.indexOf(actual) + 1} de ${pantallas.length}`}
      grupos={PARTES.map((parte) => ({
        nombre: NOMBRE_DE_PARTE[parte],
        entradas: pantallas
          .filter((pantalla) => pantalla.parte === parte)
          .map((pantalla) => ({
            ruta: `/aprender/${subprueba}/${pantalla.id}`,
            titulo: pantalla.titulo,
            numero: pantallas.indexOf(pantalla) + 1,
            leida: vistas[claveDePantalla(subprueba, pantalla.id)] !== undefined,
            actual: pantalla === actual,
          })),
      }))}
    />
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
          {!siguiente && (
            <p className="menor">
              Comprueba lo leído con <Link to={`/aprender/tarjetas?de=${subprueba}`}>sus tarjetas</Link>{' '}
              o <Link to={`/aprender/preguntas?de=${subprueba}`}>sus preguntas</Link>.
            </p>
          )}
        </article>
      </div>
    </Pagina>
  )
}
