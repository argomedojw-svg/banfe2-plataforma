import { lazy, Suspense, useMemo, useRef, useState, type KeyboardEvent } from 'react'
import { Link, useParams } from 'react-router'
import { EJEMPLO } from '../../almacen'
import { useEvaluacion, type Edicion } from '../../almacen/usar'
import { SUBPRUEBAS, type Subprueba, type Tarea } from '../../contenido/subpruebas'
import type { IdSubprueba } from '../../contenido/tipos'
import { HOJAS_EN_BLANCO, type Hojas } from '../../detalle/hojas'
import {
  anotarHoja,
  escribirNaturales,
  faltasDe,
  quitarHoja,
  saleDeLaHoja,
  segunLaHoja,
  SIN_DETALLE,
  type Registro as Registrado,
} from '../../detalle/registro'
import {
  tablaA,
  type Aviso,
  type DecisionPendiente,
  type DecisionTomada,
  type Eleccion,
  type Natural,
  type Naturales,
  type Resultado,
  type Sumando,
  type Variable,
} from '../../motor'
import { Avisos } from '../../ui/Avisos'
import { Carga } from '../../ui/Carga'
import { Cierre } from '../../ui/Cierre'
import { Confirmacion } from '../../ui/Confirmacion'
import { Ficha } from '../../ui/Ficha'
import { Guardado } from '../../ui/Guardado'
import { Marca, type Signo } from '../../ui/Marca'
import { Pagina } from '../../ui/Pagina'
import { resumir } from '../../ui/resumen'
import { conMinuscula, enumerar } from '../../ui/textos'
import { Fila, type DatosDeFila } from './Fila'
import { Panel } from './Panel'
import './registro.css'

/** Las hojas traen las láminas y las claves: se descargan al abrir la primera. */
const HojaDetallada = lazy(async () => ({ default: (await import('./hojas')).HojaDetallada }))

/** Deja solo las tareas y puntuaciones que se piden. */
function filtrar(pedidas: ReadonlySet<Variable>): Subprueba[] {
  return SUBPRUEBAS.map((subprueba) => ({
    ...subprueba,
    tareas: subprueba.tareas
      .map((tarea) => ({
        ...tarea,
        puntuaciones: tarea.puntuaciones.filter(({ variable }) => pedidas.has(variable)),
      }))
      .filter(({ puntuaciones }) => puntuaciones.length > 0),
  })).filter(({ tareas }) => tareas.length > 0)
}

function nombrarAusentes(visibles: readonly Subprueba[]): string[] {
  return SUBPRUEBAS.flatMap(({ numero, nombre, tareas }) => {
    const visible = visibles.find((candidata) => candidata.numero === numero)
    if (!visible) return [nombre]
    const ausentes = tareas.filter(
      ({ nombre: suyo }) => !visible.tareas.some((tarea) => tarea.nombre === suyo),
    )
    return ausentes.map((tarea) => `${nombre}, ${tarea.nombre}`)
  })
}

const variablesDe = ({ tareas }: Subprueba): Variable[] =>
  tareas.flatMap(({ puntuaciones }) => puntuaciones.map(({ variable }) => variable))

/** Reparte los hallazgos del motor entre las casillas a las que se refieren. */
function repartir(resultado: Resultado, orden: readonly Variable[], registrado: Registrado) {
  const sumandos = new Map<Variable, Sumando>()
  const decisiones: (DecisionPendiente | DecisionTomada)[] = []
  if (resultado.tipo === 'con-baremo') {
    const { OM, PFA, DL } = resultado.areas
    for (const sumando of [OM, PFA, DL].flatMap((area) => area.sumandos)) {
      sumandos.set(sumando.variable, sumando)
    }
    decisiones.push(...resultado.pendientes, ...resultado.tomadas)
  }
  // Un aviso sobre varias puntuaciones se escribe una vez, junto a la última de ellas.
  const ultima = (aviso: Aviso) =>
    orden.findLast((variable) => aviso.puntuaciones.includes(variable))
  return (variable: Variable, rotulo: string): DatosDeFila => ({
    variable,
    rotulo,
    natural: registrado.naturales[variable],
    sumando: sumandos.get(variable) ?? null,
    segunLaHoja: segunLaHoja(registrado, variable),
    origen: registrado.corregidas.includes(variable)
      ? 'corregida'
      : saleDeLaHoja(registrado, variable)
        ? 'calculada'
        : null,
    avisos: resultado.avisos.filter(
      (aviso) => aviso.clase !== 'no-corresponde' && ultima(aviso) === variable,
    ),
    decisiones: decisiones.filter(({ puntuaciones }) => puntuaciones.includes(variable)),
  })
}

function BotonNoSeAplico({
  tarea,
  naturales,
  alCambiar,
}: {
  tarea: Tarea
  naturales: Naturales
  alCambiar: (cambios: Partial<Record<Variable, Natural | null>>) => void
}) {
  const previas = useRef<Partial<Record<Variable, Natural | null>>>({})
  const variables = tarea.puntuaciones.map(({ variable }) => variable)
  const marcada = variables.every((variable) => naturales[variable] === 'no-aplicada')

  function alternar(): void {
    if (marcada) {
      // Devuelve lo que había: marcarla por error no cuesta volver a escribir.
      alCambiar(Object.fromEntries(variables.map((v) => [v, previas.current[v] ?? null])))
    } else {
      previas.current = Object.fromEntries(variables.map((v) => [v, naturales[v] ?? null]))
      alCambiar(Object.fromEntries(variables.map((v) => [v, 'no-aplicada' as const])))
    }
  }

  return (
    <button
      type="button"
      className="boton boton-chico no-se-aplico"
      aria-pressed={marcada}
      onClick={alternar}
    >
      No se aplicó
    </button>
  )
}

/** Escribir las puntuaciones naturales, o registrar las respuestas para que las calcule la hoja. */
function Modos({
  nombre,
  detallado,
  alCambiar,
}: {
  nombre: string
  detallado: boolean
  alCambiar: (detallado: boolean) => void
}) {
  return (
    <div className="modos" role="group" aria-label={`Modo de registro, ${conMinuscula(nombre)}`}>
      <button type="button" aria-pressed={!detallado} onClick={() => alCambiar(false)}>
        Rápido
      </button>
      <button type="button" aria-pressed={detallado} onClick={() => alCambiar(true)}>
        Detallado
      </button>
    </div>
  )
}

function signosDe(
  { subprueba, actual }: { subprueba: Subprueba; actual: boolean },
  resultado: Resultado,
  naturales: Naturales,
): { signos: Signo[]; texto: string } {
  const variables = variablesDe(subprueba)
  const tocan = (puntuaciones: readonly string[]) =>
    variables.some((variable) => puntuaciones.includes(variable))
  const avisos = resultado.avisos.filter(({ puntuaciones }) => tocan(puntuaciones))
  const imposible = avisos.some(({ clase }) => clase === 'imposible')
  const porDecidir =
    resultado.tipo === 'con-baremo' &&
    resultado.pendientes.some(({ puntuaciones }) => tocan(puntuaciones))
  const completa = variables.every((variable) => variable in naturales)
  const signos: Signo[] = [
    ...(actual ? (['circulo'] as const) : []),
    ...(imposible ? (['equis'] as const) : completa ? (['diagonal'] as const) : []),
    ...(porDecidir || (avisos.length > 0 && !imposible) ? (['subrayado'] as const) : []),
  ]
  const texto = imposible
    ? 'hay un valor que no puede ser'
    : [completa ? 'registrada' : 'sin terminar', porDecidir ? 'falta una decisión' : '']
        .filter(Boolean)
        .join(', ')
  return { signos, texto }
}

function Hoja(edicion: Edicion) {
  const { evaluacion, esEjemplo, cambiar } = edicion
  const { naturales, elecciones, cierre, detalle } = evaluacion
  const cerrada = cierre !== null
  const resumen = useMemo(() => resumir(evaluacion), [evaluacion])
  const { resultado, pedidas, registradas } = resumen
  const [enFoco, setEnFoco] = useState<Variable | null>(null)
  const hoja = useRef<HTMLDivElement>(null)
  /** Cómo se ve cada subprueba. Si no se ha tocado, manda si ya tiene hoja. */
  const [vistas, setVistas] = useState<Partial<Record<IdSubprueba, boolean>>>({})
  const [porBorrar, setPorBorrar] = useState<Subprueba | null>(null)
  /** Cambia al borrar hojas, para que empiecen de cero también por dentro. */
  const [borradas, setBorradas] = useState(0)

  const visibles = useMemo(() => filtrar(new Set(pedidas)), [pedidas])
  const orden = useMemo(() => visibles.flatMap(variablesDe), [visibles])
  const datosDe = useMemo(
    () => repartir(resultado, orden, evaluacion),
    [resultado, orden, evaluacion],
  )
  const ausentes = nombrarAusentes(visibles)
  const sobrantes = resultado.avisos.filter(({ clase }) => clase === 'no-corresponde')

  const anotar = (cambios: Partial<Record<Variable, Natural | null>>) =>
    cambiar(escribirNaturales(evaluacion, cambios))

  const ver = (id: IdSubprueba, detallada: boolean) =>
    setVistas((antes) => (antes[id] === detallada ? antes : { ...antes, [id]: detallada }))

  /** Al vaciarla deja de haber hoja: que no se cierre mientras se escribe en ella. */
  function anotarEnHoja(id: IdSubprueba, nueva: Hojas[IdSubprueba]): void {
    ver(id, true)
    cambiar(anotarHoja(evaluacion, id, nueva))
  }

  function borrarHoja(): void {
    if (!porBorrar) return
    const { id, numero } = porBorrar
    ver(id, true)
    cambiar(quitarHoja(evaluacion, id))
    setBorradas(borradas + 1)
    setPorBorrar(null)
    // El botón desaparece con la hoja: el foco vuelve a la cabecera de su subprueba.
    requestAnimationFrame(() =>
      hoja.current
        ?.querySelector<HTMLElement>(`#subprueba-${numero} + * [aria-pressed='true']`)
        ?.focus(),
    )
  }

  function restablecer(): void {
    cambiar({ naturales: EJEMPLO.naturales, elecciones: {}, ...SIN_DETALLE })
    setBorradas(borradas + 1)
  }

  function elegir(id: string, eleccion: Eleccion | null): void {
    const { [id]: _, ...resto } = elecciones
    cambiar({ elecciones: eleccion === null ? resto : { ...resto, [id]: eleccion } })
  }

  const casillas = () => [
    ...(hoja.current?.querySelectorAll<HTMLInputElement>('input[data-variable]') ?? []),
  ]

  /** Entrar y las flechas pasan de casilla, como al llenar la hoja a mano. */
  function moverse(evento: KeyboardEvent): void {
    const salto = { Enter: 1, ArrowDown: 1, ArrowUp: -1 }[evento.key]
    if (!salto || !(evento.target instanceof HTMLInputElement)) return
    const todas = casillas()
    const destino = todas[todas.indexOf(evento.target) + salto]
    if (!todas.includes(evento.target) || !destino) return
    evento.preventDefault()
    destino.focus()
  }

  function irA(subprueba: Subprueba): void {
    const [primera] = variablesDe(subprueba)
    const casilla = casillas().find(({ dataset }) => dataset.variable === primera)
    casilla?.focus({ preventScroll: true })
    casilla?.closest('section')?.scrollIntoView({ block: 'start' })
  }

  const actual = enFoco && visibles.find((subprueba) => variablesDe(subprueba).includes(enFoco))
  const conBaremo = resultado.tipo === 'con-baremo'

  return (
    <Pagina
      titulo={evaluacion.persona}
      antetitulo="Registro"
      ancho="hoja"
      acciones={
        <>
          {esEjemplo ? (
            <button type="button" className="boton" onClick={restablecer}>
              Restablecer el caso
            </button>
          ) : (
            !cerrada && (
              <Link className="boton" to="datos">
                Cambiar datos
              </Link>
            )
          )}
          <Link className="boton boton-principal" to={`/resultados/${evaluacion.id}`}>
            Ver resultados
          </Link>
        </>
      }
    >
      <Ficha evaluacion={evaluacion} resultado={resultado} />
      <Guardado {...edicion} />
      {esEjemplo && (
        <p className="menor">
          Es el caso de estudio del capítulo 4. Cambia cualquier puntuación para ver qué mueve; no se
          guarda nada.
        </p>
      )}
      {!conBaremo && (
        <div className="aviso aviso-fuerte sin-baremo">
          <p>
            <strong>Sin baremo.</strong> {resultado.motivo}. Puedes registrar las puntuaciones, pero
            no se codifican ni se normalizan, y no se usa el grupo más cercano.
          </p>
        </div>
      )}
      {sobrantes.length > 0 && (
        <div className="aviso">
          <Avisos avisos={sobrantes} />
          {!cerrada && (
            <div className="botones">
              <button
                type="button"
                className="boton boton-chico"
                onClick={() =>
                  anotar(
                    Object.fromEntries(
                      sobrantes.flatMap(({ puntuaciones }) => puntuaciones.map((p) => [p, null])),
                    ),
                  )
                }
              >
                Borrar esas puntuaciones
              </button>
            </div>
          )}
        </div>
      )}
      <Cierre edicion={edicion} resultado={resultado} />

      <div className="registro">
        <nav className="indice" aria-label="Subpruebas">
          <ol>
            {visibles.map((subprueba) => {
              const { signos, texto } = signosDe(
                { subprueba, actual: subprueba === actual },
                resultado,
                naturales,
              )
              return (
                <li key={subprueba.numero}>
                  <button type="button" onClick={() => irA(subprueba)}>
                    <span className="indice-numero">
                      <Marca signos={signos}>{subprueba.numero}</Marca>
                    </span>
                    <span className="indice-nombre">{subprueba.nombre}</span>
                    <span className="solo-lector">: {texto}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>

        <div
          className="hoja-de-registro"
          ref={hoja}
          data-con-baremo={conBaremo}
          onKeyDown={moverse}
        >
          <div className="fila encabezados" data-con-baremo={conBaremo} aria-hidden="true">
            <span>Subprueba</span>
            <span>Natural</span>
            {conBaremo && (
              <>
                <span>Código</span>
                <span>Celda de la tabla {tablaA(resultado.grupo.id)}</span>
              </>
            )}
          </div>
          {visibles.map((subprueba) => {
            const { id, nombre } = subprueba
            const titulo = `subprueba-${subprueba.numero}`
            const suHoja = detalle[id]
            const conModos = !cerrada || suHoja !== undefined
            const detallado = conModos && (vistas[id] ?? suHoja !== undefined)
            const suyas = variablesDe(subprueba)
            const faltas = faltasDe(evaluacion, suyas)
            const [unica] = subprueba.tareas
            const enUna = subprueba.tareas.length === 1 && unica?.nombre === null ? unica : null
            const boton = (tarea: Tarea) =>
              !cerrada && (
                <BotonNoSeAplico tarea={tarea} naturales={naturales} alCambiar={anotar} />
              )
            return (
              <section key={subprueba.numero} aria-labelledby={titulo}>
                <header>
                  <h2 id={titulo}>
                    <span className="numero-subprueba">{subprueba.numero}</span> {nombre}
                  </h2>
                  <div className="botones">
                    {conModos && (
                      <Modos
                        nombre={nombre}
                        detallado={detallado}
                        alCambiar={(nuevo) => ver(id, nuevo)}
                      />
                    )}
                    {enUna && boton(enUna)}
                  </div>
                </header>
                {detallado && (
                  <fieldset className="hoja-detallada" disabled={cerrada}>
                    <legend className="solo-lector">Hoja detallada de {nombre}</legend>
                    <Suspense fallback={<p className="menor">Cargando la hoja…</p>}>
                      <HojaDetallada
                        key={borradas}
                        id={id}
                        hoja={suHoja ?? HOJAS_EN_BLANCO[id]}
                        alAnotar={(nueva) => anotarEnHoja(id, nueva)}
                        cerrada={cerrada}
                        edad={evaluacion.edad}
                        pide={(variable) => suyas.includes(variable)}
                      />
                    </Suspense>
                    {faltas.length > 0 && (
                      <p className="por-completar">
                        <strong>Por completar.</strong> {faltas.join('. ')}.
                      </p>
                    )}
                    {suHoja && !cerrada && (
                      <button
                        type="button"
                        className="boton boton-discreto"
                        onClick={() => setPorBorrar(subprueba)}
                      >
                        Borrar esta hoja
                      </button>
                    )}
                  </fieldset>
                )}
                {subprueba.tareas.map((tarea) => (
                  <div key={tarea.nombre} className="tarea">
                    {tarea.nombre && (
                      <div className="nombre-tarea">
                        <h3>{tarea.nombre}</h3>
                        {boton(tarea)}
                      </div>
                    )}
                    {tarea.puntuaciones.map(({ variable, rotulo }) => (
                      <Fila
                        key={variable}
                        {...datosDe(variable, rotulo)}
                        cerrada={cerrada}
                        alEscribir={(v, natural) => anotar({ [v]: natural })}
                        alEnfocar={setEnFoco}
                        alElegir={elegir}
                      />
                    ))}
                  </div>
                ))}
              </section>
            )
          })}
          {conBaremo && ausentes.length > 0 && (
            <p className="nota ausentes">
              No se piden en este grupo: {enumerar(ausentes)}. Manda la lista de sumandos de los
              datos.
            </p>
          )}
        </div>

        <Panel
          resultado={resultado}
          variable={enFoco}
          registradas={registradas}
          pedidas={pedidas.length}
        />
      </div>
      <Confirmacion
        abierta={porBorrar !== null}
        titulo={`Borrar la hoja de ${porBorrar?.nombre ?? ''}`}
        accion="Borrar la hoja"
        alConfirmar={borrarHoja}
        alCancelar={() => setPorBorrar(null)}
      >
        <p>
          Se borran las respuestas registradas y las puntuaciones que salían de ellas. Las que
          escribiste a mano se quedan. No se puede deshacer.
        </p>
      </Confirmacion>
    </Pagina>
  )
}

export function Registro() {
  const { id = '' } = useParams()
  const edicion = useEvaluacion(id)
  if (typeof edicion === 'string' || 'fallo' in edicion) return <Carga carga={edicion} />
  return <Hoja key={id} {...edicion} />
}

