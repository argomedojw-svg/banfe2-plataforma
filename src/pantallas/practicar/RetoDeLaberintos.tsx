import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { NUMEROS_DE_LABERINTO, type NumeroDeLaberinto } from '../../contenido/laminas/laberintos'
import { calificarLaberintos } from '../../motor'
import { valoresDeResumen } from '../../practica/codigos'
import {
  avanceEn,
  CASOS_DE_LABERINTOS,
  filaDe,
  limiteDe,
  type CasoDeLaberintos,
  type Recorrido,
} from '../../practica/laberintos/casos'
import {
  compararLaberintos,
  filasDelReto,
  type FilaDelReto,
  type RegistroDelReto,
} from '../../practica/laberintos/comparar'
import {
  COLUMNAS,
  HOJA_EN_BLANCO,
  NOMBRE_DE_COLUMNA,
  type Columna,
  type FilaEnPapel,
  type HojaDeLaberintos as Hoja,
} from '../../practica/laberintos/guion'
import { traerCaso } from '../../practica/personas'
import { Hueco, Literal } from '../estudio/Citas'
import { HojaDeLaberintos } from '../estudio/HojaDeLaberintos'
import { Laberinto } from '../estudio/Laberinto'
import { LaberintosTerminados } from '../subpruebas/laberintos'
import { Escenario } from './Escenario'
import { FinDelReto, useReto } from './FinDelReto'
import {
  Contadores,
  Cronometro,
  DE_MAS,
  TOLERANCIA,
  useCronometro,
  Velocidad,
} from './Instrumentos'
import { leerNumero } from './numeros'
import { useRelojSimulado } from './reloj'

type Filas = Partial<Record<NumeroDeLaberinto, FilaDelReto>>

const enPapel = ({ tiempo, suspendido, ...errores }: FilaDelReto): FilaEnPapel => ({
  ...errores,
  tiempo: suspendido === null ? tiempo : 'suspendido',
})

function hojaCon(filas: Filas): Hoja {
  const anotadas = Object.entries(filas).map(([numero, fila]) => [numero, enPapel(fila)])
  return { ...HOJA_EN_BLANCO, filas: { ...HOJA_EN_BLANCO.filas, ...Object.fromEntries(anotadas) } }
}

/** Un laberinto en vivo: la línea avanza sola y hay que medir, contar y, si toca, suspender. */
function EnVivo({
  recorrido,
  limite,
  velocidad,
  alCambiarVelocidad,
  filas,
  alTerminar,
}: {
  recorrido: Recorrido
  limite: number
  velocidad: number
  alCambiarVelocidad: (velocidad: number) => void
  filas: Filas
  alTerminar: (fila: FilaDelReto) => void
}) {
  const { laberinto, puntos, largo, segundos } = recorrido
  const reloj = useRelojSimulado()
  const [empezo, setEmpezo] = useState(false)
  const cronometro = useCronometro(reloj)
  const [cuenta, setCuenta] = useState<Record<Columna, number>>({
    toca: 0,
    atraviesa: 0,
    sinSalida: 0,
  })
  const [suspendido, setSuspendido] = useState<number | null>(null)
  const [tiempo, setTiempo] = useState('')

  const agotado = segundos === null && reloj.segundo >= limite + DE_MAS
  const parado = agotado || suspendido !== null
  const llego = segundos !== null && reloj.segundo >= segundos
  const { midiendo } = cronometro
  const puedeSeguir = empezo && (parado || (llego && !midiendo))

  // El botón de «Pasar al siguiente» desaparece: se sigue desde la instrucción nueva.
  const instruccion = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (laberinto > 1) instruccion.current?.focus({ preventScroll: true })
  }, [laberinto])

  const pararTodo = useEffectEvent(() => reloj.parar())
  useEffect(() => {
    if (agotado) pararTodo()
  }, [agotado])

  function detener() {
    cronometro.detener()
    if (llego) reloj.parar()
  }

  function suspender() {
    setSuspendido(reloj.ahora())
    if (midiendo) cronometro.detener()
    reloj.parar()
  }

  const fila: FilaDelReto = {
    ...cuenta,
    tiempo: leerNumero(tiempo),
    cronometro: cronometro.medido,
    suspendido,
  }

  return (
    <Escenario
      donde={`Laberinto ${laberinto}`}
      segundo={null}
      decide={false}
      mesa={
        <div className="en-vivo">
          <Laberinto
            numero={laberinto}
            trazo={{
              puntos,
              largo,
              avance: empezo ? avanceEn(recorrido, reloj.segundo, limite) : 0,
            }}
          />
        </div>
      }
      hoja={
        <HojaDeLaberintos hoja={hojaCon({ ...filas, [laberinto]: fila })} actual={laberinto} />
      }
      bajoMesa={
        <div ref={instruccion} tabIndex={-1} className="instruccion">
          {!empezo ? (
            <>
              <p>
                {laberinto === 1
                  ? 'Di la consigna en voz alta, de memoria. Al decir «Comience», pulsa el botón y pon en marcha el cronómetro.'
                  : 'Señala el inicio y la salida, di la frase de continuación y pulsa «Comience».'}
              </p>
              <button
                type="button"
                className="boton boton-principal"
                onClick={() => {
                  setEmpezo(true)
                  reloj.empezar(velocidad)
                }}
              >
                «Comience»
              </button>
            </>
          ) : (
            <>
              <button
                type="button"
                className="boton"
                disabled={parado || (llego && !midiendo)}
                onClick={suspender}
              >
                Suspender el laberinto
              </button>
              {agotado && (
                <p role="status">
                  Pasaron {DE_MAS} segundos del límite y nadie la detuvo. El laberinto termina aquí.
                </p>
              )}
              {suspendido !== null && <p role="status">Laberinto suspendido.</p>}
            </>
          )}
          <Velocidad
            valor={velocidad}
            alCambiar={(nueva) => {
              alCambiarVelocidad(nueva)
              reloj.cambiarVelocidad(nueva)
            }}
          />
        </div>
      }
      bajoHoja={
        <div className="instrumentos">
          <Contadores
            rotulo="Errores de este laberinto"
            cuenta={cuenta}
            nombres={COLUMNAS.map((columna) => [columna, NOMBRE_DE_COLUMNA[columna]] as const)}
            alCambiar={setCuenta}
          />
          <Cronometro cronometro={cronometro} parado={parado} alDetener={detener} />
          <div className="cierre-de-acto">
            <label className="campo">
              <span>Tiempo, en segundos</span>
              <input
                className="entrada"
                inputMode="numeric"
                autoComplete="off"
                value={tiempo}
                disabled={!puedeSeguir || parado}
                onChange={(evento) => setTiempo(evento.target.value)}
              />
            </label>
            <button
              type="button"
              className="boton boton-principal"
              disabled={!puedeSeguir}
              onClick={() => alTerminar(fila)}
            >
              {laberinto < 5 ? 'Pasar al siguiente' : 'Calificar'}
            </button>
          </div>
        </div>
      }
    />
  )
}

const CASILLAS = [
  ['atraviesa', 'Total de Atraviesa'],
  ['sinSalida', 'Total de Sin salida'],
  ['promedio', 'Tiempo promedio, con sus decimales'],
  ['resumen', 'Tiempo que pasa a la hoja de resumen'],
] as const

type Textos = Partial<Record<(typeof CASILLAS)[number][0], string>>

/** Las sumas, el promedio y el redondeo, sin ayuda. Lo escrito se ve en la hoja. */
function Calificar({
  caso,
  filas,
  alTerminar,
}: {
  caso: CasoDeLaberintos
  filas: RegistroDelReto['filas']
  alTerminar: (registro: RegistroDelReto) => void
}) {
  const [textos, setTextos] = useState<Textos>({})
  const [noLoIndica, setNoLoIndica] = useState(false)
  const leido = (clave: keyof Textos) => leerNumero(textos[clave] ?? '')
  const [atraviesa, sinSalida, promedio] = [
    leido('atraviesa'),
    leido('sinSalida'),
    leido('promedio'),
  ]
  const redondeo = noLoIndica ? 'medio' : leido('resumen')
  return (
    <Escenario
      donde="Calificación"
      segundo={null}
      mesa={<LaberintosTerminados caso={caso} />}
      hoja={
        <HojaDeLaberintos
          hoja={{ ...hojaCon(filas), totales: { atraviesa, sinSalida, tiempo: promedio } }}
        />
      }
      decide={false}
      bajoHoja={
        <form
          className="totales-del-reto"
          onSubmit={(evento) => {
            evento.preventDefault()
            alTerminar({ filas, atraviesa, sinSalida, promedio, redondeo })
          }}
        >
          <h2>Califica tu registro</h2>
          <p>Con lo que anotaste arriba. Puedes usar una calculadora.</p>
          <div className="casillas">
            {CASILLAS.map(([clave, rotulo]) => (
              <label key={clave} className="campo">
                <span>{rotulo}</span>
                <input
                  className="entrada"
                  inputMode="decimal"
                  autoComplete="off"
                  value={textos[clave] ?? ''}
                  disabled={clave === 'resumen' && noLoIndica}
                  onChange={(evento) => setTextos({ ...textos, [clave]: evento.target.value })}
                />
              </label>
            ))}
          </div>
          <label className="casilla-de-verificar">
            <input
              type="checkbox"
              checked={noLoIndica}
              onChange={(evento) => setNoLoIndica(evento.target.checked)}
            />
            El manual no indica qué anotar en la hoja de resumen con este promedio
          </label>
          <button type="submit" className="boton boton-principal">
            Comparar con el registro correcto
          </button>
        </form>
      }
    />
  )
}

function consecuenciasDe(caso: CasoDeLaberintos, registro: RegistroDelReto) {
  const { atravesar, sinSalida, tiempo } = calificarLaberintos(
    caso.recorridos.map((recorrido) => filaDe(recorrido)),
  )!
  const { redondeo, promedio } = registro
  const suyo =
    redondeo === 'medio' ? valoresDeResumen(promedio ?? 0) : redondeo === null ? [] : [redondeo]
  const lista = (valor: number | null) => (valor === null ? [] : [valor])
  return [
    {
      variable: 'laberintos_atravesar',
      rotulo: 'Atravesar',
      tuyas: lista(registro.atraviesa),
      correctas: [atravesar],
    },
    {
      variable: 'laberintos_sin_salida',
      rotulo: 'Sin salida',
      tuyas: lista(registro.sinSalida),
      correctas: [sinSalida],
    },
    {
      variable: 'laberintos_tiempo',
      rotulo: 'Tiempo promedio',
      tuyas: suyo,
      correctas: valoresDeResumen(tiempo),
    },
  ] as const
}

function Aplicacion({
  caso,
  alTerminar,
}: {
  caso: CasoDeLaberintos
  alTerminar: (registro: RegistroDelReto, tolerancia: number) => void
}) {
  const [filas, setFilas] = useState<Filas>({})
  const [velocidad, setVelocidad] = useState<number>(1)
  // A más velocidad, el mismo pulso equivale a más segundos de la persona.
  const [masRapida, setMasRapida] = useState(1)
  const numero = NUMEROS_DE_LABERINTO.find((uno) => !filas[uno])

  if (numero) {
    return (
      <EnVivo
        key={numero}
        recorrido={caso.recorridos[numero - 1]!}
        limite={limiteDe(caso)}
        velocidad={velocidad}
        alCambiarVelocidad={(nueva) => {
          setVelocidad(nueva)
          setMasRapida(Math.max(masRapida, nueva))
        }}
        filas={filas}
        alTerminar={(fila) => setFilas({ ...filas, [numero]: fila })}
      />
    )
  }
  return (
    <Calificar
      caso={caso}
      filas={filas as RegistroDelReto['filas']}
      alTerminar={(registro) => alTerminar(registro, TOLERANCIA * masRapida)}
    />
  )
}

/** Una aplicación completa con cronómetro y sin ayudas. */
export function RetoDeLaberintos({ id }: { id: string }) {
  const { hecho: reto, terminar, repetir } = useReto('laberintos', id)
  const hecho = reto?.subprueba === 'laberintos' ? reto : null
  const caso = traerCaso('laberintos', CASOS_DE_LABERINTOS, id)
  if (!hecho) {
    return (
      <Aplicacion
        caso={caso}
        alTerminar={(registro, tolerancia) =>
          terminar(
            { subprueba: 'laberintos', registro, tolerancia },
            compararLaberintos(caso, registro, tolerancia),
          )
        }
      />
    )
  }
  return (
    <FinDelReto
      subprueba="laberintos"
      caso={caso}
      comparacion={compararLaberintos(caso, hecho.registro, hecho.tolerancia)}
      consecuencias={consecuenciasDe(caso, hecho.registro)}
      alRepetir={repetir}
    >
      {!calificarLaberintos(filasDelReto(hecho.registro)) && <Hueco silencio="laberintos.ninguno" />}
      <details className="detalle">
        <summary>La consigna, para comparar con la que dijiste</summary>
        <p>
          <Literal cita="laberintos.consigna" enVozAlta />
        </p>
        <p>
          Al pasar al 2 y al 3: <Literal cita="laberintos.siguiente" enVozAlta />
        </p>
        <Hueco silencio="laberintos.frase-4-5" />
      </details>
    </FinDelReto>
  )
}
