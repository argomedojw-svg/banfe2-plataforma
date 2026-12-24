import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { nombrarDeQue } from '../../contenido/deQue'
import { useEstudio } from '../../estudio'
import {
  calibrar,
  elegirPreguntas,
  misErrores,
  SEGURIDADES,
  todasLasRespuestas,
  ultimasRespuestas,
  type RespuestaDada,
  type Seguridad,
  type Veredicto,
} from '../../estudio/preguntas'
import {
  barajarOpciones,
  origenDe,
  preguntaDe,
  PREGUNTAS,
  type PreguntaSituada,
} from '../../practica/preguntas'
import type { Opcion } from '../../practica/tipos'
import { Pagina } from '../../ui/Pagina'
import { contar } from '../../ui/textos'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { CitaPlegada, DeDonde } from '../estudio/Citas'
import { empezar, useIntento } from '../practicar/intento'
import { Opciones } from '../practicar/Opciones'
import { ElegirDeQue, useDeQue } from './ElegirDeQue'
import '../practicar/practicar.css'
import './aprender.css'
import './repaso.css'

const NOMBRE_DE_SEGURIDAD: Record<Seguridad, string> = {
  adivinando: 'Adivinando',
  dudando: 'Con dudas',
  segura: 'Con seguridad',
}

const EXPLICAR: Record<Veredicto, string> = {
  pocas: 'Aún son pocas respuestas para decir algo. Hacen falta unas quince.',
  exceso:
    'Fallas a menudo cuando respondes «Con seguridad». Esos errores no se revisan solos: antes de marcarla, busca la regla que sostiene tu respuesta.',
  falta: 'Aciertas casi siempre cuando crees adivinar. Sabes más de lo que crees.',
  ajustada: 'Tu seguridad acompaña a tus aciertos: cuando dices que lo sabes, sueles saberlo.',
}

interface Contestada extends RespuestaDada {
  opcion: Opcion
}

function UnaPregunta({
  pregunta,
  ultima,
  alContestar,
  alSeguir,
}: {
  pregunta: PreguntaSituada
  ultima: boolean
  alContestar: (respuesta: Contestada) => void
  alSeguir: () => void
}) {
  const [opciones] = useState(() => barajarOpciones(pregunta.opciones))
  const [elegida, setElegida] = useState<Opcion | null>(null)
  const [dada, setDada] = useState<Contestada | null>(null)
  const encabezado = useRef<HTMLHeadingElement>(null)
  const correccion = useRef<HTMLDivElement>(null)
  useEffect(() => encabezado.current?.focus({ preventScroll: true }), [])
  useEffect(() => {
    if (dada) correccion.current?.focus({ preventScroll: true })
  }, [dada])

  const correcta = opciones.find((una) => una.correcta)!
  const { ruta, origen } = origenDe(pregunta)

  function responder(seguridad: Seguridad) {
    if (!elegida) return
    const respuesta = { opcion: elegida, bien: elegida === correcta, seguridad }
    setDada(respuesta)
    alContestar(respuesta)
  }

  return (
    <section className="tarjeta-de-repaso" aria-labelledby="titulo-pregunta">
      <p className="menor secundario">{nombrarDeQue(pregunta.de)}</p>
      <h2 id="titulo-pregunta" ref={encabezado} tabIndex={-1}>
        {pregunta.pregunta}
      </h2>
      <Opciones
        opciones={opciones}
        elegida={elegida?.texto ?? null}
        fallidas={dada && !dada.bien ? [dada.opcion.texto] : []}
        resuelta={dada ? correcta.texto : null}
        alElegir={setElegida}
      />
      {elegida && !dada && (
        <div className="seguridad" role="group" aria-labelledby="titulo-seguridad">
          <p id="titulo-seguridad" className="menor">
            ¿Con cuánta seguridad?
          </p>
          <div className="recuerdos">
            {SEGURIDADES.map((una) => (
              <button key={una} type="button" className="boton" onClick={() => responder(una)}>
                {NOMBRE_DE_SEGURIDAD[una]}
              </button>
            ))}
          </div>
        </div>
      )}
      {dada && (
        <div ref={correccion} tabIndex={-1} className="respuesta-de-tarjeta">
          <p>
            <strong className={dada.bien ? undefined : 'rotulo-errata'}>
              {dada.bien ? 'Correcto.' : 'No es esa.'}
            </strong>{' '}
            {dada.opcion.porque}
          </p>
          {!dada.bien && (
            <p>
              <strong>La correcta: «{correcta.texto}».</strong> {correcta.porque}
            </p>
          )}
          {!dada.bien && dada.seguridad === 'segura' && (
            <p className="menor">
              La diste por segura. Es el error que más conviene repasar: nadie comprueba lo que cree
              saber.
            </p>
          )}
          {'cita' in origen ? <CitaPlegada cita={origen.cita} /> : <DeDonde fuente={origen.fuente} />}
          <p className="menor">
            <Link to={ruta}>
              {dada.bien ? 'Verlo' : 'Repasarlo'} en su{' '}
              {pregunta.de === 'general' ? 'lección' : 'ficha'}
            </Link>
          </p>
          <div className="botones">
            <button type="button" className="boton boton-principal" onClick={alSeguir}>
              {ultima ? 'Ver cómo te fue' : 'Siguiente pregunta'}
            </button>
          </div>
        </div>
      )}
    </section>
  )
}

function Resumen({
  dadas,
  alTerminar,
}: {
  dadas: Readonly<Record<string, RespuestaDada>>
  alTerminar: () => void
}) {
  const titulo = useRef<HTMLHeadingElement>(null)
  useEffect(() => titulo.current?.focus({ preventScroll: true }), [])
  const ids = Object.keys(dadas)
  const falladas = ids.filter((id) => !dadas[id]!.bien)
  return (
    <section className="seccion" aria-labelledby="titulo-fin">
      <h2 id="titulo-fin" ref={titulo} tabIndex={-1}>
        Acertaste {ids.length - falladas.length} de {ids.length}
      </h2>
      {falladas.length > 0 ? (
        <>
          <p>Estas quedan en «Mis errores» hasta que las aciertes.</p>
          <ListaDeErrores ids={falladas} seguras={(id) => dadas[id]!.seguridad === 'segura'} />
        </>
      ) : (
        <p>Sin errores en esta tanda.</p>
      )}
      <p className="botones enlaces">
        <button type="button" className="boton boton-principal" onClick={alTerminar}>
          Volver a las preguntas
        </button>
      </p>
    </section>
  )
}

function ListaDeErrores({
  ids,
  seguras,
}: {
  ids: readonly string[]
  seguras: (id: string) => boolean
}) {
  return (
    <ul className="por-repetir">
      {ids.map((id) => {
        const pregunta = preguntaDe(id)
        if (!pregunta) return null
        return (
          <li key={id}>
            <p>
              {pregunta.pregunta}{' '}
              <span className="nota">
                {nombrarDeQue(pregunta.de)}
                {seguras(id) && '. Fallada con seguridad'}
              </span>
            </p>
            <Link className="boton boton-chico" to={origenDe(pregunta).ruta}>
              Repasar
            </Link>
          </li>
        )
      })}
    </ul>
  )
}

function Tanda({ ids, alTerminar }: { ids: readonly string[]; alTerminar: () => void }) {
  const { intento, guardar, contestar } = useIntento(() =>
    empezar({ subprueba: null, caso: null, nivel: 'preguntas' }),
  )
  const [turno, setTurno] = useState(0)
  const actual = ids[turno]
  if (actual === undefined) {
    return <Resumen dadas={intento.preguntas ?? {}} alTerminar={alTerminar} />
  }
  const pregunta = preguntaDe(actual)!

  function anotar({ opcion, bien, seguridad }: Contestada) {
    guardar((antes) => ({
      preguntas: { ...antes.preguntas, [actual!]: { bien, seguridad } },
      terminado: turno === ids.length - 1,
    }))
    if (!('regla' in pregunta)) return
    const { regla } = pregunta
    contestar(bien ? { bien: [regla], mal: [] } : { bien: [], mal: [opcion.regla ?? regla] })
  }

  return (
    <>
      <div className="avance-de-sesion">
        <p className="menor numero">
          {turno + 1} de {ids.length}
        </p>
        <progress value={turno} max={ids.length} aria-label="Preguntas contestadas" />
        <button type="button" className="boton boton-discreto" onClick={alTerminar}>
          Dejarlo aquí
        </button>
      </div>
      <UnaPregunta
        key={actual}
        pregunta={pregunta}
        ultima={turno === ids.length - 1}
        alContestar={anotar}
        alSeguir={() => setTurno(turno + 1)}
      />
    </>
  )
}

function Portada({ alEmpezar }: { alEmpezar: (ids: readonly string[]) => void }) {
  const { intentos } = useEstudio()
  const [de, setDe] = useDeQue()
  const todas = PREGUNTAS.map(({ id }) => id)
  const ids = PREGUNTAS.filter((una) => !de || una.de === de).map(({ id }) => id)
  const ultimas = ultimasRespuestas(intentos)
  const errores = misErrores(todas, intentos)
  const sinVer = ids.filter((id) => !ultimas[id]).length
  const { por, veredicto } = calibrar(todasLasRespuestas(intentos))
  const contestadas = SEGURIDADES.reduce((suma, una) => suma + por[una].total, 0)

  return (
    <>
      <p>
        Antes de ver la corrección dices con cuánta seguridad respondes. Así distingues lo que sabes
        de lo que crees saber.
      </p>
      <div className="elegir-tarjetas">
        <ElegirDeQue de={de} alElegir={setDe} />
      </div>
      <div className="ruta-sugerida">
        <div>
          <p className="menor secundario">{contar(ids.length, 'pregunta', 'preguntas')}</p>
          <p className="ruta-paso">
            {sinVer > 0 ? `${sinVer} sin contestar todavía` : 'Ya las contestaste todas'}
          </p>
        </div>
        <button
          type="button"
          className="boton boton-principal"
          onClick={() => alEmpezar(elegirPreguntas(ids, intentos))}
        >
          {ids.length > 10 ? 'Contestar diez' : `Contestar ${ids.length}`}
        </button>
      </div>
      {errores.length > 0 && (
        <section className="seccion" aria-labelledby="titulo-errores">
          <h2 id="titulo-errores">Mis errores</h2>
          <p>Salen de aquí al acertarlas. Primero, las que fallaste con seguridad.</p>
          <ListaDeErrores
            ids={errores}
            seguras={(id) => ultimas[id]!.seguridad === 'segura'}
          />
          <p className="botones enlaces">
            <button
              type="button"
              className="boton"
              onClick={() => alEmpezar(errores.slice(0, 10))}
            >
              Volver a contestarlas
            </button>
          </p>
        </section>
      )}
      {contestadas > 0 && (
        <section className="seccion" aria-labelledby="titulo-calibracion">
          <h2 id="titulo-calibracion">Tu seguridad y tus aciertos</h2>
          <table className="tabla-progreso">
            <thead>
              <tr>
                <th scope="col">Respondiste</th>
                <th scope="col">Veces</th>
                <th scope="col">Aciertos</th>
              </tr>
            </thead>
            <tbody>
              {SEGURIDADES.map((una) => {
                const { total, bien } = por[una]
                return (
                  <tr key={una}>
                    <th scope="row">{NOMBRE_DE_SEGURIDAD[una]}</th>
                    <td data-columna="Veces">{total}</td>
                    <td data-columna="Aciertos">
                      {total > 0 ? `${bien}, el ${Math.round((bien / total) * 100)} %` : '–'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
          <p>{EXPLICAR[veredicto]}</p>
        </section>
      )}
    </>
  )
}

/** `/aprender/preguntas`, o `?de=laberintos` para las de una sola subprueba. */
export function Preguntas() {
  const { cargado } = useEstudio()
  const [tanda, setTanda] = useState<readonly string[] | null>(null)
  if (!cargado) return <p role="status">Cargando…</p>
  return (
    <Pagina titulo="Preguntas" antetitulo={<Link to="/aprender">Aprender</Link>}>
      <AvisoDeEstudio />
      {tanda ? (
        <Tanda ids={tanda} alTerminar={() => setTanda(null)} />
      ) : (
        <Portada alEmpezar={setTanda} />
      )}
    </Pagina>
  )
}
