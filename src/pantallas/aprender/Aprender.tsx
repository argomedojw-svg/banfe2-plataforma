import { Link } from 'react-router'
import { CON_FICHA, FICHAS, NOMBRE_DE_PARTE, subpruebaDe } from '../../contenido/fichas'
import { CAPITULOS, rutaDeLeccion } from '../../contenido/teoria'
import { useEstudio } from '../../estudio'
import {
  claveDeLeccion,
  PARTES,
  progresoDe,
  progresoDeCapitulo,
  type Avance,
  type Progreso,
} from '../../estudio/progreso'
import { Marca } from '../../ui/Marca'
import { Pagina } from '../../ui/Pagina'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { RutaSugerida } from '../estudio/RutaSugerida'
import './aprender.css'
import './teoria.css'

const COLUMNAS: readonly { clave: keyof Progreso; nombre: string }[] = [
  ...PARTES.map((parte) => ({ clave: parte, nombre: NOMBRE_DE_PARTE[parte] })),
  { clave: 'practica', nombre: 'Práctica' },
]

function Casilla({ avance: { hechas, total } }: { avance: Avance }) {
  const texto = `${hechas} de ${total}`
  return hechas === total ? (
    <>
      <Marca signos={['diagonal']}>{texto}</Marca>
      <span className="solo-lector">, completa</span>
    </>
  ) : (
    <span className={hechas === 0 ? 'secundario' : undefined}>{texto}</span>
  )
}

/** Los cuatro capítulos: el nombre lleva a la primera lección que falta por leer. */
function Teoria() {
  const estado = useEstudio()
  return (
    <ol className="capitulos">
      {CAPITULOS.map((capitulo) => {
        const { numero, nombre, trata, lecciones } = capitulo
        const siguiente =
          lecciones.find(({ id }) => !estado.vistas[claveDeLeccion(id)]) ?? lecciones[0]!
        return (
          <li key={numero}>
            <span className="numero">{numero}</span>
            <div>
              <Link to={rutaDeLeccion(siguiente.id)}>{nombre}</Link>
              <p className="menor secundario">{trata}.</p>
            </div>
            <p className="avance">
              <Casilla avance={progresoDeCapitulo(estado, capitulo)} />
            </p>
          </li>
        )
      })}
    </ol>
  )
}

export function Aprender() {
  const estado = useEstudio()
  return (
    <Pagina titulo="Aprender">
      <AvisoDeEstudio />
      <RutaSugerida />
      <section className="seccion" aria-labelledby="titulo-teoria">
        <h2 id="titulo-teoria">Teoría</h2>
        <Teoria />
        <p className="botones enlaces">
          <Link className="boton" to={rutaDeLeccion('tres-areas')}>
            Ver el esquema de las tres áreas
          </Link>
        </p>
      </section>
      <section className="seccion" aria-labelledby="titulo-subpruebas">
        <h2 id="titulo-subpruebas">Las 15 subpruebas</h2>
        <table className="tabla-progreso">
          <thead>
            <tr>
              <th scope="col">Subprueba</th>
              {COLUMNAS.map(({ clave, nombre }) => (
                <th key={clave} scope="col">
                  {nombre}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {CON_FICHA.map((id) => {
              const progreso = progresoDe(estado, id)
              const { numero, nombre } = subpruebaDe(id)
              return (
                <tr key={id}>
                  <th scope="row">
                    <span className="numero">{numero}</span>{' '}
                    <Link to={`/aprender/${id}/${FICHAS[id].pantallas[0]!.id}`}>{nombre}</Link>
                  </th>
                  {COLUMNAS.map(({ clave, nombre: columna }) => (
                    <td key={clave} data-columna={columna}>
                      <Casilla avance={progreso[clave]} />
                    </td>
                  ))}
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="nota">
          La diagonal marca lo que ya leíste entero o practicaste en los tres niveles.
        </p>
      </section>
      <section className="seccion" aria-labelledby="titulo-huecos">
        <h2 id="titulo-huecos">Lo que el manual no indica</h2>
        <p>
          Situaciones que pueden pasar al aplicar y que el manual no resuelve, cada una con su nota
          didáctica.
        </p>
        <p className="botones enlaces">
          <Link className="boton" to="/aprender/huecos">
            Ver los huecos del manual
          </Link>
        </p>
      </section>
    </Pagina>
  )
}
