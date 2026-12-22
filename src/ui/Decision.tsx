import { useEffect, useRef, useState, type FormEvent } from 'react'
import { nombrarPuntuacion } from '../contenido/subpruebas'
import {
  estaTomada,
  esVariable,
  NOMBRE_COLUMNA,
  NOMBRE_ORIGEN,
  type Columna,
  type DecisionPendiente,
  type DecisionTomada,
  type Eleccion,
  type Variable,
} from '../motor'
import { enumerar } from './textos'

type Clase = DecisionPendiente['clase']

const nombrar = (puntuacion: Variable | Columna) =>
  esVariable(puntuacion) ? nombrarPuntuacion(puntuacion) : NOMBRE_COLUMNA[puntuacion]

function titular({ clase, puntuaciones, valor }: DecisionPendiente): string {
  const nombres = enumerar(puntuaciones.map(nombrar))
  if (clase === 'redondeo') return `0.5 exacto en ${nombres}`
  return clase === 'perfil' ? `${nombres}: ${valor}, en el perfil` : `${nombres}: ${valor}`
}

const EN_BLANCO: Record<Clase, string> = {
  codigo: 'Dejarla sin código',
  normalizada: 'Dejarla sin normalizada',
  perfil: 'No ubicarla en el perfil',
  redondeo: '',
}

function escribirEleccion(clase: Clase, eleccion: Eleccion): string {
  if (eleccion === 'sin-valor') return EN_BLANCO[clase]
  if (eleccion === 'fuera-de-tabla') return 'Fuera de la tabla'
  if (eleccion === 'sube') return 'Sube'
  if (eleccion === 'baja') return 'Baja'
  if (clase === 'codigo') return `Código ${eleccion}`
  return clase === 'perfil' ? `Nivel ${eleccion}` : `${eleccion}`
}

function Opciones({
  decision,
  alElegir,
}: {
  decision: DecisionPendiente
  alElegir: (eleccion: Eleccion) => void
}) {
  const { id, clase, opciones, admite } = decision
  const [escrito, setEscrito] = useState('')
  const otro = Number(escrito)
  const sirve =
    admite !== null &&
    escrito.trim() !== '' &&
    Number.isInteger(otro) &&
    otro >= admite.min &&
    otro <= admite.max

  function usarOtro(evento: FormEvent): void {
    evento.preventDefault()
    if (sirve) alElegir(otro)
  }

  const codigos =
    clase === 'codigo'
      ? [1, 2, 3, 4, 5].filter((n) => !opciones.some(({ eleccion }) => eleccion === n))
      : []

  return (
    <div className="opciones">
      {opciones.length > 0 && (
        <div className="botones">
          {opciones.map(({ eleccion, impresa, propuesta }) => (
            <button
              key={eleccion}
              type="button"
              className="boton"
              onClick={() => alElegir(eleccion)}
            >
              {escribirEleccion(clase, eleccion)}
              {(impresa || propuesta) && (
                <small>
                  {impresa && propuesta ? 'impreso y propuesto' : impresa ? 'impreso' : 'propuesto'}
                </small>
              )}
            </button>
          ))}
        </div>
      )}
      {codigos.length > 0 && (
        <div className="botones" role="group" aria-label="Otro código, a tu criterio">
          <span className="menor secundario">A tu criterio:</span>
          {codigos.map((codigo) => (
            <button
              key={codigo}
              type="button"
              className="boton boton-chico"
              aria-label={`Código ${codigo}`}
              onClick={() => alElegir(codigo)}
            >
              {codigo}
            </button>
          ))}
        </div>
      )}
      {admite && clase !== 'codigo' && (
        <form className="botones" onSubmit={usarOtro}>
          <label className="menor secundario" htmlFor={`otro-${id}`}>
            A tu criterio, de {admite.min} a {admite.max}:
          </label>
          <input
            id={`otro-${id}`}
            className="entrada otro-valor"
            inputMode="numeric"
            autoComplete="off"
            value={escrito}
            onChange={({ target }) => setEscrito(target.value)}
          />
          <button type="submit" className="boton boton-chico" disabled={!sirve}>
            Usar
          </button>
        </form>
      )}
      {admite && (
        <div>
          <button
            type="button"
            className="boton boton-discreto"
            onClick={() => alElegir('sin-valor')}
          >
            {EN_BLANCO[clase]}
          </button>
        </div>
      )}
    </div>
  )
}

/** Una duda que el material no resuelve: lo impreso, lo propuesto y el motivo. Decide el usuario. */
export function Decision({
  decision,
  alElegir,
}: {
  decision: DecisionPendiente | DecisionTomada
  /** `null` como elección la borra. Sin esta función, la decisión solo se lee. */
  alElegir: ((eleccion: Eleccion | null) => void) | null
}) {
  const { clase, impreso, propuesto, motivo, tabla } = decision
  const tomada = estaTomada(decision) ? decision : null
  const bloque = useRef<HTMLDivElement>(null)
  const recienCambiada = useRef(false)
  const hayEleccion = tomada !== null

  // Al elegir desaparecen los botones; sin esto el teclado perdería su sitio.
  useEffect(() => {
    if (recienCambiada.current) bloque.current?.focus()
    recienCambiada.current = false
  }, [hayEleccion])

  function cambiar(eleccion: Eleccion | null): void {
    recienCambiada.current = true
    alElegir?.(eleccion)
  }

  return (
    <div
      ref={bloque}
      className={`decision ${tomada ? 'decision-tomada' : 'decision-pendiente'}`}
      tabIndex={-1}
      role="group"
      aria-label={`${tomada ? 'Decidiste' : 'Falta tu decisión'}: ${titular(decision)}`}
    >
      <p className="decision-titulo">
        {tomada ? (
          <>
            <strong>Decidiste:</strong>{' '}
            <span className="anotado">{escribirEleccion(clase, tomada.eleccion)}</span>
            {clase !== 'redondeo' && tomada.origen !== 'sin valor' && (
              <> ({NOMBRE_ORIGEN[tomada.origen]})</>
            )}
          </>
        ) : (
          <strong className="rotulo-errata">Falta tu decisión</strong>
        )}
        <span>{titular(decision)}</span>
      </p>
      <dl className="lecturas">
        {clase !== 'redondeo' && (
          <>
            <dt>Impreso</dt>
            <dd>{impreso}</dd>
            <dt>Propuesto</dt>
            <dd>{propuesto ?? 'Sin corrección propuesta'}</dd>
          </>
        )}
        <dt>Motivo</dt>
        <dd>{motivo}</dd>
      </dl>
      {tabla && <p className="nota">{tabla}</p>}
      {alElegir && !tomada && <Opciones decision={decision} alElegir={cambiar} />}
      {alElegir && tomada && (
        <div>
          <button type="button" className="boton boton-discreto" onClick={() => cambiar(null)}>
            Cambiar la decisión
          </button>
        </div>
      )}
    </div>
  )
}
