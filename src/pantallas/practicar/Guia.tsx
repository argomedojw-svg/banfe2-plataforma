import { useEffect, useEffectEvent, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { REGLAS, subpruebaDeRegla, type IdRegla } from '../../contenido/reglas'
import {
  FILA_VACIA,
  reglasDelRenglon,
  revisarMarcas,
  type FilaDeMarcas,
  type Respuesta,
} from '../../practica/cartas/marcas'
import { esLaMismaCifra } from '../../practica/reto'
import { reglasDeDecision, type Decision, type Elegidas, type Opcion } from '../../practica/tipos'
import { Marca } from '../../ui/Marca'
import { CitaPlegada } from '../estudio/Citas'
import type { Montaje } from '../estudio/montaje'
import { Carriles } from './Carriles'
import { Escenario } from './Escenario'
import { Marcador } from './Marcador'
import { leerNumero, tecladoPara } from './numeros'
import { ReglaDePasos } from './ReglaDePasos'

/** Un paso que se resuelve, con las decisiones que se preguntan en él. */
export interface Tramo {
  montaje: Montaje
  paso: number
  decisiones: readonly Decision[]
}

/** Lo que se contesta de una vez: qué reglas salieron bien y cuáles mal, a la primera. */
export interface Resultado {
  bien: readonly IdRegla[]
  mal: readonly IdRegla[]
}

interface Correccion {
  bien: boolean
  puntos: readonly { regla: IdRegla | null; texto: string }[]
}

interface Estado {
  tramo: number
  /** Decisión del tramo. Al pasar de la última, el paso está resuelto. */
  turno: number
  borrador: FilaDeMarcas
  /** Respuestas equivocadas en la decisión actual. */
  fallidas: readonly string[]
  /** La que la resolvió. */
  acertada: string | null
  correccion: Correccion | null
}

const alEmpezar = (tramo: number): Estado => ({
  tramo,
  turno: 0,
  borrador: FILA_VACIA,
  fallidas: [],
  acertada: null,
  correccion: null,
})

const LETRAS_DE_OPCION = ['a', 'b', 'c', 'd', 'e']

function Opciones({
  decision,
  fallidas,
  resuelta,
  alElegir,
}: {
  decision: Extract<Decision, { tipo: 'opcion' }>
  fallidas: readonly string[]
  /** Texto de la opción acertada, si ya se contestó bien. */
  resuelta: string | null
  alElegir: (opcion: Opcion) => void
}) {
  return (
    <ul className="respuestas-posibles">
      {decision.opciones.map((opcion, i) => {
        const { texto } = opcion
        const mal = fallidas.includes(texto)
        const bien = resuelta === texto
        const cerrada = mal || resuelta !== null
        return (
          <li key={texto}>
            <button
              type="button"
              // No se desactiva: perdería el foco quien usa el teclado.
              aria-disabled={cerrada}
              data-estado={mal ? 'mal' : bien ? 'bien' : undefined}
              onClick={() => !cerrada && alElegir(opcion)}
            >
              <Marca signos={mal ? ['equis'] : bien ? ['diagonal'] : []}>
                {LETRAS_DE_OPCION[i]}
              </Marca>
              <span>
                {texto}
                {mal && <span className="solo-lector">, incorrecta</span>}
                {bien && <span className="solo-lector">, correcta</span>}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

function Cifra({
  resuelta,
  conSigno,
  alComprobar,
}: {
  resuelta: boolean
  conSigno: boolean | undefined
  alComprobar: (valor: number | null) => void
}) {
  const [texto, setTexto] = useState('')
  return (
    <form
      className="cifra"
      onSubmit={(evento) => {
        evento.preventDefault()
        if (!resuelta) alComprobar(leerNumero(texto))
      }}
    >
      <label className="campo">
        <span className="solo-lector">Tu respuesta</span>
        <input
          className="entrada"
          inputMode={tecladoPara(conSigno)}
          autoComplete="off"
          value={texto}
          readOnly={resuelta}
          onChange={(evento) => setTexto(evento.target.value)}
        />
      </label>
      {!resuelta && (
        <button type="submit" className="boton">
          Comprobar
        </button>
      )}
    </form>
  )
}

function Corregido({ correccion: { bien, puntos } }: { correccion: Correccion }) {
  return (
    <div className="corregido" data-bien={bien || undefined}>
      <p>
        <strong className={bien ? undefined : 'rotulo-errata'}>
          {bien ? 'Correcto.' : 'Todavía no.'}
        </strong>
      </p>
      <ul className="razones">
        {puntos.map(({ regla, texto }) => (
          <li key={texto}>
            <p>{texto}</p>
            {regla && (
              <>
                <CitaPlegada cita={REGLAS[regla].cita} />
                {!bien && (
                  <p className="menor">
                    <Link
                      to={`/aprender/${subpruebaDeRegla(regla)}/${REGLAS[regla].pantalla}`}
                    >
                      Repasar en la ficha: {REGLAS[regla].nombre.toLowerCase()}
                    </Link>
                  </p>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}


function corregirCifra(
  { correcto, tambien = [], porque, trampas, regla }: Extract<Decision, { tipo: 'numero' }>,
  valor: number | null,
): Correccion {
  if (valor === null) return { bien: false, puntos: [{ regla: null, texto: 'Escribe un número.' }] }
  if ([correcto, ...tambien].some((una) => esLaMismaCifra(valor, una))) {
    return { bien: true, puntos: [{ regla, texto: porque }] }
  }
  const trampa = trampas.find((una) => esLaMismaCifra(valor, una.valor))
  const texto = trampa?.porque ?? 'Ese no es el resultado. Revisa la hoja y prueba otra vez.'
  return { bien: false, puntos: [{ regla: trampa?.regla ?? regla, texto }] }
}

/** Tú decides y la corrección llega enseguida, con la regla del manual. */
export function Guia({
  tramos,
  desde = 0,
  conPersona = false,
  alContestar,
  alPasar,
  alElegirClase,
  alTerminar,
  alEmpezarOtra,
  final,
}: {
  tramos: readonly Tramo[]
  /** Tramo por el que se empieza, si se dejó a medias. */
  desde?: number
  /** Si se mezclan casos hay que decir de quién es cada momento: el límite depende de la edad. */
  conPersona?: boolean
  alContestar: (resultado: Resultado) => void
  alPasar?: (tramo: number) => void
  alElegirClase?: (elegidas: Elegidas) => void
  alTerminar: () => void
  alEmpezarOtra?: () => void
  final: ReactNode
}) {
  const [estado, setEstado] = useState<Estado>(() => alEmpezar(desde))
  const { tramo, turno, borrador, fallidas, acertada, correccion } = estado
  const actual = tramos[tramo]
  const encabezado = useRef<HTMLHeadingElement>(null)

  const terminar = useEffectEvent(alTerminar)
  const acabo = actual === undefined
  useEffect(() => {
    if (acabo) terminar()
  }, [acabo])

  // Cada pregunta nueva recibe el foco: quien usa teclado o lector sigue desde ahí.
  const primera = useRef(true)
  useEffect(() => {
    if (!primera.current) encabezado.current?.focus({ preventScroll: true })
    primera.current = false
  }, [tramo, turno])

  if (!actual) return final

  const { montaje, decisiones } = actual
  const { persona } = montaje.caso
  const paso = montaje.pasos[actual.paso]!
  const decision = decisiones[turno]
  const resuelto = decision === undefined || (correccion?.bien && turno === decisiones.length - 1)
  // Las preguntas que siguen a la fila de una carta la muestran ya marcada.
  const marcada =
    decision !== undefined &&
    paso.decisiones.slice(0, paso.decisiones.indexOf(decision)).some(({ tipo }) => tipo === 'marcas')
  const anotado = resuelto ? 'todo' : marcada ? 'sin-clase' : 'antes'
  const claveSiguiente = tramos.findIndex(
    (uno, i) => i > tramo && uno.montaje.pasos[uno.paso]?.clave,
  )
  const sePuedeSaltar = !paso.clave && turno === 0 && fallidas.length === 0 && !correccion

  function irA(nuevo: number) {
    setEstado(alEmpezar(nuevo))
    alPasar?.(nuevo)
  }

  function pasar() {
    if (turno + 1 < decisiones.length) setEstado({ ...alEmpezar(tramo), turno: turno + 1 })
    else irA(tramo + 1)
  }

  function contestar(respuesta: string, nueva: Correccion, reglas: Resultado) {
    // Cuenta la primera respuesta a cada pregunta: las demás ya vienen con ayuda.
    if (fallidas.length === 0) alContestar(reglas)
    setEstado({
      ...estado,
      correccion: nueva,
      fallidas: nueva.bien ? fallidas : [...fallidas, respuesta],
      acertada: nueva.bien ? respuesta : null,
    })
  }

  function elegir(opcion: Opcion) {
    if (decision?.tipo !== 'opcion') return
    const bien = opcion.correcta === true
    const regla = opcion.regla ?? decision.regla
    if (bien && opcion.elige) alElegirClase?.(opcion.elige)
    contestar(
      opcion.texto,
      { bien, puntos: [{ regla, texto: opcion.porque }] },
      { bien: bien ? reglasDeDecision(decision) : [], mal: bien ? [] : [regla] },
    )
  }

  function comprobar(valor: number | null) {
    if (decision?.tipo !== 'numero') return
    const nueva = corregirCifra(decision, valor)
    if (valor === null) return setEstado({ ...estado, correccion: nueva })
    const { regla } = decision
    contestar(`${valor}`, nueva, { bien: nueva.bien ? [regla] : [], mal: nueva.bien ? [] : [regla] })
  }

  function responder(respuesta: Respuesta) {
    if (decision?.tipo !== 'marcas' || !montaje.renglonDe) return
    const renglon = montaje.renglonDe(decision.ensayo)
    const reparos = revisarMarcas(renglon, borrador, respuesta)
    const mal = [...new Set(reparos.map(({ regla }) => regla))]
    const bien = reglasDelRenglon(renglon).filter((regla) => !mal.includes(regla))
    if (reparos.length > 0) {
      const puntos = reparos.map(({ regla, porque }) => ({ regla, texto: porque }))
      return contestar(respuesta, { bien: false, puntos }, { bien, mal })
    }
    if (fallidas.length === 0) alContestar({ bien, mal: [] })
    // Una carta de rutina no se detiene a felicitar: pasa a la siguiente.
    if (!paso.clave || turno + 1 < decisiones.length) return pasar()
    setEstado({
      ...estado,
      correccion: {
        bien: true,
        puntos: paso.razones.map((razon) => ({
          regla: 'regla' in razon ? razon.regla : null,
          texto: razon.texto,
        })),
      },
    })
  }

  return (
    <>
      <Escenario
        {...montaje.dibujar({ paso: actual.paso, anotado, borrador })}
        donde={conPersona ? `${persona.nombre}, ${persona.edad} años · ${paso.donde}` : paso.donde}
        // El título suele decir la respuesta: aparece al resolver.
        titulo={resuelto ? paso.titulo : ''}
        bajoMesa={
          decision && (
            <div className="pregunta">
              {paso.empieza === 'persona' && paso.hace && (
                <p>
                  <span className="secundario">{persona.nombre}:</span> {paso.hace}
                </p>
              )}
              <h2 ref={encabezado} tabIndex={-1}>
                {decision.tipo === 'marcas'
                  ? `Marca la fila de la carta ${decision.ensayo} y responde`
                  : decision.pregunta}
              </h2>
              {decision.tipo === 'opcion' && (
                <Opciones
                  decision={decision}
                  fallidas={fallidas}
                  resuelta={acertada}
                  alElegir={elegir}
                />
              )}
              {decision.tipo === 'numero' && (
                <Cifra
                  key={`${tramo}-${turno}`}
                  resuelta={correccion?.bien ?? false}
                  conSigno={decision.conSigno}
                  alComprobar={comprobar}
                />
              )}
              {decision.tipo === 'marcas' && !correccion?.bien && (
                <Marcador
                  numero={decision.ensayo}
                  marcas={borrador}
                  alMarcar={(marcas) => setEstado({ ...estado, borrador: marcas })}
                  alResponder={responder}
                />
              )}
            </div>
          )
        }
        bajoHoja={
          decision && (
            <div className="respuesta" role="status">
              {correccion && <Corregido correccion={correccion} />}
              {correccion?.bien && (
                <button type="button" className="boton boton-principal" autoFocus onClick={pasar}>
                  Seguir
                </button>
              )}
            </div>
          )
        }
      >
        {!decision && (
          <>
            <h2 ref={encabezado} tabIndex={-1} className="solo-lector">
              {paso.donde}: {paso.titulo}
            </h2>
            <Carriles paso={paso} />
            <div className="cierre-de-nivel">
              <button type="button" className="boton boton-principal" onClick={pasar}>
                Seguir
              </button>
            </div>
          </>
        )}
      </Escenario>
      <div className="mandos">
        <ReglaDePasos
          pasos={tramos.map((uno) => uno.montaje.pasos[uno.paso]?.clave ?? false)}
          indice={tramo}
        />
        <p className="numero menor">
          {tramo + 1} de {tramos.length}
        </p>
        {sePuedeSaltar && claveSiguiente > 0 && (
          <button
            type="button"
            className="boton boton-discreto"
            onClick={() => irA(claveSiguiente)}
          >
            Saltar al siguiente momento clave
          </button>
        )}
        {alEmpezarOtra && tramo > 0 && (
          <button type="button" className="boton boton-discreto" onClick={alEmpezarOtra}>
            Empezar de nuevo
          </button>
        )}
      </div>
    </>
  )
}
