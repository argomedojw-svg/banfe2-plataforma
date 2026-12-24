import { useEffect, useEffectEvent, useMemo, useRef, useState, type ReactNode } from 'react'
import { puntuacionesDe } from '../../practica/codigos'
import type { Definicion } from '../../practica/definicion'
import { traerCaso } from '../../practica/personas'
import {
  compararReto,
  type Acto,
  type Alto,
  type HojaConTotales,
  type Medida,
  type RegistroEnVivo,
} from '../../practica/reto'
import type { DatosDelCaso } from '../../practica/tipos'
import { escribirReloj } from '../../ui/textos'
import { Literal } from '../estudio/Citas'
import type { Piezas } from '../subpruebas/piezas'
import { Escenario } from './Escenario'
import { FinDelReto, useReto } from './FinDelReto'
import { Cronometro, DE_MAS, TOLERANCIA, useCronometro, Velocidad } from './Instrumentos'
import { leerNumero, tecladoPara } from './numeros'
import { useRelojSimulado } from './reloj'

/** Lo que comparten las tres pantallas del reto: el caso, la hoja y cómo escribir en ella. */
interface Comun<C extends DatosDelCaso, M, H extends HojaConTotales> {
  definicion: Definicion<C, M, H>
  piezas: Piezas<C, M, H>
  caso: C
  indice: number
  hoja: H
  alAnotar: (hoja: H) => void
}

/** Al cambiar de momento, el foco pasa a la instrucción nueva: el botón que se pulsó ya no está. */
function Instruccion({ enfocar, children }: { enfocar: boolean; children: ReactNode }) {
  const caja = useRef<HTMLDivElement>(null)
  const primera = useRef(enfocar)
  useEffect(() => {
    if (primera.current) caja.current?.focus({ preventScroll: true })
  }, [])
  return (
    <div ref={caja} tabIndex={-1} className="instruccion">
      {children}
    </div>
  )
}

/** Una pregunta sin corrección: se contesta y se sigue. */
function Decidir<C extends DatosDelCaso, M, H extends HojaConTotales>({
  definicion: { reto },
  piezas: { Mesa, Hoja },
  caso,
  indice,
  hoja,
  alAnotar,
  alto: { donde, pregunta },
  alDecidir,
}: Comun<C, M, H> & { alto: Alto; alDecidir: (texto: string) => void }) {
  const mesa = reto.mesaEn(caso, indice, null)
  return (
    <Escenario
      donde={donde}
      segundo={null}
      decide={false}
      mesa={mesa && <Mesa caso={caso} mesa={mesa} />}
      hoja={<Hoja caso={caso} hoja={hoja} alAnotar={alAnotar} />}
      bajoMesa={
        <Instruccion enfocar={indice > 0}>
          <h2>{pregunta.pregunta}</h2>
          <ul className="respuestas-posibles">
            {pregunta.opciones.map(({ texto }, i) => (
              <li key={texto}>
                <button type="button" onClick={() => alDecidir(texto)}>
                  <span>{'abcde'[i]}</span>
                  <span>{texto}</span>
                </button>
              </li>
            ))}
          </ul>
        </Instruccion>
      }
    />
  )
}

/** Una parte de la aplicación con la persona en marcha: hay que mirar, anotar, medir y detener. */
function EnVivo<C extends DatosDelCaso, M, H extends HojaConTotales>({
  definicion: { reto },
  piezas: { Mesa, Hoja },
  caso,
  indice,
  hoja,
  alAnotar,
  acto,
  ultimo,
  velocidad,
  alCambiarVelocidad,
  alTerminar,
}: Comun<C, M, H> & {
  acto: Acto
  ultimo: boolean
  velocidad: number
  alCambiarVelocidad: (velocidad: number) => void
  alTerminar: (medida: Medida, hoja: H) => void
}) {
  const { donde, antes, empezar, termina } = acto
  const limite = acto.reloj?.limite ?? null
  const reloj = useRelojSimulado()
  const cronometro = useCronometro(reloj)
  const [empezo, setEmpezo] = useState(false)
  const [suspendido, setSuspendido] = useState<number | null>(null)

  const sigueSinFin = limite !== null && (termina === null || termina > limite)
  const agotado = sigueSinFin && reloj.segundo >= limite + DE_MAS
  const parado = agotado || suspendido !== null
  const acabo = !sigueSinFin && termina !== null && reloj.segundo >= termina
  const puedeSeguir = empezo && (parado || (acabo && !cronometro.midiendo))

  const pararTodo = useEffectEvent(() => reloj.parar())
  useEffect(() => {
    if (agotado) pararTodo()
  }, [agotado])

  function suspender() {
    setSuspendido(reloj.ahora())
    if (cronometro.midiendo) cronometro.detener()
    reloj.parar()
  }

  const segundo = empezo ? reloj.segundo : null
  // Lo que la aplicación escribe por quien practica, cuando transcribir no es lo que se ensaya.
  const escrita = reto.transcribir?.(hoja, caso, indice, segundo ?? 0) ?? hoja
  const mesa = reto.mesaEn(caso, indice, segundo)
  return (
    <Escenario
      donde={donde}
      segundo={null}
      decide={false}
      mesa={mesa && <Mesa caso={caso} mesa={mesa} />}
      hoja={<Hoja caso={caso} hoja={escrita} alAnotar={alAnotar} mesa={mesa} />}
      bajoMesa={
        <Instruccion enfocar={indice > 0}>
          {empezo ? (
            <>
              {limite !== null && (
                <button
                  type="button"
                  className="boton"
                  disabled={parado || (acabo && !cronometro.midiendo)}
                  onClick={suspender}
                >
                  Detener a la persona
                </button>
              )}
              <p role="status">
                {agotado
                  ? `Pasaron ${DE_MAS} segundos y nadie la detuvo. Termina aquí.`
                  : suspendido !== null
                    ? 'La detuviste.'
                    : acabo
                      ? 'Terminó.'
                      : ''}
              </p>
            </>
          ) : (
            <>
              <p>{antes}</p>
              <button
                type="button"
                className="boton boton-principal"
                onClick={() => {
                  setEmpezo(true)
                  reloj.empezar(velocidad)
                }}
              >
                {empezar}
              </button>
            </>
          )}
          <Velocidad
            valor={velocidad}
            alCambiar={(nueva) => {
              alCambiarVelocidad(nueva)
              reloj.cambiarVelocidad(nueva)
            }}
          />
        </Instruccion>
      }
      bajoHoja={
        <div className="instrumentos">
          {/* Aunque el tiempo no se puntúe, hay que saber cuándo se cumple. */}
          {acto.reloj && (
            <Cronometro
              cronometro={cronometro}
              parado={parado}
              alDetener={() => {
                cronometro.detener()
                if (acabo) reloj.parar()
              }}
            />
          )}
          <button
            type="button"
            className="boton boton-principal"
            disabled={!puedeSeguir}
            onClick={() => alTerminar({ cronometro: cronometro.medido, suspendido }, escrita)}
          >
            {ultimo ? 'Calificar' : 'Seguir'}
          </button>
        </div>
      }
    />
  )
}

/** Los totales, sin ayuda. Lo que se escribe se ve en la hoja. */
function Calificar<C extends DatosDelCaso, M, H extends HojaConTotales>({
  definicion: { reto },
  piezas: { Mesa, Hoja, seCierra },
  caso,
  indice,
  hoja,
  alAnotar,
  medidas,
  alTerminar,
}: Comun<C, M, H> & {
  medidas: readonly { donde: string; marca: number | null; casilla: string }[]
  alTerminar: (hoja: H) => void
}) {
  const [textos, setTextos] = useState<Readonly<Record<string, string>>>({})
  const casillas = [
    ...reto.totales(caso, hoja).map(({ clave, rotulo, conSigno }) => ({ clave, rotulo, conSigno })),
    ...medidas.map(({ casilla, donde }) => ({
      clave: casilla,
      rotulo: medidas.length > 1 ? `Tiempo en segundos: ${donde}` : 'Tiempo en segundos',
      conSigno: undefined,
    })),
  ]
  const totales = Object.fromEntries(
    casillas.map(({ clave }) => [clave, leerNumero(textos[clave] ?? '')]),
  )
  const conTotales: H = { ...hoja, totales: { ...hoja.totales, ...totales } }
  const mesa = reto.mesaEn(caso, indice, null)
  return (
    <Escenario
      donde="Calificación"
      segundo={null}
      decide={false}
      mesa={mesa && <Mesa caso={caso} mesa={mesa} />}
      hoja={
        <Hoja caso={caso} hoja={conTotales} alAnotar={(nueva) => alAnotar(nueva)} calificando />
      }
      bajoHoja={
        <form
          className="totales-del-reto"
          onSubmit={(evento) => {
            evento.preventDefault()
            alTerminar(conTotales)
          }}
        >
          <h2>Califica tu registro</h2>
          <p>
            {seCierra
              ? 'Con lo que anotaste arriba.'
              : 'Con lo que anotaste arriba, que todavía puedes corregir.'}
          </p>
          {medidas.length > 0 && (
            <ul className="anotado">
              {medidas.map(({ donde, marca }) => (
                <li key={donde}>
                  {medidas.length > 1 ? `${donde}: tu cronómetro ` : 'Tu cronómetro '}
                  {marca === null ? (
                    'no midió el tiempo'
                  ) : (
                    <>
                      marcó <strong>{escribirReloj(marca)}</strong>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
          <div className="casillas">
            {casillas.map(({ clave, rotulo, conSigno }) => (
              <label key={clave} className="campo">
                <span>{rotulo}</span>
                <input
                  className="entrada"
                  inputMode={tecladoPara(conSigno)}
                  autoComplete="off"
                  value={textos[clave] ?? ''}
                  onChange={(evento) => setTextos({ ...textos, [clave]: evento.target.value })}
                />
              </label>
            ))}
          </div>
          <button type="submit" className="boton boton-principal">
            Comparar con el registro correcto
          </button>
        </form>
      }
    />
  )
}

function Aplicacion<C extends DatosDelCaso, M, H extends HojaConTotales>({
  definicion,
  piezas,
  caso,
  alTerminar,
}: Pick<Comun<C, M, H>, 'definicion' | 'piezas' | 'caso'> & {
  alTerminar: (registro: RegistroEnVivo<H>, tolerancia: number) => void
}) {
  const { enBlanco, reto } = definicion
  const momentos = useMemo(() => reto.momentos(caso), [reto, caso])
  const abrir = (hoja: H, indice: number) => reto.abrir?.(hoja, caso, indice) ?? hoja
  const [indice, setIndice] = useState(0)
  const [hoja, setHoja] = useState<H>(() => abrir(enBlanco(caso), 0))
  const [decidido, setDecidido] = useState<RegistroEnVivo<H>['decidido']>({})
  const [medidas, setMedidas] = useState<RegistroEnVivo<H>['medidas']>({})
  const [velocidad, setVelocidad] = useState(1)
  // A más velocidad, el mismo pulso equivale a más segundos de la persona.
  const [masRapida, setMasRapida] = useState(1)

  function pasar(con: H) {
    setHoja(abrir(con, indice + 1))
    setIndice(indice + 1)
  }

  const comun = { definicion, piezas, caso, indice, hoja, alAnotar: setHoja }
  const momento = momentos[indice]
  if (!momento) {
    return (
      <Calificar
        {...comun}
        medidas={momentos.flatMap((uno, i) => {
          const casilla = uno.tipo === 'acto' ? uno.reloj?.casilla : null
          if (!casilla) return []
          const { cronometro = null, suspendido = null } = medidas[i] ?? {}
          return [{ donde: uno.donde, marca: cronometro ?? suspendido, casilla }]
        })}
        alTerminar={(conTotales) =>
          alTerminar({ hoja: conTotales, decidido, medidas }, TOLERANCIA * masRapida)
        }
      />
    )
  }
  if (momento.tipo === 'decision') {
    return (
      <Decidir
        key={indice}
        {...comun}
        alto={momento}
        alDecidir={(texto) => {
          setDecidido({ ...decidido, [indice]: texto })
          pasar(hoja)
        }}
      />
    )
  }
  return (
    <EnVivo
      key={indice}
      {...comun}
      acto={momento}
      ultimo={indice === momentos.length - 1}
      velocidad={velocidad}
      alCambiarVelocidad={(nueva) => {
        setVelocidad(nueva)
        setMasRapida(Math.max(masRapida, nueva))
      }}
      alTerminar={(medida, escrita) => {
        if (momento.reloj) setMedidas({ ...medidas, [indice]: medida })
        pasar(escrita)
      }}
    />
  )
}

/** Una aplicación completa, con la persona en marcha y sin ayudas. */
export function RetoEnVivo<C extends DatosDelCaso, M, H extends HojaConTotales>({
  definicion,
  piezas,
  id,
}: Pick<Comun<C, M, H>, 'definicion' | 'piezas'> & { id: string }) {
  const { subprueba, casos, guion, resumen, reto } = definicion
  const { hecho, terminar, repetir } = useReto(subprueba, id)
  const caso = traerCaso(subprueba, casos, id)
  if (!hecho || !('tolerancia' in hecho) || hecho.subprueba === 'laberintos') {
    return (
      <Aplicacion
        definicion={definicion}
        piezas={piezas}
        caso={caso}
        alTerminar={(registro, tolerancia) =>
          terminar(
            { subprueba, registro, tolerancia },
            compararReto(definicion, caso, registro, tolerancia),
          )
        }
      />
    )
  }
  // Lo guardado por esta subprueba lleva su propia hoja.
  const registro = hecho.registro as RegistroEnVivo<H>
  const correctos = guion(caso).at(-1)!.escena.hoja.totales
  const correctas = puntuacionesDe(caso.persona, resumen, correctos)
  const tuyas = puntuacionesDe(caso.persona, resumen, registro.hoja.totales)
  return (
    <FinDelReto
      subprueba={subprueba}
      caso={caso}
      comparacion={compararReto(definicion, caso, registro, hecho.tolerancia)}
      consecuencias={correctas.map(({ variable, rotulo, valores }, i) => ({
        variable,
        rotulo,
        tuyas: tuyas[i]!.valores,
        correctas: valores,
      }))}
      alRepetir={repetir}
    >
      <details className="detalle">
        <summary>Lo que había que decir, para comparar con lo que dijiste</summary>
        {reto.consignas(caso).map(({ cuando, cita }) => (
          <p key={cita}>
            {cuando}: <Literal cita={cita} enVozAlta />
          </p>
        ))}
      </details>
    </FinDelReto>
  )
}
