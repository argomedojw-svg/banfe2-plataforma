import { useId, useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import type { EvaluacionGuardada } from '../../almacen/evaluacion'
import { useEvaluacion, useTienda } from '../../almacen/usar'
import { SUBPRUEBAS } from '../../contenido/subpruebas'
import {
  calificar,
  comparar,
  describirGrupo,
  escribirNivelPerfil,
  type CambioDePuntuacion,
  type Comparacion as Cambios,
  type FilaDePerfil,
  type ResultadoConBaremo,
  type ResultadoDeColumna,
} from '../../motor'
import { Carga } from '../../ui/Carga'
import { CifrasDeEscala, Escala, RotulosDeEscala, type PuntoDeEscala } from '../../ui/Escala'
import { Pagina } from '../../ui/Pagina'
import { escribirDia } from '../../ui/textos'
import { FILAS_DE_TOTALES } from './Totales'
import './resultados.css'
import './comparacion.css'

const enOrden = (a: EvaluacionGuardada, b: EvaluacionGuardada) =>
  a.fecha.localeCompare(b.fecha) || a.creada.localeCompare(b.creada)

const conSigno = (diferencia: number): string =>
  diferencia > 0 ? `+${diferencia}` : `${diferencia}`.replace('-', '−')

function TotalesComparados({ columnas }: { columnas: Cambios['columnas'] }) {
  const punto = (
    lugar: 'arriba' | 'abajo',
    { normalizada }: ResultadoDeColumna,
  ): PuntoDeEscala[] =>
    normalizada
      ? [
          {
            id: lugar,
            normalizada,
            lugar,
            marca: (texto) => (
              <span className={`recuadro ${lugar === 'abajo' ? 'recuadro-lleno' : ''}`}>
                <span className="solo-lector">{lugar === 'arriba' ? 'Antes' : 'Después'}: </span>
                {texto}
              </span>
            ),
          },
        ]
      : []
  return (
    <table className="totales totales-comparados">
      <thead>
        <tr>
          <th scope="col">
            <span className="solo-lector">Puntuación</span>
          </th>
          <th scope="col">Natural</th>
          <th scope="col">
            <span className="solo-lector">Normalizada</span>
            <RotulosDeEscala />
          </th>
          <th scope="col">Diferencia</th>
          <th scope="col">Nivel</th>
        </tr>
      </thead>
      <tbody>
        {FILAS_DE_TOTALES.map(({ columna, rotulo }) => {
          const { antes, despues, diferencia, cambiaDeNivel } = columnas[columna]
          const puntos = [...punto('arriba', antes), ...punto('abajo', despues)]
          return (
            <tr key={columna}>
              <th scope="row">{rotulo}</th>
              <td className="total-natural apilado">
                <span>{antes.natural ?? '–'}</span>
                <span>{despues.natural ?? '–'}</span>
              </td>
              <td className="total-escala">
                <Escala puntos={puntos} alta>
                  {puntos.length < 2 && (
                    <span className="escala-aviso">
                      {puntos.length === 0 ? 'Ninguna tiene' : 'Una no tiene'} puntuación
                      normalizada
                    </span>
                  )}
                </Escala>
              </td>
              <td className="total-diferencia">
                {diferencia === null ? '–' : conSigno(diferencia)}
              </td>
              <td className="total-nivel apilado">
                {cambiaDeNivel ? (
                  <>
                    <span>{antes.niveles.join(' o ')}</span>
                    <span>{despues.niveles.join(' o ')}</span>
                  </>
                ) : (
                  <span>{(despues.niveles.length ? despues : antes).niveles.join(' o ') || '–'}</span>
                )}
              </td>
            </tr>
          )
        })}
      </tbody>
      <tfoot aria-hidden="true">
        <tr>
          <td colSpan={2} className="nota">
            Media 100, DE 15
          </td>
          <td>
            <CifrasDeEscala />
          </td>
          <td colSpan={2} />
        </tr>
      </tfoot>
    </table>
  )
}

const escribirNatural = (fila: FilaDePerfil | null): string => {
  if (!fila) return 'no se pide'
  if (fila.natural !== null) return `${fila.natural}`
  return fila.estado === 'no-aplicada' ? 'no aplicada' : '–'
}

const escribirNivel = (fila: FilaDePerfil | null): string =>
  fila?.nivel ? escribirNivelPerfil(fila.nivel) : '–'

function Par({ antes, despues }: { antes: string; despues: string }) {
  return (
    <>
      <td>{antes}</td>
      <td className={antes === despues ? undefined : 'cambia'}>{despues}</td>
    </>
  )
}

function PuntuacionesComparadas({ cambios }: { cambios: readonly CambioDePuntuacion[] }) {
  const porVariable = new Map(cambios.map((cambio) => [cambio.variable, cambio]))
  return (
    <table className="lista comparadas">
      <thead>
        <tr>
          <th scope="col" rowSpan={2}>
            Subprueba
          </th>
          <th scope="colgroup" colSpan={2}>
            Natural
          </th>
          <th scope="colgroup" colSpan={2}>
            Nivel del perfil, de 1 a 19
          </th>
        </tr>
        <tr>
          <th scope="col">Antes</th>
          <th scope="col">Después</th>
          <th scope="col">Antes</th>
          <th scope="col">Después</th>
        </tr>
      </thead>
      {SUBPRUEBAS.map(({ numero, nombre, tareas }) => {
        const filas = tareas.flatMap((tarea) =>
          tarea.puntuaciones.flatMap(({ variable, rotulo }) => {
            const cambio = porVariable.get(variable)
            return cambio
              ? [{ cambio, rotulo: tarea.nombre ? `${tarea.nombre}. ${rotulo}` : rotulo }]
              : []
          }),
        )
        if (filas.length === 0) return null
        return (
          <tbody key={numero}>
            <tr className="grupo">
              <th scope="rowgroup" colSpan={5}>
                {nombre}
              </th>
            </tr>
            {filas.map(({ cambio: { variable, antes, despues }, rotulo }) => (
              <tr key={variable}>
                <th scope="row">{rotulo}</th>
                <Par antes={escribirNatural(antes)} despues={escribirNatural(despues)} />
                <Par antes={escribirNivel(antes)} despues={escribirNivel(despues)} />
              </tr>
            ))}
          </tbody>
        )
      })}
    </table>
  )
}

/** Lo que hay que saber antes de leer un cambio. */
function Cautelas({
  mismoGrupo,
  antes,
  despues,
}: Pick<Cambios, 'mismoGrupo'> & { antes: ResultadoConBaremo; despues: ResultadoConBaremo }) {
  return (
    <div className="aviso aviso-fuerte cautelas">
      <p>
        <strong>Un cambio no prueba una mejora ni un deterioro.</strong> Puede deberse a la práctica
        (la segunda vez la persona ya conoce las tareas) o al error de medida.{' '}
        <span className="nota">Nota didáctica.</span>
      </p>
      <p>
        El manual no da el error estándar de medida ni datos de una segunda aplicación: no hay con
        qué calcular si un cambio es fiable.{' '}
        <span className="nota">Manual, cap. 3, «Confiabilidad y validez».</span>
      </p>
      {!mismoGrupo && (
        <p>
          <strong>Cambió el grupo normativo:</strong> de {describirGrupo(antes.grupo)} a{' '}
          {describirGrupo(despues.grupo)}. Cada evaluación se compara con personas distintas: la
          normalizada puede cambiar aunque el rendimiento sea el mismo.
        </p>
      )}
    </div>
  )
}

function Selector({
  rotulo,
  elegida,
  opciones,
  alElegir,
}: {
  rotulo: string
  elegida: EvaluacionGuardada
  opciones: readonly EvaluacionGuardada[]
  alElegir: (id: string) => void
}) {
  const campo = useId()
  return (
    <div className="campo">
      <label htmlFor={campo}>{rotulo}</label>
      <select
        id={campo}
        className="entrada"
        value={elegida.id}
        onChange={({ target }) => alElegir(target.value)}
      >
        {opciones.map(({ id, fecha }) => (
          <option key={id} value={id}>
            {escribirDia(fecha)}
          </option>
        ))}
      </select>
    </div>
  )
}

function Enfrentadas({ una, otra }: { una: EvaluacionGuardada; otra: EvaluacionGuardada }) {
  const navegar = useNavigate()
  const { evaluaciones } = useTienda()
  const [antes, despues] = enOrden(una, otra) <= 0 ? [una, otra] : [otra, una]
  const resultados = useMemo(() => [calificar(antes), calificar(despues)] as const, [antes, despues])
  const suyas = evaluaciones.filter(({ persona }) => persona === antes.persona).sort(enOrden)

  if (antes.persona !== despues.persona) {
    return (
      <Pagina titulo="Son de personas distintas" antetitulo="Comparación">
        <p>
          Una es de {antes.persona} y la otra, de {despues.persona}. Solo se comparan evaluaciones de
          la misma persona.
        </p>
      </Pagina>
    )
  }

  const elegir = (a: string, b: string) =>
    void navegar(`/resultados/${a}/comparar/${b}`, { replace: true })
  const [primero, segundo] = resultados
  const comparables = primero.tipo === 'con-baremo' && segundo.tipo === 'con-baremo'
  const cambios = comparables ? comparar(primero, segundo) : null

  return (
    <Pagina titulo={antes.persona} antetitulo="Comparación de dos evaluaciones" ancho="hoja">
      <div className="extremos">
        {/* Con dos evaluaciones no hay nada que elegir. */}
        {suyas.length > 2 ? (
          <>
            <Selector
              rotulo="Antes"
              elegida={antes}
              opciones={suyas.filter(({ id }) => id !== despues.id)}
              alElegir={(id) => elegir(id, despues.id)}
            />
            <Selector
              rotulo="Después"
              elegida={despues}
              opciones={suyas.filter(({ id }) => id !== antes.id)}
              alElegir={(id) => elegir(antes.id, id)}
            />
          </>
        ) : null}
        <p>
          <span className="recuadro">Antes</span>{' '}
          <Link to={`/resultados/${antes.id}`}>{escribirDia(antes.fecha)}</Link>, {antes.edad} años
        </p>
        <p>
          <span className="recuadro recuadro-lleno">Después</span>{' '}
          <Link to={`/resultados/${despues.id}`}>{escribirDia(despues.fecha)}</Link>, {despues.edad}{' '}
          años
        </p>
      </div>
      {cambios && comparables ? (
        <>
          <Cautelas mismoGrupo={cambios.mismoGrupo} antes={primero} despues={segundo} />
          <section className="seccion" aria-labelledby="titulo-totales">
            <h2 id="titulo-totales">Puntuaciones totales</h2>
            <TotalesComparados columnas={cambios.columnas} />
          </section>
          <section className="seccion" aria-labelledby="titulo-puntuaciones">
            <h2 id="titulo-puntuaciones">Puntuación por puntuación</h2>
            <p className="menor">En negrita, lo que cambió.</p>
            <PuntuacionesComparadas cambios={cambios.puntuaciones} />
          </section>
        </>
      ) : (
        <p className="aviso aviso-fuerte">
          Al menos una de las dos no tiene baremo: no hay puntuaciones normalizadas que comparar.
        </p>
      )}
    </Pagina>
  )
}

export function Comparacion() {
  const { id = '', otra = '' } = useParams()
  const una = useEvaluacion(id)
  const segunda = useEvaluacion(otra)
  if (typeof una === 'string' || 'fallo' in una) return <Carga carga={una} />
  if (typeof segunda === 'string' || 'fallo' in segunda) return <Carga carga={segunda} />
  return <Enfrentadas una={una.evaluacion} otra={segunda.evaluacion} />
}

