import { useEffect, useId, useState } from 'react'
import { nombrarTarea } from '../../contenido/subpruebas'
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
  cerrada,
  alEscribir,
  alEnfocar,
  alElegir,
}: Props) {
  const id = useId()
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
  const hayMensajes = !escribiendo && (error !== null || avisos.length > 0 || decisiones.length > 0)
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
          className="entrada"
          data-variable={variable}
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
