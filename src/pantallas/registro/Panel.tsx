import { nombrarPuntuacion } from '../../contenido/subpruebas'
import {
  escribirNormalizada,
  escribirRango,
  filaDeTablaA,
  NOMBRE_COLUMNA,
  tablaA,
  type Columna,
  type Resultado,
  type ResultadoConBaremo,
  type ResultadoDeColumna,
  type Variable,
} from '../../motor'
import { contar } from '../../ui/textos'

const COLUMNAS = ['OM', 'PFA', 'DL', 'TOTAL'] as const satisfies readonly Columna[]

/** La fila de la tabla A con la celda en la que cae la puntuación. */
function CeldasDeCodigo({
  resultado,
  variable,
}: {
  resultado: ResultadoConBaremo
  variable: Variable
}) {
  const { grupo, areas } = resultado
  const area = (['OM', 'PFA', 'DL'] as const).find((nombre) =>
    areas[nombre].sumandos.some((sumando) => sumando.variable === variable),
  )
  if (!area) return null
  const sumando = areas[area].sumandos.find((candidato) => candidato.variable === variable)
  const celdas = filaDeTablaA(grupo, variable)
  return (
    <>
      {celdas ? (
        <table className="celdas">
          <caption className="nota">Tabla {tablaA(grupo.id)}: qué natural da cada código</caption>
          <thead>
            <tr>
              {celdas.map(({ codigo }) => (
                <th key={codigo} scope="col">
                  {codigo}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {celdas.map(({ codigo, rango }) => (
                <td key={codigo} data-elegida={sumando?.codigo === codigo || undefined}>
                  {rango ? escribirRango(rango) : <span className="secundario">en blanco</span>}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      ) : (
        <p className="menor">No se codifica: se suma tal cual.</p>
      )}
      <p className="nota">Aporta al área {NOMBRE_COLUMNA[area].toLowerCase()}.</p>
    </>
  )
}

function describirPendiente(columna: ResultadoDeColumna, faltan: number): string {
  if (columna.estado === 'incompleta') {
    return faltan > 0 ? `faltan ${faltan}` : 'incompleta'
  }
  return columna.estado === 'sin-valor' ? 'sin valor' : 'por decidir'
}

function Sumas({ resultado }: { resultado: ResultadoConBaremo }) {
  const { areas, total } = resultado
  const faltanEn = (columna: Columna): number => {
    const sumandos =
      columna === 'TOTAL'
        ? [...areas.OM.sumandos, ...areas.PFA.sumandos, ...areas.DL.sumandos]
        : areas[columna].sumandos
    return sumandos.filter(({ estado }) => estado === 'sin-registrar').length
  }
  return (
    <table className="sumas">
      <thead>
        <tr>
          <th scope="col">Área</th>
          <th scope="col">Natural</th>
          <th scope="col">Normalizada</th>
        </tr>
      </thead>
      <tbody>
        {COLUMNAS.map((nombre) => {
          const columna = nombre === 'TOTAL' ? total : areas[nombre]
          return (
            <tr key={nombre}>
              <th scope="row">{nombre === 'TOTAL' ? 'Total' : NOMBRE_COLUMNA[nombre]}</th>
              <td>{columna.natural ?? '–'}</td>
              <td>
                {columna.normalizada ? (
                  <span className="recuadro">{escribirNormalizada(columna.normalizada)}</span>
                ) : (
                  <span className="secundario">
                    {describirPendiente(columna, faltanEn(nombre))}
                  </span>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export function Panel({
  resultado,
  variable,
  registradas,
  pedidas,
}: {
  resultado: Resultado
  variable: Variable | null
  registradas: number
  pedidas: number
}) {
  const cuenta = (
    <p className="menor secundario">
      {contar(registradas, 'puntuación registrada', 'puntuaciones registradas')} de {pedidas}
    </p>
  )
  if (resultado.tipo !== 'con-baremo') {
    return (
      <aside className="panel-registro" aria-label="Registro en curso">
        <section>
          <h2>Cómo va el registro</h2>
          {cuenta}
        </section>
      </aside>
    )
  }
  return (
    <aside className="panel-registro" aria-label="Cálculo en curso">
      <section>
        <h2>De dónde sale</h2>
        {variable ? (
          <>
            <p className="panel-puntuacion">{nombrarPuntuacion(variable)}</p>
            <CeldasDeCodigo resultado={resultado} variable={variable} />
          </>
        ) : (
          <p className="menor secundario">
            Ponte en una casilla para ver la fila de la tabla que le corresponde.
          </p>
        )}
      </section>
      <section>
        <h2>Cómo va la suma</h2>
        {cuenta}
        <Sumas resultado={resultado} />
      </section>
    </aside>
  )
}
