import { useEffect, useId, useRef, useState } from 'react'
import { nombrarTarea } from '../../contenido/subpruebas'
import type { Calculada } from '../../detalle/calcular'
import {
  escribirRango,
  leerNatural,
  VARIABLES,
  type Aviso,
  type DecisionPendiente,
  type DecisionTomada,
  type Eleccion,
  type Natural,
  type Sumando,
  type Variable,
} from '../../motor'
import { Avisos } from '../../ui/Avisos'
import { Decision } from '../../ui/Decision'
import { escribirReloj } from '../../ui/textos'

/** Lo que tarda en aparecer un aviso tras la última tecla: al escribir «12» se pasa por «1». */
const PAUSA_MS = 700

export interface DatosDeFila {
  variable: Variable
  rotulo: string
  natural: Natural | undefined
  /** `null` si no hay baremo. */
  sumando: Sumando | null
  avisos: readonly Aviso[]
  decisiones: readonly (DecisionPendiente | DecisionTomada)[]
  /** Lo que da la hoja detallada. `null` si no hay. */
  segunLaHoja: Calculada | null
  /** De dónde sale lo que se ve: de una cuenta de la hoja o, habiendo hoja, escrito a mano. */
  origen: 'calculada' | 'corregida' | null
}

interface Props extends DatosDeFila {
  cerrada: boolean
  /** `null` borra la puntuación. */
  alEscribir: (variable: Variable, natural: Natural | null) => void
  alEnfocar: (variable: Variable) => void
  alElegir: (id: string, eleccion: Eleccion | null) => void
}

const escribir = (natural: Natural | undefined): string =>
  natural === undefined ? '' : natural === 'no-aplicada' ? '999' : `${natural}`

function pista(variable: Variable): string | null {
  const { maximo, esTiempo } = VARIABLES[variable]
  if (esTiempo) return 'segundos o mm:ss'
  if (variable.startsWith('ordenamiento_')) return '1 a 5; 0 si no la logró'
  if (variable === 'juego_riesgo_pct') return '%'
  return maximo === null ? null : `máx. ${maximo}`
}

/** Queda constancia de lo que se escribió a mano en lugar de lo que da la hoja. */
function Corregida({
  natural,
  segunLaHoja,
  alSeguirla,
}: {
  natural: Natural | undefined
  segunLaHoja: Calculada
  alSeguirla: (() => void) | null
}) {
  const suya = 'natural' in segunLaHoja ? segunLaHoja.natural : null
  const sinDato = suya === 'no-aplicada'
  return (
    <div className="corregida">
      <p>
        {suya === null ? (
          'Escrita a mano: la hoja todavía no la da.'
        ) : (
          <>
            {sinDato ? 'La hoja la deja' : 'La hoja da'} <strong>{sinDato ? 'sin dato' : suya}</strong>
            . {natural === undefined ? 'La dejaste en blanco.' : 'Cuenta lo que escribiste.'}
          </>
        )}
      </p>
      {alSeguirla && (
        <button type="button" className="boton boton-chico" onClick={alSeguirla}>
          {suya === null ? 'Quitar lo escrito' : sinDato ? 'Dejarla sin dato' : `Usar ${suya}`}
        </button>
      )}
    </div>
  )
}

/** El mismo tiempo escrito de la otra forma. */
function equivalencia(variable: Variable, texto: string, natural: Natural | undefined) {
  if (natural === 'no-aplicada') return 'no aplicada'
  if (!VARIABLES[variable].esTiempo || natural === undefined || natural < 60) return null
  return texto.includes(':') ? `${natural} s` : escribirReloj(natural)
}

function Codigo({ sumando }: { sumando: Sumando }) {
  const { via, codigo, rango, natural, estado } = sumando
  if (via === 'directa') {
    return (
      <>
        <span className="casilla-gris">
          <span className="solo-lector">No se codifica</span>
        </span>
        <span className="celda">{natural === null ? null : `se suma ${natural}`}</span>
      </>
    )
  }
  return (
    <>
      <span>
        {codigo === null ? (
          <span className="sin-codigo" aria-hidden="true" />
        ) : (
          <output className="recuadro">{codigo}</output>
        )}
      </span>
      <span className="celda">
        {codigo === 0
          ? 'lista no lograda'
          : rango
            ? escribirRango(rango)
            : estado === 'pendiente'
              ? 'falta tu decisión'
              : codigo !== null
                ? 'elegido por ti'
                : null}
      </span>
    </>
  )
}

export function Fila({
  variable,
  rotulo,
  natural,
  sumando,
  avisos,
  decisiones,
  segunLaHoja,
  origen,
  cerrada,
  alEscribir,
  alEnfocar,
  alElegir,
}: Props) {
  const id = useId()
  const casilla = useRef<HTMLInputElement>(null)
  const [texto, setTexto] = useState(() => escribir(natural))
  const [escribiendo, setEscribiendo] = useState(false)
  const lectura = leerNatural(variable, texto)

  // La puntuación también cambia desde fuera: «No se aplicó», otra pestaña o el ejemplo.
  const [anterior, setAnterior] = useState(natural)
  if (natural !== anterior) {
    setAnterior(natural)
    if (natural !== (lectura.tipo === 'natural' ? lectura.natural : undefined)) {
      setTexto(escribir(natural))
    }
  }

  useEffect(() => {
    if (!escribiendo) return
    const espera = setTimeout(() => setEscribiendo(false), PAUSA_MS)
    return () => clearTimeout(espera)
  }, [escribiendo, texto])

  function cambiar(escrito: string): void {
    setTexto(escrito)
    setEscribiendo(true)
    const nueva = leerNatural(variable, escrito)
    // Lo que no se entiende no cuenta: la puntuación queda sin registrar hasta corregirlo.
    alEscribir(variable, nueva.tipo === 'natural' ? nueva.natural : null)
  }

  const error = lectura.tipo === 'error' ? lectura.texto : null
  const imposible = avisos.some(({ clase }) => clase === 'imposible')
  const corregida = origen === 'corregida' && error === null ? segunLaHoja : null
  const hayMensajes =
    !escribiendo &&
    (error !== null || corregida !== null || avisos.length > 0 || decisiones.length > 0)
  const ayuda = pista(variable)
  const otraForma = equivalencia(variable, texto, natural)

  return (
    <div className="fila" data-con-baremo={sumando !== null}>
      <label htmlFor={id}>
        <span className="solo-lector">{nombrarTarea(variable)}. </span>
        {rotulo}
        {ayuda && <span className="pista"> {ayuda}</span>}
      </label>
      <span className="natural">
        <input
          id={id}
          ref={casilla}
          className="entrada"
          data-variable={variable}
          data-origen={origen ?? undefined}
          inputMode={VARIABLES[variable].esTiempo ? 'text' : 'decimal'}
          autoComplete="off"
          enterKeyHint="next"
          value={texto}
          readOnly={cerrada}
          aria-invalid={!escribiendo && (error !== null || imposible)}
          aria-describedby={hayMensajes ? `${id}-mensajes` : undefined}
          onChange={({ target }) => cambiar(target.value)}
          onFocus={({ target }) => {
            alEnfocar(variable)
            target.select()
          }}
          onBlur={() => setEscribiendo(false)}
        />
        {otraForma && <span className="equivalencia">{otraForma}</span>}
      </span>
      {sumando && <Codigo sumando={sumando} />}
      {hayMensajes && (
        <div className="mensajes" id={`${id}-mensajes`}>
          {error && <p className="mensaje-error">{error}. Mientras tanto no cuenta.</p>}
          {corregida && (
            <Corregida
              natural={natural}
              segunLaHoja={corregida}
              alSeguirla={
                cerrada
                  ? null
                  : () => {
                      alEscribir(variable, 'natural' in corregida ? corregida.natural : null)
                      // El botón desaparece: el foco no se pierde con él.
                      casilla.current?.focus()
                    }
              }
            />
          )}
          <Avisos avisos={avisos} />
          {decisiones.map((decision) => (
            <Decision
              key={decision.id}
              decision={decision}
              alElegir={cerrada ? null : (eleccion) => alElegir(decision.id, eleccion)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
