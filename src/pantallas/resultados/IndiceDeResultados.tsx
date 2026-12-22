import { Link } from 'react-router'
import { ID_EJEMPLO } from '../../almacen'
import type { EvaluacionGuardada } from '../../almacen/evaluacion'
import { useTienda } from '../../almacen/usar'
import { escribirNormalizada, type ResultadoDeColumna } from '../../motor'
import { Carga } from '../../ui/Carga'
import { Pagina } from '../../ui/Pagina'
import { resumir } from '../../ui/resumen'
import { escribirDia } from '../../ui/textos'
import { FILAS_DE_TOTALES } from './Totales'
import './indice.css'

function Celda({ normalizada, niveles }: ResultadoDeColumna) {
  if (!normalizada) return <td className="secundario">–</td>
  return (
    <td>
      <span className="recuadro">{escribirNormalizada(normalizada)}</span>
      <span className="nota">{niveles.join(' o ')}</span>
    </td>
  )
}

function Fila({ evaluacion }: { evaluacion: EvaluacionGuardada }) {
  const { resultado, situacion } = resumir(evaluacion)
  return (
    <tr>
      <th scope="row">
        <Link to={`/resultados/${evaluacion.id}`}>{escribirDia(evaluacion.fecha, 'corto')}</Link>
        <span className="nota">{situacion}</span>
      </th>
      {resultado.tipo === 'con-baremo' ? (
        FILAS_DE_TOTALES.map(({ columna }) => (
          <Celda
            key={columna}
            {...(columna === 'TOTAL' ? resultado.total : resultado.areas[columna])}
          />
        ))
      ) : (
        <td colSpan={FILAS_DE_TOTALES.length} className="secundario">
          {resultado.motivo}
        </td>
      )}
    </tr>
  )
}

/** Todas las evaluaciones, juntas por persona y con las cuatro normalizadas a la vista. */
export function IndiceDeResultados() {
  const { carga, evaluaciones } = useTienda()
  if (carga !== 'lista') return <Carga carga={carga} />
  const personas = Map.groupBy(
    [...evaluaciones].sort((a, b) => b.fecha.localeCompare(a.fecha)),
    ({ persona }) => persona,
  )
  const enOrden = [...personas].sort(([a], [b]) => a.localeCompare(b, 'es', { numeric: true }))

  return (
    <Pagina titulo="Resultados" ancho="hoja">
      {enOrden.length === 0 ? (
        <p>Todavía no hay evaluaciones en este navegador.</p>
      ) : (
        <div className="desplazable" tabIndex={0} role="region" aria-label="Resultados por persona">
          <table className="indice-resultados">
            <thead>
              <tr>
                <th scope="col">Evaluación</th>
                {FILAS_DE_TOTALES.map(({ columna, rotulo }) => (
                  <th key={columna} scope="col">
                    {rotulo}
                  </th>
                ))}
              </tr>
            </thead>
            {enOrden.map(([persona, suyas]) => {
              const [ultima, anterior] = suyas
              return (
                <tbody key={persona}>
                  <tr className="persona">
                    <th scope="rowgroup" colSpan={FILAS_DE_TOTALES.length + 1}>
                      <span>{persona}</span>
                      {ultima && anterior && (
                        <Link to={`/resultados/${anterior.id}/comparar/${ultima.id}`}>
                          Comparar las dos últimas
                        </Link>
                      )}
                    </th>
                  </tr>
                  {suyas.map((evaluacion) => (
                    <Fila key={evaluacion.id} evaluacion={evaluacion} />
                  ))}
                </tbody>
              )
            })}
          </table>
        </div>
      )}
      <p className="menor caso-aparte">
        También puedes ver <Link to={`/resultados/${ID_EJEMPLO}`}>los resultados del caso del manual</Link>
        .
      </p>
    </Pagina>
  )
}
