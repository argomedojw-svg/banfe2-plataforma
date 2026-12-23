import { Link } from 'react-router'
import { FICHAS, NOMBRE_DE_PARTE, NUMERO_DE, subpruebaDe } from '../../contenido/fichas'
import { SUBPRUEBAS } from '../../contenido/subpruebas'
import type { IdSubprueba } from '../../contenido/tipos'
import { useEstudio } from '../../estudio'
import { PARTES, progresoDe, type Avance, type Progreso } from '../../estudio/progreso'
import { Marca } from '../../ui/Marca'
import { Pagina } from '../../ui/Pagina'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { RutaSugerida } from '../estudio/RutaSugerida'
import './aprender.css'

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

/** Subpruebas con ficha, por su número en el protocolo. */
const CON_FICHA_POR_NUMERO = new Map(
  Object.entries(NUMERO_DE).map(([id, numero]) => [numero, id as IdSubprueba]),
)

export function Aprender() {
  const estado = useEstudio()
  return (
    <Pagina titulo="Aprender">
      <AvisoDeEstudio />
      <RutaSugerida />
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
            {SUBPRUEBAS.map(({ numero, nombre }) => {
              const id = CON_FICHA_POR_NUMERO.get(numero)
              if (!id) {
                return (
                  <tr key={numero}>
                    <th scope="row" className="secundario">
                      <span className="numero">{numero}</span> {nombre}
                    </th>
                    <td colSpan={COLUMNAS.length} className="secundario">
                      Fase 5
                    </td>
                  </tr>
                )
              }
              const progreso = progresoDe(estado, id)
              return (
                <tr key={numero}>
                  <th scope="row">
                    <span className="numero">{numero}</span>{' '}
                    <Link to={`/aprender/${id}/${FICHAS[id].pantallas[0]!.id}`}>
                      {subpruebaDe(id).nombre}
                    </Link>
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
          Situaciones que pueden pasar al aplicar y que el manual no resuelve. Puedes pedir una nota
          didáctica para cada una.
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
