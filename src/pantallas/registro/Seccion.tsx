import { lazy, Suspense, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import type { EvaluacionGuardada } from '../../almacen/evaluacion'
import type { Subprueba, Tarea } from '../../contenido/subpruebas'
import { HOJAS_EN_BLANCO, type Hojas } from '../../detalle/hojas'
import { anotarHoja, escribirNaturales, faltasDe, quitarHoja } from '../../detalle/registro'
import type { IdSubprueba } from '../../contenido/tipos'
import type { Eleccion, Natural, Naturales, Variable } from '../../motor'
import { Confirmacion } from '../../ui/Confirmacion'
import { conMinuscula } from '../../ui/textos'
import { Fila } from './Fila'
import { variablesDe, type Reparto } from './repartir'

/** Las hojas traen las láminas y las claves: se descargan al abrir la primera. */
const HojaDetallada = lazy(async () => ({ default: (await import('./hojas')).HojaDetallada }))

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

/** Entrar y las flechas pasan de casilla, como al llenar la hoja a mano. */
export function moverseEntreCasillas(evento: KeyboardEvent<HTMLElement>): void {
  const salto = { Enter: 1, ArrowDown: 1, ArrowUp: -1 }[evento.key]
  if (!salto || !(evento.target instanceof HTMLInputElement)) return
  const todas = [
    ...evento.currentTarget.querySelectorAll<HTMLInputElement>('input[data-variable]'),
  ]
  const destino = todas[todas.indexOf(evento.target) + salto]
  if (!todas.includes(evento.target) || !destino) return
  evento.preventDefault()
  destino.focus()
}

/** Las casillas de una subprueba, con su hoja detallada si se quiere. */
export function SeccionDeRegistro({
  subprueba,
  titulo,
  evaluacion,
  datosDe,
  cambiar,
  detalladaDeEntrada = false,
  alEnfocar = () => undefined,
}: {
  /** Solo con lo que se pide en su grupo. */
  subprueba: Subprueba
  titulo: ReactNode
  evaluacion: EvaluacionGuardada
  datosDe: Reparto
  cambiar: (cambio: Partial<EvaluacionGuardada>) => void
  detalladaDeEntrada?: boolean
  alEnfocar?: (variable: Variable) => void
}) {
  const { id, nombre, numero, tareas } = subprueba
  const { naturales, elecciones, detalle, cierre, edad } = evaluacion
  const seccion = useRef<HTMLElement>(null)
  /** Cómo se ve. Si no se ha tocado, manda si ya tiene hoja. */
  const [vista, setVista] = useState<boolean | null>(null)
  const [porBorrar, setPorBorrar] = useState(false)
  /** Cambia al borrar la hoja, para que empiece de cero también por dentro. */
  const [borradas, setBorradas] = useState(0)

  const cerrada = cierre !== null
  const suHoja = detalle[id]
  const conModos = !cerrada || suHoja !== undefined
  const detallado = conModos && (vista ?? (suHoja !== undefined || (detalladaDeEntrada && !cerrada)))
  const suyas = variablesDe(subprueba)
  const faltas = faltasDe(evaluacion, suyas)
  const [unica] = tareas
  const enUna = tareas.length === 1 && unica?.nombre === null ? unica : null

  const anotar = (cambios: Partial<Record<Variable, Natural | null>>) =>
    cambiar(escribirNaturales(evaluacion, cambios))

  /** Al vaciarla deja de haber hoja: que no se cierre mientras se escribe en ella. */
  function anotarEnHoja(nueva: Hojas[IdSubprueba]): void {
    setVista(true)
    cambiar(anotarHoja(evaluacion, id, nueva))
  }

  function borrarHoja(): void {
    setVista(true)
    cambiar(quitarHoja(evaluacion, id))
    setBorradas(borradas + 1)
    setPorBorrar(false)
    // El botón desaparece con la hoja: el foco vuelve a la cabecera de su subprueba.
    requestAnimationFrame(() =>
      seccion.current?.querySelector<HTMLElement>(`header [aria-pressed='true']`)?.focus(),
    )
  }

  function elegir(decision: string, eleccion: Eleccion | null): void {
    const { [decision]: _, ...resto } = elecciones
    cambiar({ elecciones: eleccion === null ? resto : { ...resto, [decision]: eleccion } })
  }

  const boton = (tarea: Tarea) =>
    !cerrada && <BotonNoSeAplico tarea={tarea} naturales={naturales} alCambiar={anotar} />

  return (
    <section ref={seccion} aria-labelledby={`subprueba-${numero}`}>
      <header>
        <h2 id={`subprueba-${numero}`}>{titulo}</h2>
        <div className="botones">
          {conModos && <Modos nombre={nombre} detallado={detallado} alCambiar={setVista} />}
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
              alAnotar={anotarEnHoja}
              cerrada={cerrada}
              edad={edad}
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
              onClick={() => setPorBorrar(true)}
            >
              Borrar esta hoja
            </button>
          )}
        </fieldset>
      )}
      {tareas.map((tarea) => (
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
              alEnfocar={alEnfocar}
              alElegir={elegir}
            />
          ))}
        </div>
      ))}
      {suHoja && !cerrada && (
        <Confirmacion
          abierta={porBorrar}
          titulo={`Borrar la hoja de ${nombre}`}
          accion="Borrar la hoja"
          alConfirmar={borrarHoja}
          alCancelar={() => setPorBorrar(false)}
        >
          <p>
            Se borran las respuestas registradas y las puntuaciones que salían de ellas. Las que
            escribiste a mano se quedan. No se puede deshacer.
          </p>
        </Confirmacion>
      )}
    </section>
  )
}
