import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { EJEMPLO } from '../../almacen'
import type { EvaluacionGuardada } from '../../almacen/evaluacion'
import { useEvaluacion, useTienda, type Edicion } from '../../almacen/usar'
import { SUBPRUEBAS } from '../../contenido/subpruebas'
import {
  DATOS,
  LISTA_DE_VARIABLES,
  type DecisionPendiente,
  type DecisionTomada,
  type Eleccion,
  type ResultadoConBaremo,
  type ResultadoDeColumna,
} from '../../motor'
import { Avisos } from '../../ui/Avisos'
import { Carga } from '../../ui/Carga'
import { Cierre } from '../../ui/Cierre'
import { Decision } from '../../ui/Decision'
import { Ficha } from '../../ui/Ficha'
import { Guardado } from '../../ui/Guardado'
import { Pagina } from '../../ui/Pagina'
import { resumir } from '../../ui/resumen'
import { contar, escribirDia } from '../../ui/textos'
import { HojaDeResumen } from './HojaDeResumen'
import { identificar } from './identificar'
import { ProveedorDeOrigen, type Seguido } from './origen'
import { PanelDeOrigen } from './PanelDeOrigen'
import { Perfil } from './Perfil'
import { RegistroDetallado } from './RegistroDetallado'
import { FILAS_DE_TOTALES, Totales } from './Totales'
import './resultados.css'

function Decisiones({
  decisiones,
  pendientes,
  alElegir,
}: {
  decisiones: readonly (DecisionPendiente | DecisionTomada)[]
  pendientes: number
  /** `null` si la evaluación está cerrada. */
  alElegir: ((id: string, eleccion: Eleccion | null) => void) | null
}) {
  return (
    <section className="seccion" aria-labelledby="titulo-decisiones">
      <h2 id="titulo-decisiones">
        {pendientes > 0
          ? `${pendientes === 1 ? 'Falta' : 'Faltan'} ${contar(pendientes, 'decisión tuya', 'decisiones tuyas')}`
          : 'Lo que decidiste'}
      </h2>
      <div className="decisiones">
        {decisiones.map((decision) => (
          <Decision
            key={decision.id}
            decision={decision}
            alElegir={alElegir && ((eleccion) => alElegir(decision.id, eleccion))}
          />
        ))}
      </div>
    </section>
  )
}

/** El caso de estudio trae sus propios resultados impresos, y no coinciden del todo. */
function LoQueImprimeElManual({
  evaluacion,
  resultado: { areas, total },
}: {
  evaluacion: EvaluacionGuardada
  resultado: ResultadoConBaremo
}) {
  const { impreso_en_manual: impreso, notas } = DATOS.caso_manual
  const intacto = LISTA_DE_VARIABLES.every(
    (variable) => evaluacion.naturales[variable] === EJEMPLO.naturales[variable],
  )
  if (!intacto) {
    return (
      <p className="aviso no-imprimir">
        Cambiaste alguna puntuación: esto ya no es el caso impreso en el manual.
      </p>
    )
  }
  const escribir = ({ natural, normalizada }: ResultadoDeColumna) =>
    `${natural} → ${normalizada?.tipo === 'exacta' ? normalizada.valor : '–'}`
  return (
    <section className="seccion" aria-labelledby="titulo-impreso">
      <h2 id="titulo-impreso">Lo que imprime el manual</h2>
      <div className="impreso">
        <table>
          <thead>
            <tr>
              <th scope="col">Natural → normalizada</th>
              <th scope="col">Figura 4-1</th>
              <th scope="col">Según las tablas</th>
            </tr>
          </thead>
          <tbody>
            {FILAS_DE_TOTALES.map(({ columna, rotulo }) => {
              const enElManual = `${impreso.natural[columna]} → ${impreso.normalizada[columna]}`
              const calculado = escribir(columna === 'TOTAL' ? total : areas[columna])
              return (
                <tr key={columna}>
                  <th scope="row">{rotulo}</th>
                  <td className={enElManual === calculado ? undefined : 'rotulo-errata'}>
                    {enElManual}
                  </td>
                  <td>{calculado}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <ul className="menor">
          {notas.map((nota) => (
            <li key={nota}>{nota}</li>
          ))}
          <li className="nota">Notas del archivo de datos sobre la figura 4-1 del manual.</li>
        </ul>
      </div>
    </section>
  )
}

/** Sin baremo solo quedan las naturales: ni código, ni suma, ni normalizada. */
function SoloNaturales({ naturales }: EvaluacionGuardada) {
  const registradas = SUBPRUEBAS.flatMap(({ nombre, tareas }) =>
    tareas.flatMap((tarea) =>
      tarea.puntuaciones
        .filter(({ variable }) => variable in naturales)
        .map(({ variable, rotulo }) => ({
          variable,
          subprueba: tarea.nombre ? `${nombre}, ${tarea.nombre}` : nombre,
          rotulo,
          natural: naturales[variable],
        })),
    ),
  )
  if (registradas.length === 0) return <p>Todavía no hay puntuaciones registradas.</p>
  return (
    <table className="lista">
      <thead>
        <tr>
          <th scope="col">Subprueba</th>
          <th scope="col">Puntuación</th>
          <th scope="col">Natural</th>
        </tr>
      </thead>
      <tbody>
        {registradas.map(({ variable, subprueba, rotulo, natural }) => (
          <tr key={variable}>
            <th scope="row">{subprueba}</th>
            <td>{rotulo}</td>
            <td className="anotado">{natural === 'no-aplicada' ? 'no aplicada' : natural}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Comparables({ evaluacion }: { evaluacion: EvaluacionGuardada }) {
  const otras = useTienda()
    .evaluaciones.filter(({ id, persona }) => persona === evaluacion.persona && id !== evaluacion.id)
    .sort((a, b) => b.fecha.localeCompare(a.fecha))
  if (otras.length === 0) return null
  return (
    <p className="menor no-imprimir comparables">
      {evaluacion.persona} tiene {contar(otras.length, 'evaluación más', 'evaluaciones más')}.
      Compara con la del{' '}
      {otras.map(({ id, fecha }, i) => (
        <span key={id}>
          {i > 0 && ' · '}
          <Link to={`/resultados/${evaluacion.id}/comparar/${id}`}>
            {escribirDia(fecha, 'corto')}
          </Link>
        </span>
      ))}
    </p>
  )
}

function HojaDeResultado(edicion: Edicion) {
  const { evaluacion, esEjemplo, cambiar } = edicion
  const { id, persona, elecciones, cierre } = evaluacion
  const { resultado, pedidas } = useMemo(() => resumir(evaluacion), [evaluacion])
  const [seguido, seguir] = useState<Seguido | null>(null)
  const origen = useMemo(() => ({ seguido, seguir }), [seguido])
  const conBaremo = resultado.tipo === 'con-baremo'
  // Las decisiones no cambian de lugar al tomarlas: quien decide no pierde su sitio.
  const [decisionesPrimero] = useState(conBaremo && resultado.pendientes.length > 0)

  function elegir(decision: string, eleccion: Eleccion | null): void {
    const { [decision]: _, ...resto } = elecciones
    cambiar({ elecciones: eleccion === null ? resto : { ...resto, [decision]: eleccion } })
  }

  const decisiones = conBaremo
    ? [...resultado.pendientes, ...resultado.tomadas].sort((a, b) => a.id.localeCompare(b.id))
    : []
  const bloqueDeDecisiones = conBaremo && decisiones.length > 0 && (
    <Decisiones
      decisiones={decisiones}
      pendientes={resultado.pendientes.length}
      alElegir={cierre ? null : elegir}
    />
  )
  const avisos = resultado.avisos.length > 0 && (
    <section className="seccion" aria-labelledby="titulo-avisos">
      <h2 id="titulo-avisos">Avisos</h2>
      <Avisos avisos={resultado.avisos} />
    </section>
  )

  return (
    <Pagina
      titulo={persona}
      antetitulo="Resultados"
      ancho="tabla"
      acciones={
        <>
          <Link className="boton" to={`/evaluaciones/${id}`}>
            {cierre ? 'Ver el registro' : 'Volver al registro'}
          </Link>
          <button type="button" className="boton" onClick={() => window.print()}>
            Imprimir
          </button>
        </>
      }
    >
      <p className="solo-impresion borrador">
        Borrador de estudio: requiere revisión de un profesional supervisor
      </p>
      <Ficha evaluacion={evaluacion} resultado={resultado} />
      <div className="no-imprimir">
        <Guardado {...edicion} />
        {esEjemplo ? (
          <p className="menor">Es el caso de estudio del capítulo 4 del manual.</p>
        ) : (
          <Comparables evaluacion={evaluacion} />
        )}
      </div>
      {!conBaremo ? (
        <>
          <div className="aviso aviso-fuerte sin-baremo">
            <p>
              <strong>Sin baremo.</strong> {resultado.motivo}. No se normaliza ni se usa el grupo más
              cercano.
            </p>
          </div>
          {avisos}
          <section className="seccion" aria-labelledby="titulo-naturales">
            <h2 id="titulo-naturales">Puntuaciones naturales</h2>
            <SoloNaturales {...evaluacion} />
          </section>
          <RegistroDetallado evaluacion={evaluacion} pedidas={pedidas} />
          <Cierre edicion={edicion} resultado={resultado} />
        </>
      ) : (
        <ProveedorDeOrigen value={origen}>
          <div
            className="resultado"
            data-siguiendo={seguido !== null || undefined}
            onKeyDown={({ key }) => key === 'Escape' && seguir(null)}
          >
            <div className="resultado-cuerpo">
              <Cierre edicion={edicion} resultado={resultado} />
              {decisionesPrimero && bloqueDeDecisiones}
              <section className="seccion" aria-labelledby="titulo-totales">
                <h2 id="titulo-totales">Puntuaciones totales</h2>
                <Totales resultado={resultado} />
              </section>
              {!decisionesPrimero && bloqueDeDecisiones}
              {avisos}
              <RegistroDetallado evaluacion={evaluacion} pedidas={pedidas} />
              {esEjemplo && <LoQueImprimeElManual evaluacion={evaluacion} resultado={resultado} />}
              <section className="seccion seccion-resumen" aria-labelledby="titulo-resumen">
                <h2 id="titulo-resumen">Hoja de resumen</h2>
                <p className="solo-impresion identificacion">
                  {identificar(evaluacion, resultado)}
                </p>
                <HojaDeResumen resultado={resultado} />
              </section>
              <section className="seccion seccion-perfil" aria-labelledby="titulo-perfil">
                <h2 id="titulo-perfil">Perfil por subprueba</h2>
                <Perfil evaluacion={evaluacion} resultado={resultado} />
              </section>
            </div>
            <PanelDeOrigen
              evaluacion={evaluacion}
              resultado={resultado}
              seguido={seguido}
              alCerrar={() => seguir(null)}
            />
          </div>
        </ProveedorDeOrigen>
      )}
    </Pagina>
  )
}

export function Resultado() {
  const { id = '' } = useParams()
  const edicion = useEvaluacion(id)
  if (typeof edicion === 'string' || 'fallo' in edicion) return <Carga carga={edicion} />
  return <HojaDeResultado key={id} {...edicion} />
}
