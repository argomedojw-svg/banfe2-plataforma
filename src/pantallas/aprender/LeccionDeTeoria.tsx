import { Link, useNavigate, useParams } from 'react-router'
import { LECCIONES, leccionDe, rutaDeLeccion, type LeccionSituada } from '../../contenido/teoria'
import { estudio, useEstudio } from '../../estudio'
import { claveDeLeccion } from '../../estudio/progreso'
import { Pagina } from '../../ui/Pagina'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { NoEncontrada } from '../Fallo'
import { BloqueDeLectura } from './Bloques'
import { IndiceDeLectura } from './IndiceDeLectura'
import './aprender.css'
import './teoria.css'

/** Las lecciones del capítulo abierto. A los otros capítulos se llega desde Aprender. */
function Indice({ actual }: { actual: LeccionSituada }) {
  const { vistas } = useEstudio()
  const { numero, nombre, lecciones } = actual.capitulo
  return (
    <IndiceDeLectura
      rotulo="Lecciones del capítulo"
      resumen={`Lección ${lecciones.indexOf(actual.leccion) + 1} de ${lecciones.length}`}
      grupos={[
        {
          nombre: `Capítulo ${numero}. ${nombre}`,
          entradas: lecciones.map((leccion, i) => ({
            ruta: rutaDeLeccion(leccion.id),
            titulo: leccion.titulo,
            numero: i + 1,
            leida: vistas[claveDeLeccion(leccion.id)] !== undefined,
            actual: leccion === actual.leccion,
          })),
        },
      ]}
    />
  )
}

export function LeccionDeTeoria() {
  const { leccion: id } = useParams()
  const navegar = useNavigate()
  const actual = leccionDe(id)
  if (!actual) return <NoEncontrada />

  const { capitulo, leccion } = actual
  const { titulo, bloques, detalle } = leccion
  const lugar = LECCIONES.indexOf(actual)
  const [anterior, siguiente] = [LECCIONES[lugar - 1], LECCIONES[lugar + 1]]
  // Entre el capítulo 2 y el 3, la ruta pasa por las quince subpruebas.
  const sigueLaTeoria = siguiente?.capitulo.momento === capitulo.momento

  function seguir() {
    estudio.marcarVista(claveDeLeccion(leccion.id))
    void navegar(sigueLaTeoria ? rutaDeLeccion(siguiente!.leccion.id) : '/aprender')
  }

  return (
    <Pagina
      titulo={titulo}
      antetitulo={
        <>
          <Link to="/aprender">Aprender</Link> · Teoría · Capítulo {capitulo.numero}
        </>
      }
      ancho="hoja"
    >
      <AvisoDeEstudio />
      <div className="ficha-de-estudio">
        <Indice key={leccion.id} actual={actual} />
        <article key={leccion.id} className="bloques">
          {bloques.map((bloque, i) => (
            <BloqueDeLectura key={i} bloque={bloque} />
          ))}
          {detalle && (
            <details className="detalle">
              <summary>{detalle.titulo}</summary>
              <div className="bloques">
                {detalle.bloques.map((bloque, i) => (
                  <BloqueDeLectura key={i} bloque={bloque} />
                ))}
              </div>
            </details>
          )}
          <div className="botones pasar-pantalla">
            {anterior && (
              <Link className="boton" to={rutaDeLeccion(anterior.leccion.id)}>
                Anterior
              </Link>
            )}
            <button type="button" className="boton boton-principal" onClick={seguir}>
              {sigueLaTeoria
                ? `Leída. Sigue: ${siguiente!.leccion.titulo}`
                : 'Leída. Volver a la ruta'}
            </button>
          </div>
        </article>
      </div>
    </Pagina>
  )
}
