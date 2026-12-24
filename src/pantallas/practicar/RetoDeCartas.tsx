import { useState } from 'react'
import { ACIERTOS_POR_SERIE, TARJETAS, type ClaseDeError } from '../../motor'
import { CASOS_DE_CARTAS, LIMITE_DE_CARTAS, type CasoDeCartas } from '../../practica/cartas/casos'
import {
  compararCartas,
  esAcierto,
  type FilaDelReto,
  type RegistroDelReto,
} from '../../practica/cartas/comparar'
import {
  CASILLAS_DEL_PIE,
  CLASES,
  elegidasPorDefecto,
  NOMBRE_DE_CLASE,
  PIE_EN_BLANCO,
  pieDe,
  VARIABLES_DE_CARTAS,
  type PieDeCartas,
} from '../../practica/cartas/guion'
import { FILA_VACIA, type FilaDeMarcas, type Respuesta } from '../../practica/cartas/marcas'
import { traerCaso } from '../../practica/personas'
import { contar, escribirReloj } from '../../ui/textos'
import { Literal } from '../estudio/Citas'
import { HojaDeCartas, MatrizDeCartas, type FilaDeRegistro } from '../estudio/HojaDeCartas'
import { MesaDeCartas, type CartaPuesta } from '../estudio/MesaDeCartas'
import { Escenario } from './Escenario'
import { FinDelReto, useReto } from './FinDelReto'
import { Marcador } from './Marcador'
import { leerNumero } from './numeros'

type Clases = Readonly<Record<number, ClaseDeError>>

/** Cada cuánto cae una carta de más, si nadie suspende a los diez minutos. */
const RITMO_DE_MAS = 11

/** Todo lo que colocaría la persona, también después del límite. */
function cartasDe({ jugadas, sobrantes }: CasoDeCartas): (CartaPuesta & { segundo: number })[] {
  return [
    ...jugadas,
    ...sobrantes.map((monton, i) => ({
      numero: jugadas.length + i + 1,
      carta: TARJETAS[jugadas.length + i]!,
      monton,
      segundo: LIMITE_DE_CARTAS + 4 + i * RITMO_DE_MAS,
    })),
  ]
}

/** Numera los aciertos como los fue marcando quien practica: cada círculo empieza una serie. */
function enLaHoja(filas: readonly FilaDelReto[], clases: Clases = {}): FilaDeRegistro[] {
  let seguidos = 0
  return filas.map((fila, i) => {
    if (fila.marcas.circulo || seguidos === ACIERTOS_POR_SERIE) seguidos = 0
    const acierto = esAcierto(fila)
    if (acierto) seguidos += 1
    return {
      marcas: fila.marcas,
      acierto: acierto ? seguidos : null,
      clase: acierto ? null : (clases[i + 1] ?? null),
    }
  })
}

/** Carta por carta: marcar la fila, responder y vigilar el reloj. */
function Registrar({
  caso,
  alTerminar,
}: {
  caso: CasoDeCartas
  alTerminar: (filas: readonly FilaDelReto[]) => void
}) {
  const cartas = cartasDe(caso)
  const [filas, setFilas] = useState<readonly FilaDelReto[]>([])
  const [borrador, setBorrador] = useState<FilaDeMarcas>(FILA_VACIA)
  const numero = filas.length + 1
  const { segundo } = cartas[numero - 1]!

  function responder(respuesta: Respuesta) {
    const nuevas = [...filas, { marcas: borrador, respuesta }]
    setBorrador(FILA_VACIA)
    if (nuevas.length === cartas.length) alTerminar(nuevas)
    else setFilas(nuevas)
  }

  return (
    <Escenario
      donde={`Carta ${numero}`}
      segundo={segundo}
      mesa={<MesaDeCartas puestas={cartas.slice(0, numero)} />}
      hoja={
        <HojaDeCartas
          filas={[...enLaHoja(filas), { marcas: borrador, acierto: null, clase: null }]}
          actual={numero}
        />
      }
      bajoMesa={
        <Marcador
          numero={numero}
          marcas={borrador}
          alMarcar={setBorrador}
          alResponder={responder}
        />
      }
      bajoHoja={
        <div className="respuesta">
          <p className="menor">
            La persona sigue su guion: no cambia por lo que respondas. El reloj marca el momento en
            que dejó la carta.
          </p>
          <div className="botones">
            <button
              type="button"
              className="boton"
              disabled={filas.length === 0}
              onClick={() => {
                setBorrador(filas.at(-1)!.marcas)
                setFilas(filas.slice(0, -1))
              }}
            >
              Corregir la anterior
            </button>
            <button
              type="button"
              className="boton"
              disabled={filas.length === 0}
              onClick={() => alTerminar(filas)}
            >
              Suspender la prueba
            </button>
          </div>
        </div>
      }
    />
  )
}

/** Con la hoja llena, la clase de cada error. Se ven las cuatro filas anteriores. */
function Clasificar({
  filas,
  alTerminar,
}: {
  filas: readonly FilaDelReto[]
  alTerminar: (clases: Clases) => void
}) {
  const errores = filas.flatMap((fila, i) => (esAcierto(fila) ? [] : [i + 1]))
  const [clases, setClases] = useState<Clases>({})
  const [lugar, setLugar] = useState(0)
  const numero = errores[lugar]
  const hoja = enLaHoja(filas, clases)

  function elegir(clase: ClaseDeError) {
    const nuevas = { ...clases, [numero!]: clase }
    setClases(nuevas)
    if (lugar + 1 < errores.length) setLugar(lugar + 1)
    else alTerminar(nuevas)
  }

  if (!numero) {
    return (
      <div className="cierre-de-nivel">
        <p>No marcaste ningún error: no hay nada que clasificar.</p>
        <button type="button" className="boton boton-principal" onClick={() => alTerminar({})}>
          Seguir
        </button>
      </div>
    )
  }
  const desde = Math.max(0, numero - 7)
  return (
    <Escenario
      donde={`Carta ${numero}`}
      titulo={`Error ${lugar + 1} de ${errores.length}`}
      segundo={null}
      mesa={
        <div className="ventana-de-filas">
          <MatrizDeCartas filas={hoja} actual={numero} desde={desde} total={numero} />
        </div>
      }
      hoja={<HojaDeCartas filas={hoja} actual={numero} />}
      bajoMesa={
        <div className="pregunta">
          <h2>¿De qué clase es?</h2>
          <div className="botones">
            {CLASES.map((clase) => (
              <button
                key={clase}
                type="button"
                className="boton"
                aria-pressed={clases[numero] === clase}
                onClick={() => elegir(clase)}
              >
                {NOMBRE_DE_CLASE[clase]}
              </button>
            ))}
          </div>
          <button
            type="button"
            className="boton boton-discreto"
            disabled={lugar === 0}
            onClick={() => setLugar(lugar - 1)}
          >
            Volver al error anterior
          </button>
        </div>
      }
    />
  )
}

/** Los conteos y el tiempo, sin ayuda. Lo escrito se ve en la hoja. */
function Totalizar({
  segundo,
  filas,
  clases,
  alTerminar,
}: {
  segundo: number
  filas: readonly FilaDelReto[]
  clases: Clases
  alTerminar: (pie: PieDeCartas) => void
}) {
  const [textos, setTextos] = useState<Partial<Record<keyof PieDeCartas, string>>>({})
  const leidos = CASILLAS_DEL_PIE.map(([casilla]) => [
    casilla,
    leerNumero(textos[casilla] ?? ''),
  ])
  const pie: PieDeCartas = { ...PIE_EN_BLANCO, ...Object.fromEntries(leidos) }
  return (
    <Escenario
      donde="Calificación"
      segundo={segundo}
      decide={false}
      mesa={
        <form
          className="totales-del-reto"
          onSubmit={(evento) => {
            evento.preventDefault()
            alTerminar(pie)
          }}
        >
          <h2>Cuenta tu hoja</h2>
          <p>
            El cronómetro se detuvo en <strong className="numero">{escribirReloj(segundo)}</strong>.
          </p>
          <div className="casillas">
            {CASILLAS_DEL_PIE.map(([casilla, rotulo]) => (
              <label key={casilla} className="campo">
                <span>{rotulo}</span>
                <input
                  className="entrada"
                  inputMode="numeric"
                  autoComplete="off"
                  value={textos[casilla] ?? ''}
                  onChange={(evento) => setTextos({ ...textos, [casilla]: evento.target.value })}
                />
              </label>
            ))}
          </div>
          <button type="submit" className="boton boton-principal">
            Comparar con el registro correcto
          </button>
        </form>
      }
      hoja={<HojaDeCartas filas={enLaHoja(filas, clases)} pie={pie} />}
    />
  )
}

function Aplicacion({
  caso,
  alTerminar,
}: {
  caso: CasoDeCartas
  alTerminar: (registro: RegistroDelReto, tardo: number) => void
}) {
  const [empezo, setEmpezo] = useState<number | null>(null)
  const [tardo, setTardo] = useState(0)
  const [filas, setFilas] = useState<readonly FilaDelReto[] | null>(null)
  const [clases, setClases] = useState<Clases | null>(null)

  if (empezo === null) {
    return (
      <div className="cierre-de-nivel">
        <p>
          La lámina 2 y las cartas están frente a la persona. Di la consigna en voz alta, de
          memoria. Después marca cada carta, cambia de criterio cuando toque y suspende si se cumple
          el tiempo. No habrá correcciones hasta el final.
        </p>
        <button
          type="button"
          className="boton boton-principal"
          onClick={() => setEmpezo(performance.now())}
        >
          «Comience»
        </button>
      </div>
    )
  }
  if (!filas) {
    return (
      <Registrar
        caso={caso}
        alTerminar={(suyas) => {
          setTardo((performance.now() - empezo) / 1000)
          setFilas(suyas)
        }}
      />
    )
  }
  if (!clases) return <Clasificar filas={filas} alTerminar={setClases} />
  return (
    <Totalizar
      segundo={caso.segundos}
      filas={filas}
      clases={clases}
      alTerminar={(pie) => alTerminar({ filas, clases, pie }, tardo)}
    />
  )
}

/** En los ensayos con dos clases, tu elección si es una de las admitidas. */
function loQueElegiste({ jugadas }: CasoDeCartas, clases: Clases): Clases {
  return Object.fromEntries(
    jugadas.flatMap(({ numero, clases: admitidas }) => {
      const suya = clases[numero]
      return suya && admitidas.length > 1 && admitidas.some(({ clase }) => clase === suya)
        ? [[numero, suya]]
        : []
    }),
  )
}

/** Una aplicación completa, sin ayudas. */
export function RetoDeCartas({ id }: { id: string }) {
  const { hecho: reto, terminar, repetir } = useReto('cartas', id)
  const hecho = reto?.subprueba === 'cartas' ? reto : null
  const caso = traerCaso('cartas', CASOS_DE_CARTAS, id)
  if (!hecho) {
    return (
      <Aplicacion
        caso={caso}
        alTerminar={(registro, tardo) =>
          terminar({ subprueba: 'cartas', registro, tardo }, compararCartas(caso, registro))
        }
      />
    )
  }
  const { registro, tardo } = hecho
  const { filas, clases, pie } = registro
  const correcto = pieDe(caso, { ...elegidasPorDefecto(caso), ...loQueElegiste(caso, clases) })
  return (
    <FinDelReto
      subprueba="cartas"
      caso={caso}
      comparacion={compararCartas(caso, registro)}
      consecuencias={VARIABLES_DE_CARTAS.map(({ variable, rotulo, casilla }) => ({
        variable,
        rotulo,
        tuyas: pie[casilla] === null ? [] : [pie[casilla]],
        correctas: [correcto[casilla] ?? 0],
      }))}
      alRepetir={repetir}
    >
      <p>
        Registraste {contar(filas.length, 'carta', 'cartas')} en {escribirReloj(tardo)}. La persona
        tardó {escribirReloj(caso.segundos)}: al aplicar de verdad, ese es tu ritmo.
      </p>
      <details className="detalle">
        <summary>La consigna, para comparar con la que dijiste</summary>
        <p>
          <Literal cita="cartas.consigna" enVozAlta />
        </p>
      </details>
    </FinDelReto>
  )
}
