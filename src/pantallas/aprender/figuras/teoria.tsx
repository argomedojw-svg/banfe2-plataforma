import { Link } from 'react-router'
import { CON_FICHA, FICHAS, subpruebaDe } from '../../../contenido/fichas'
import { alcanceDe, RECORTES } from '../../../contenido/teoria/edades'
import { MAPA_CONCEPTUAL } from '../../../contenido/teoria/mapa'
import type { IdSubprueba } from '../../../contenido/tipos'
import { DATOS, tablaA, tablaB, type GrupoNormativo, type IdGrupo } from '../../../motor'
import { SinPartir } from '../../../ui/SinPartir'
import { Cerebro } from '../Cerebro'

const EnlaceAFicha = ({ id }: { id: IdSubprueba }) => (
  <Link to={`/aprender/${id}/${FICHAS[id].pantallas[0]!.id}`}>{subpruebaDe(id).nombre}</Link>
)

/* ---------- Capítulo 1: maduración ---------- */

const ULTIMA_EDAD = 30
const enEdad = (edad: number) => `${(edad / ULTIMA_EDAD) * 100}%`

const HITOS: readonly { que: string; cuando: string; desde: number; hasta: number }[] = [
  { que: 'Conexiones', cuando: 'su máximo, a los 3 años y medio', desde: 3.5, hasta: 3.5 },
  { que: 'Tamaño', cuando: '90 % del adulto a los 5 años', desde: 5, hasta: 5 },
  { que: 'Sustancia blanca', cuando: 'aumenta de los 4 a los 13 años', desde: 4, hasta: 13 },
  { que: 'Sustancia gris', cuando: 'su máximo, a los 11 o 12 años', desde: 11, hasta: 12 },
  { que: 'Mielina', cuando: 'se completa entre los 20 y los 30', desde: 20, hasta: 30 },
]

/** Los grupos que caben enteros en la línea: hasta los 30 años. */
const GRUPOS_JOVENES = DATOS.grupos.filter(
  ({ edad, escolaridad }) => edad[1] <= ULTIMA_EDAD && (escolaridad === null || escolaridad[0] === 10),
)

function Maduracion() {
  return (
    <div className="maduracion">
      <ol>
        {HITOS.map(({ que, cuando, desde, hasta }) => (
          <li key={que}>
            <p className="menor">
              <strong>{que}:</strong> {cuando}
            </p>
            <div className="linea-de-edad" aria-hidden="true">
              {desde === hasta ? (
                <i className="hito" style={{ left: enEdad(desde) }} />
              ) : (
                <i
                  className="tramo"
                  style={{ left: enEdad(desde), width: enEdad(hasta - desde) }}
                />
              )}
            </div>
          </li>
        ))}
      </ol>
      <div className="edades" aria-hidden="true">
        {[0, 5, 10, 15, 20, 25, 30].map((edad) => (
          <span key={edad} style={{ left: enEdad(edad) }}>
            {edad}
          </span>
        ))}
      </div>
      <p className="menor">
        <strong>Grupos normativos:</strong> cada dos años hasta los 15, y uno solo de 16 a 30
      </p>
      <div className="linea-de-grupos" aria-hidden="true">
        {GRUPOS_JOVENES.map(({ id, edad: [desde, hasta] }) => (
          <i
            key={id}
            style={{
              left: enEdad(desde),
              width: enEdad(Math.min(hasta + 1, ULTIMA_EDAD) - desde),
            }}
          />
        ))}
      </div>
    </div>
  )
}

/* ---------- Capítulo 2: tabla 2-1 ---------- */

function MapaConceptual() {
  return (
    <ol className="mapa-conceptual">
      {MAPA_CONCEPTUAL.map(({ nombre, region, procesos }) => (
        <li key={nombre}>
          <h2>{nombre}</h2>
          <p className="nota">{region}</p>
          <ul>
            {procesos.map(({ nombre: proceso, subpruebas }) => (
              <li key={proceso}>
                {proceso}
                <span className="nota">
                  {subpruebas.length === 0
                    ? 'El manual no dice cuál lo mide'
                    : subpruebas.map((id, i) => (
                        <span key={id}>
                          {i > 0 && ' y '}
                          <EnlaceAFicha id={id} />
                        </span>
                      ))}
                </span>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ol>
  )
}

/* ---------- Capítulo 3: los once grupos y la tasa base ---------- */

const escribirEdad = ([desde, hasta]: readonly [number, number]) => `${desde} a ${hasta} años`

/** Las tablas del total de un grupo pueden ir en otra: «B-6 y B-7». */
function tablasDe({ id }: GrupoNormativo): string {
  const [areas, total] = [tablaB(id, 'OM'), tablaB(id, 'TOTAL')]
  return `Tablas ${tablaA(id)} y ${areas === total ? areas : `${areas}, ${total}`}`
}

const EDADES_ADULTAS = [
  ...new Map(
    DATOS.grupos.filter(({ escolaridad }) => escolaridad).map(({ edad }) => [edad[0], edad]),
  ).values(),
]

function Grupos() {
  const conEscolaridad = (edad: number, escolaridad: number) =>
    DATOS.grupos.find((uno) => uno.edad[0] === edad && uno.escolaridad?.[0] === escolaridad)
  return (
    <table className="tabla-de-grupos">
      <thead>
        <tr>
          <th scope="col">Edad</th>
          <th scope="col">Escolaridad de 4 a 9 años</th>
          <th scope="col">Escolaridad de 10 a 24 años</th>
        </tr>
      </thead>
      <tbody>
        {DATOS.grupos
          .filter(({ escolaridad }) => !escolaridad)
          .map((grupo) => (
            <tr key={grupo.id}>
              <th scope="row">{escribirEdad(grupo.edad)}</th>
              <td colSpan={2} data-grupo>
                <SinPartir>{tablasDe(grupo)}</SinPartir>
              </td>
            </tr>
          ))}
        {EDADES_ADULTAS.map((edad) => (
          <tr key={edad[0]}>
            <th scope="row">{escribirEdad(edad)}</th>
            {[4, 10].map((escolaridad) => {
              const grupo = conEscolaridad(edad[0], escolaridad)
              return grupo ? (
                <td key={escolaridad} data-grupo>
                  <SinPartir>{tablasDe(grupo)}</SinPartir>
                </td>
              ) : (
                <td key={escolaridad} data-sin-normas>
                  <span>Sin normas</span>
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Una prueba que acierta con el 90 % de cada grupo, y un trastorno que tiene el 5 %. */
export const DE_CADA_MIL = {
  con: { total: 50, bajos: 45 },
  sin: { total: 950, bajos: 95 },
} as const

const PASO = 10
const POR_FILA = 50

/** Un trazo de longitud cero con punta redonda es un punto: una fila de 50, en un solo trazo. */
function puntos(desde: number, hasta: number): string {
  return Array.from({ length: hasta - desde }, (_, i) => {
    const n = desde + i
    return `M${((n % POR_FILA) + 0.5) * PASO} ${(Math.floor(n / POR_FILA) + 0.5) * PASO}h0`
  }).join('')
}

function Puntos({ quienes, total, bajos }: { quienes: string; total: number; bajos: number }) {
  return (
    <div aria-hidden="true">
      <p className="menor">
        <strong>
          {quienes}: {total}
        </strong>
      </p>
      <svg viewBox={`0 0 ${POR_FILA * PASO} ${(total / POR_FILA) * PASO}`}>
        <path className="punto-normal" d={puntos(bajos, total)} />
        <path className="punto-bajo" d={puntos(0, bajos)} />
      </svg>
    </div>
  )
}

function DeCadaMil() {
  const { con, sin } = DE_CADA_MIL
  return (
    <div className="de-cada-mil">
      <Puntos quienes="Con demencia" {...con} />
      <Puntos quienes="Sin demencia" {...sin} />
      <table>
        <thead>
          <tr>
            <th scope="col">Personas</th>
            <th scope="col">
              <i className="clave" data-punto="bajo" aria-hidden="true" /> Resultado bajo
            </th>
            <th scope="col">
              <i className="clave" data-punto="normal" aria-hidden="true" /> Resultado normal
            </th>
          </tr>
        </thead>
        <tbody>
          {(
            [
              ['Con demencia', con],
              ['Sin demencia', sin],
            ] as const
          ).map(([quienes, { total, bajos }]) => (
            <tr key={quienes}>
              <th scope="row">
                {quienes}: {total}
              </th>
              <td>
                <b>{bajos}</b>
              </td>
              <td>{total - bajos}</td>
            </tr>
          ))}
          <tr>
            <th scope="row">En total: {con.total + sin.total}</th>
            <td>
              <b>{con.bajos + sin.bajos}</b>
            </td>
            <td>{con.total + sin.total - con.bajos - sin.bajos}</td>
          </tr>
        </tbody>
      </table>
    </div>
  )
}

/* ---------- Capítulo 4: a quién ---------- */

/** Desde los 10 años todos los grupos piden lo mismo, salvo uno. */
const COLUMNAS_DE_EDAD: readonly { nombre: string; grupo: IdGrupo }[] = [
  { nombre: '6 y 7 años', grupo: '6-7' },
  { nombre: '8 y 9 años', grupo: '8-9' },
  { nombre: '10 años o más', grupo: '10-11' },
]

const EL_QUE_VARIA: IdGrupo = '31-55_esc4-9'

function QuienHaceCadaUna() {
  return (
    <>
      <table className="quien-hace">
        <thead>
          <tr>
            <th scope="col">Subprueba</th>
            {COLUMNAS_DE_EDAD.map(({ nombre }) => (
              <th key={nombre} scope="col">
                {nombre}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {CON_FICHA.map((id) => (
            <tr key={id}>
              <th scope="row">
                <EnlaceAFicha id={id} />
              </th>
              {COLUMNAS_DE_EDAD.map(({ grupo }) => {
                const alcance = alcanceDe(id, grupo)
                return (
                  <td key={grupo} data-alcance={alcance}>
                    {alcance === 'entera'
                      ? 'Entera'
                      : alcance === 'no'
                        ? 'No se aplica'
                        : RECORTES[grupo]?.[id]}
                    {grupo === '10-11' && RECORTES[EL_QUE_VARIA]?.[id] && (
                      <span className="solo-lector">, con una excepción</span>
                    )}
                    {grupo === '10-11' && RECORTES[EL_QUE_VARIA]?.[id] && (
                      <span aria-hidden="true"> *</span>
                    )}
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
      <p className="nota">
        * De 31 a 55 años con escolaridad de 4 a 9 solo se usan las listas 1 y 2.
      </p>
    </>
  )
}

export const FIGURAS_DE_TEORIA = {
  regiones: () => <Cerebro />,
  maduracion: Maduracion,
  'mapa-conceptual': MapaConceptual,
  grupos: Grupos,
  'de-cada-mil': DeCadaMil,
  'quien-hace-cada-una': QuienHaceCadaUna,
}
