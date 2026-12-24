import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { barajar } from '../../azar'
import { CITAS, type IdCita } from '../../contenido/citas'
import { nombrarDeQue } from '../../contenido/deQue'
import {
  NOMBRE_DE_TEMA,
  rutaDeTarjeta,
  TARJETAS,
  tarjetaDe,
  TEMAS,
  type TarjetaSituada,
  type Tema,
} from '../../contenido/tarjetas'
import { estudio, useEstudio } from '../../estudio'
import { claveDeLeccion, claveDePantalla } from '../../estudio/progreso'
import {
  contarTarjetas,
  NUEVAS_POR_DIA,
  proximoDia,
  repasar,
  sesionDeHoy,
  sumarDias,
  type Recuerdo,
  type Repaso,
} from '../../estudio/tarjetas'
import { Marca } from '../../ui/Marca'
import { Pagina } from '../../ui/Pagina'
import { contar, enumerar, escribirDia, hoy } from '../../ui/textos'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { CitaPlegada, DeDonde } from '../estudio/Citas'
import { ElegirDeQue, useDeQue } from './ElegirDeQue'
import './aprender.css'
import './repaso.css'

/** «hoy», «mañana», «en 4 días». */
function decirCuando(dia: string, desde: string): string {
  const dias = Math.round((Date.parse(dia) - Date.parse(desde)) / 86_400_000)
  if (dias <= 0) return 'hoy mismo'
  return dias === 1 ? 'mañana' : `en ${dias} días`
}

/** El texto del manual con lo que no puede faltar en negrita. */
function ConClaves({ cita, claves }: { cita: IdCita; claves: readonly string[] }) {
  const { texto } = CITAS[cita]
  const partes: { texto: string; clave: boolean }[] = []
  let desde = 0
  for (const clave of claves) {
    const lugar = texto.indexOf(clave, desde)
    partes.push({ texto: texto.slice(desde, lugar), clave: false }, { texto: clave, clave: true })
    desde = lugar + clave.length
  }
  partes.push({ texto: texto.slice(desde), clave: false })
  return (
    <blockquote>
      «
      {partes.map((parte, i) =>
        parte.clave ? <strong key={i}>{parte.texto}</strong> : <span key={i}>{parte.texto}</span>,
      )}
      »
    </blockquote>
  )
}

function Respuesta({ tarjeta }: { tarjeta: TarjetaSituada }) {
  return (
    <>
      {'claves' in tarjeta ? (
        <>
          <ConClaves cita={tarjeta.cita} claves={tarjeta.claves} />
          <p className="menor secundario">
            Compara con lo que dijiste. Lo que va en negrita no puede faltar.
          </p>
          <DeDonde fuente={CITAS[tarjeta.cita].fuente} />
        </>
      ) : (
        <>
          <p className="reves">{tarjeta.reves}</p>
          {'cita' in tarjeta ? (
            <div>
              <CitaPlegada cita={tarjeta.cita} />
              {tarjeta.tambien && <CitaPlegada cita={tarjeta.tambien} />}
            </div>
          ) : (
            <DeDonde fuente={tarjeta.fuente} />
          )}
        </>
      )}
      {tarjeta.nota && (
        <p className="menor nota-de-tarjeta">
          <span className="etiqueta">Nota didáctica</span> {tarjeta.nota}
        </p>
      )}
    </>
  )
}

const RECUERDOS: readonly { recuerdo: Recuerdo; texto: string }[] = [
  { recuerdo: 'no', texto: 'No la sabía' },
  { recuerdo: 'dudando', texto: 'Con dudas' },
  { recuerdo: 'si', texto: 'La sabía' },
]

function UnaTarjeta({
  tarjeta,
  repaso,
  alResponder,
}: {
  tarjeta: TarjetaSituada
  repaso: Repaso | undefined
  alResponder: (recuerdo: Recuerdo) => void
}) {
  const [vista, setVista] = useState(false)
  const pregunta = useRef<HTMLHeadingElement>(null)
  const respuesta = useRef<HTMLDivElement>(null)
  const dia = hoy()

  // El foco acompaña: a la pregunta al llegar, a la respuesta al verla.
  useEffect(() => pregunta.current?.focus({ preventScroll: true }), [])
  useEffect(() => {
    if (vista) respuesta.current?.focus({ preventScroll: true })
  }, [vista])

  return (
    <section
      className="tarjeta-de-repaso"
      aria-labelledby="pregunta-de-tarjeta"
      onKeyDown={({ key }) => {
        const elegido = vista ? RECUERDOS[Number(key) - 1] : undefined
        if (elegido) alResponder(elegido.recuerdo)
      }}
    >
      <p className="menor secundario">
        {nombrarDeQue(tarjeta.de)} · {NOMBRE_DE_TEMA[tarjeta.tema]}
      </p>
      <h2 id="pregunta-de-tarjeta" ref={pregunta} tabIndex={-1}>
        {tarjeta.frente}
      </h2>
      {vista ? (
        <>
          <div ref={respuesta} tabIndex={-1} className="respuesta-de-tarjeta">
            <Respuesta tarjeta={tarjeta} />
          </div>
          <div className="recuerdos" role="group" aria-label="¿La sabías?">
            {RECUERDOS.map(({ recuerdo, texto }, i) => (
              <button
                key={recuerdo}
                type="button"
                className="boton"
                aria-keyshortcuts={`${i + 1}`}
                onClick={() => alResponder(recuerdo)}
              >
                <span>{texto}</span>
                <span className="nota">{decirCuando(repasar(repaso, recuerdo, dia).toca, dia)}</span>
              </button>
            ))}
          </div>
          <p className="menor">
            <Link to={rutaDeTarjeta(tarjeta)}>
              Repasarlo en su {tarjeta.de === 'general' ? 'lección' : 'ficha'}
            </Link>
          </p>
        </>
      ) : (
        <button type="button" className="boton boton-principal" onClick={() => setVista(true)}>
          Ver la respuesta
        </button>
      )}
    </section>
  )
}

/** Las tarjetas de hoy, una detrás de otra. La que no se sabía vuelve al final. */
function Sesion({ ids, alTerminar }: { ids: readonly string[]; alTerminar: () => void }) {
  const { tarjetas: repasos } = useEstudio()
  const [cola, setCola] = useState(ids)
  /** Sube con cada respuesta: la tarjeta que vuelve enseguida también empieza tapada. */
  const [turno, setTurno] = useState(0)
  const [falladas, setFalladas] = useState<readonly string[]>([])
  const fin = useRef<HTMLHeadingElement>(null)
  const [actual] = cola
  const acabo = actual === undefined
  useEffect(() => {
    if (acabo) fin.current?.focus({ preventScroll: true })
  }, [acabo])

  if (actual === undefined) {
    const aLaPrimera = ids.length - falladas.length
    return (
      <section className="seccion" aria-labelledby="titulo-fin">
        <h2 id="titulo-fin" ref={fin} tabIndex={-1}>
          Terminaste por ahora
        </h2>
        <p>
          Repasaste {contar(ids.length, 'tarjeta', 'tarjetas')}. Recordaste {aLaPrimera} a la
          primera.
        </p>
        {falladas.length > 0 && (
          <>
            <h3>Las que se te resistieron</h3>
            <ul className="por-repetir">
              {falladas.map((id) => {
                const tarjeta = tarjetaDe(id)!
                return (
                  <li key={id}>
                    <p>
                      {tarjeta.frente} <span className="nota">{nombrarDeQue(tarjeta.de)}</span>
                    </p>
                    <Link className="boton boton-chico" to={rutaDeTarjeta(tarjeta)}>
                      Repasar
                    </Link>
                  </li>
                )
              })}
            </ul>
          </>
        )}
        <p className="botones enlaces">
          <button type="button" className="boton boton-principal" onClick={alTerminar}>
            Volver a las tarjetas
          </button>
        </p>
      </section>
    )
  }

  function responder(recuerdo: Recuerdo) {
    const [id, ...quedan] = cola as [string, ...string[]]
    estudio.repasarTarjeta(id, recuerdo)
    setCola(recuerdo === 'no' ? [...quedan, id] : quedan)
    if (recuerdo === 'no' && !falladas.includes(id)) setFalladas([...falladas, id])
    setTurno(turno + 1)
  }

  return (
    <>
      <div className="avance-de-sesion">
        <p className="menor numero">
          {contar(cola.length, 'tarjeta por delante', 'tarjetas por delante')}
        </p>
        <progress
          value={ids.length - cola.length}
          max={ids.length}
          aria-label="Tarjetas resueltas"
        />
        <button type="button" className="boton boton-discreto" onClick={alTerminar}>
          Dejarlo aquí
        </button>
      </div>
      <UnaTarjeta
        key={turno}
        tarjeta={tarjetaDe(actual)!}
        repaso={repasos[actual]}
        alResponder={responder}
      />
    </>
  )
}

function Portada({ alEmpezar }: { alEmpezar: (ids: readonly string[]) => void }) {
  const estado = useEstudio()
  const dia = hoy()
  const [tema, setTema] = useState<Tema | null>(null)
  const [de, setDe] = useDeQue()

  const leida = (tarjeta: TarjetaSituada) =>
    estado.vistas[
      tarjeta.de === 'general'
        ? claveDeLeccion(tarjeta.pantalla)
        : claveDePantalla(tarjeta.de, tarjeta.pantalla)
    ] !== undefined
  const elegidas = TARJETAS.filter(
    (tarjeta) => (!tema || tarjeta.tema === tema) && (!de || tarjeta.de === de),
  )
  // Las nuevas llegan primero de lo que ya leíste: se repasa lo aprendido, no lo desconocido.
  const ids = [...elegidas.filter(leida), ...elegidas.filter((una) => !leida(una))].map(
    ({ id }) => id,
  )
  const { vuelven, nuevas } = sesionDeHoy(ids, estado.tarjetas, dia)
  const cuantas = vuelven.length + nuevas.length
  const quedanNuevas = ids.some((id) => !estado.tarjetas[id])
  const proximo = proximoDia(ids, estado.tarjetas)
  const empezar = (deMas = 0) => {
    const sesion = sesionDeHoy(ids, estado.tarjetas, dia, deMas)
    alEmpezar([...barajar(sesion.vuelven), ...sesion.nuevas])
  }

  return (
    <>
      <p>
        Responde en voz alta antes de ver la respuesta. Las que sabes vuelven cada vez más tarde; las
        que no, hoy mismo.
      </p>
      <details className="nota-plegada">
        <summary>Nota didáctica: por qué así</summary>
        <p>
          Recordar con esfuerzo fija más que volver a leer, y rinde más cuando ya empezabas a
          olvidar. Por eso las esperas crecen: 1, 2, 4, 8 y 16 días. Se parece a regar una planta: si
          la riegas cada hora no echa raíz. En qué falla la comparación: aquí quien decide si hace
          falta agua eres tú, así que sé sincero al responder.
        </p>
      </details>
      <div className="elegir-tarjetas">
        <fieldset className="elegir-area">
          <legend className="solo-lector">Tema</legend>
          {([null, ...TEMAS] as const).map((uno) => (
            <label key={uno ?? 'todos'}>
              <input
                type="radio"
                name="tema"
                className="solo-lector"
                checked={uno === tema}
                onChange={() => setTema(uno)}
              />
              {uno ? NOMBRE_DE_TEMA[uno] : 'Todos los temas'}
            </label>
          ))}
        </fieldset>
        <ElegirDeQue de={de} alElegir={setDe} />
      </div>
      <div className="ruta-sugerida">
        {ids.length === 0 ? (
          <p>No hay tarjetas de este tema para esa subprueba: se aplica igual a todas las edades.</p>
        ) : cuantas > 0 ? (
          <div>
            <p className="menor secundario">Para hoy</p>
            <p className="ruta-paso">
              {enumerar([
                ...(vuelven.length > 0
                  ? [contar(vuelven.length, 'tarjeta que vuelve', 'tarjetas que vuelven')]
                  : []),
                ...(nuevas.length > 0 ? [contar(nuevas.length, 'nueva', 'nuevas')] : []),
              ])}
            </p>
          </div>
        ) : (
          <div>
            <p className="ruta-paso">Por hoy no queda ninguna</p>
            {proximo && proximo > dia && (
              <p className="menor secundario">
                La próxima vuelve el {escribirDia(proximo)}.
              </p>
            )}
          </div>
        )}
        {cuantas > 0 ? (
          <button type="button" className="boton boton-principal" onClick={() => empezar()}>
            Empezar
          </button>
        ) : (
          quedanNuevas && (
            <button type="button" className="boton" onClick={() => empezar(NUEVAS_POR_DIA)}>
              Ver diez nuevas más
            </button>
          )
        )}
      </div>
      <section className="seccion" aria-labelledby="titulo-avance">
        <h2 id="titulo-avance">Cómo vas</h2>
        <table className="tabla-progreso">
          <thead>
            <tr>
              <th scope="col">Tema</th>
              <th scope="col">Vistas</th>
              <th scope="col">Aprendidas</th>
              <th scope="col">Vuelven hoy</th>
            </tr>
          </thead>
          <tbody>
            {TEMAS.map((uno) => {
              const suyas = TARJETAS.filter(
                (tarjeta) => tarjeta.tema === uno && (!de || tarjeta.de === de),
              ).map(({ id }) => id)
              const { total, vistas, aprendidas, vuelven: tocan } = contarTarjetas(
                suyas,
                estado.tarjetas,
                dia,
              )
              return (
                <tr key={uno}>
                  <th scope="row">{NOMBRE_DE_TEMA[uno]}</th>
                  <td data-columna="Vistas">
                    {vistas} de {total}
                  </td>
                  <td data-columna="Aprendidas">
                    <Marca signos={total > 0 && aprendidas === total ? ['diagonal'] : []}>
                      {aprendidas} de {total}
                    </Marca>
                  </td>
                  <td data-columna="Vuelven hoy">{tocan}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
        <p className="nota">
          Se da por aprendida la que recordaste tres veces, cada una más separada que la anterior:
          vuelve a los {decirCuando(sumarDias(dia, 4), dia).replace('en ', '')} o más.
        </p>
      </section>
    </>
  )
}

/** `/aprender/tarjetas`, o `?de=laberintos` para las de una sola subprueba. */
export function Tarjetas() {
  const { cargado } = useEstudio()
  const [sesion, setSesion] = useState<readonly string[] | null>(null)
  if (!cargado) return <p role="status">Cargando…</p>
  return (
    <Pagina titulo="Tarjetas de repaso" antetitulo={<Link to="/aprender">Aprender</Link>}>
      <AvisoDeEstudio />
      {sesion ? (
        <Sesion ids={sesion} alTerminar={() => setSesion(null)} />
      ) : (
        <Portada alEmpezar={setSesion} />
      )}
    </Pagina>
  )
}
