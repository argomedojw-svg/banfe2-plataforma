import { useState } from 'react'
import type { Edicion } from '../../almacen/usar'
import {
  detener,
  empezar,
  enMarcha,
  poner,
  ponerACero,
  relojDe,
  transcurrido,
} from '../../aplicar/aplicacion'
import {
  anotarTiempo,
  CRONOMETROS,
  enSegundos,
  tiempoAnotado,
  type Cronometro,
} from '../../aplicar/cronometros'
import { CON_FICHA, subpruebaDe } from '../../contenido/fichas'
import { escribirReloj } from '../../ui/textos'
import { CitaPlegada } from '../estudio/Citas'
import { useAhora, useSinApagar } from './ahora'

/** De qué es el cronómetro que corre, si no es de esta subprueba. */
function nombrar(id: string): string {
  const suya = CON_FICHA.find((una) => CRONOMETROS[una].some((uno) => uno.id === id))
  return suya ? subpruebaDe(suya).nombre : 'otra subprueba'
}

/** El primero que falta por usar; si ya se usaron todos, el último. */
function primeroPendiente(cronometros: readonly Cronometro[], { evaluacion }: Edicion): string {
  const { aplicacion } = evaluacion
  const corre = enMarcha(aplicacion)
  const suyo = cronometros.find(({ id }) => id === corre)
  const pendiente = cronometros.find(
    (uno) => !(uno.id in aplicacion.relojes) && tiempoAnotado(evaluacion, uno) === null,
  )
  return (suyo ?? pendiente ?? cronometros.at(-1)!).id
}

export function Cronometros({
  cronometros,
  edicion,
}: {
  /** Al menos uno. */
  cronometros: readonly Cronometro[]
  edicion: Edicion
}) {
  const { evaluacion, cambiar } = edicion
  const { aplicacion, edad } = evaluacion
  const [elegido, setElegido] = useState(() => primeroPendiente(cronometros, edicion))
  const actual = cronometros.find(({ id }) => id === elegido) ?? cronometros[0]!
  const { id, rotulo, cita, destino } = actual

  const cualCorre = enMarcha(aplicacion)
  const corre = cualCorre === id
  const ahora = useAhora(corre)
  useSinApagar(corre)

  const reloj = relojDe(aplicacion, id)
  const marcado = transcurrido(reloj, ahora)
  const segundos = corre ? Math.floor(marcado / 1000) : enSegundos(marcado)
  const limite = actual.limite(edad)
  const cumplido = marcado >= limite * 1000
  const anotado = tiempoAnotado(evaluacion, actual)
  const sinUsar = !corre && marcado === 0

  function alternar(): void {
    const momento = Date.now()
    if (!corre) return cambiar({ aplicacion: poner(empezar(aplicacion, momento), id, momento) })
    const quieta = detener(aplicacion, id, momento)
    const total = enSegundos(relojDe(quieta, id).acumulado)
    // Pasa solo a su casilla si está libre o si tenía lo que marcaba antes de continuar.
    const libre = anotado === null || anotado === enSegundos(reloj.acumulado)
    const registro = libre && total > 0 ? anotarTiempo(evaluacion, actual, total) : null
    const { naturales, detalle, corregidas } = registro ?? evaluacion
    cambiar({ aplicacion: quieta, naturales, detalle, corregidas })
  }

  const alAnotar = () => {
    const { naturales, detalle, corregidas } = anotarTiempo(evaluacion, actual, segundos)
    cambiar({ naturales, detalle, corregidas })
  }

  return (
    <section
      className="medidor"
      data-corre={corre || undefined}
      data-cumplido={cumplido || undefined}
      aria-label="Cronómetro"
    >
      {cronometros.length > 1 && (
        <div className="elegir-cronometro" role="group" aria-label="Qué se cronometra">
          {cronometros.map((uno) => {
            const suyo = tiempoAnotado(evaluacion, uno)
            return (
              <button
                key={uno.id}
                type="button"
                aria-pressed={uno.id === id}
                disabled={cualCorre !== null && uno.id !== cualCorre}
                onClick={() => setElegido(uno.id)}
              >
                {uno.rotulo}
                {typeof suyo === 'number' && <small> {escribirReloj(suyo)}</small>}
              </button>
            )
          })}
        </div>
      )}
      <p className="marcador-de-tiempo" role="timer" aria-label={rotulo ?? 'Tiempo'}>
        {escribirReloj(segundos)}
      </p>
      <div className="botones">
        <button
          type="button"
          className="boton boton-principal"
          disabled={cualCorre !== null && !corre}
          onClick={alternar}
        >
          {corre ? 'Detener' : sinUsar ? 'Empezar' : 'Seguir contando'}
        </button>
        {!corre && !sinUsar && (
          <button
            type="button"
            className="boton"
            onClick={() => cambiar({ aplicacion: ponerACero(aplicacion, id) })}
          >
            Poner a cero
          </button>
        )}
      </div>
      <div className="barra-de-limite" aria-hidden="true">
        <span style={{ width: `${Math.min(100, (marcado / (limite * 1000)) * 100)}%` }} />
      </div>
      {cumplido ? (
        <p className="limite-cumplido" role="alert">
          <strong>Se cumplió el tiempo límite.</strong>{' '}
          {destino?.tipo === 'laberinto'
            ? 'Suspende este laberinto y márcalo en la hoja: no cuentan ni su tiempo ni sus errores.'
            : 'Suspende la prueba.'}
        </p>
      ) : (
        <p>
          Límite: {escribirReloj(limite)}.{' '}
          {!sinUsar && <>Quedan {escribirReloj(limite - Math.floor(marcado / 1000))}.</>}
        </p>
      )}
      {cualCorre !== null && !cronometros.some((uno) => uno.id === cualCorre) && (
        <p>
          Sigue en marcha el de {nombrar(cualCorre)}.{' '}
          <button
            type="button"
            className="boton boton-chico"
            onClick={() => cambiar({ aplicacion: detener(aplicacion, cualCorre, Date.now()) })}
          >
            Detenerlo
          </button>
        </p>
      )}
      {!corre && !sinUsar && (
        <p role="status">
          {destino === null ? (
            'Este tiempo no se puntúa: solo dice cuándo terminar.'
          ) : anotado === segundos ? (
            <>
              Anotado en {destino.tipo === 'laberinto' ? 'la hoja' : 'su casilla'}: {segundos} s.
            </>
          ) : (
            <button type="button" className="boton boton-chico" onClick={alAnotar}>
              {anotado === null
                ? `Anotar ${segundos} s`
                : `Cambiar ${anotado === 'no-aplicada' ? '«no aplicada»' : `${anotado} s`} por ${segundos} s`}
            </button>
          )}
        </p>
      )}
      <CitaPlegada cita={cita} />
    </section>
  )
}
