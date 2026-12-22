import { useId, useRef, useState, type FormEvent } from 'react'
import { tienda } from '../../almacen'
import { ClaveIncorrecta } from '../../almacen/cifrado'
import {
  abrirCopia,
  escribirCopia,
  leerArchivo,
  planearImportacion,
  resolverImportacion,
  type Archivo,
  type Criterio,
} from '../../almacen/copia'
import type { EvaluacionGuardada } from '../../almacen/evaluacion'
import { sinCopiar } from '../../almacen/tienda'
import { useTienda } from '../../almacen/usar'
import { contar, escribirMomento } from '../../ui/textos'

const describir = (fallo: unknown): string =>
  fallo instanceof Error ? fallo.message : String(fallo)

function descargar(nombre: string, texto: string): void {
  const enlace = document.createElement('a')
  enlace.href = URL.createObjectURL(new Blob([texto], { type: 'application/json' }))
  enlace.download = nombre
  enlace.click()
  // Un respiro: algunos navegadores leen la dirección después del clic.
  setTimeout(() => URL.revokeObjectURL(enlace.href), 10_000)
}

function CampoDeClave({
  rotulo,
  clave,
  alEscribir,
  nueva = false,
  error = null,
}: {
  rotulo: string
  clave: string
  alEscribir: (clave: string) => void
  nueva?: boolean
  error?: string | null
}) {
  const id = useId()
  return (
    <div className="campo">
      <label htmlFor={id}>{rotulo}</label>
      <input
        id={id}
        className="entrada"
        type="password"
        autoComplete={nueva ? 'new-password' : 'off'}
        value={clave}
        aria-invalid={error !== null}
        aria-describedby={error ? `${id}-error` : undefined}
        onChange={({ target }) => alEscribir(target.value)}
      />
      {error && (
        <p id={`${id}-error`} className="mensaje-error" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

const LARGO_MINIMO = 8

export function HacerCopia() {
  const estado = useTienda()
  const { evaluaciones, copia } = estado
  const [cifrar, setCifrar] = useState(false)
  const [clave, setClave] = useState('')
  const [repetida, setRepetida] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState<string | null>(null)
  const [ocupada, setOcupada] = useState(false)
  const pendientes = sinCopiar(estado).length
  const ultima =
    copia.fecha === null
      ? 'Todavía no has hecho ninguna.'
      : `La última es del ${escribirMomento(copia.fecha)}` +
        (pendientes === 0
          ? ' y lo incluye todo.'
          : `; desde entonces ${contar(pendientes, 'cambió', 'cambiaron')}.`)

  async function hacer(evento: FormEvent): Promise<void> {
    evento.preventDefault()
    setAviso(null)
    if (cifrar && clave.length < LARGO_MINIMO) {
      return setError(`Usa al menos ${LARGO_MINIMO} caracteres. Una frase es más fácil de recordar.`)
    }
    if (cifrar && clave !== repetida) return setError('Las dos contraseñas no coinciden.')
    setError(null)
    setOcupada(true)
    try {
      const { nombre, texto, creada } = await escribirCopia(evaluaciones, cifrar ? clave : null)
      descargar(nombre, texto)
      await tienda.anotarCopia(creada, evaluaciones)
      setClave('')
      setRepetida('')
      setAviso(`Se descargó ${nombre}. Comprueba que está en tu carpeta de descargas.`)
    } catch (fallo) {
      setError(`No se pudo hacer la copia: ${describir(fallo)}`)
    } finally {
      setOcupada(false)
    }
  }

  return (
    <form className="copia" onSubmit={(evento) => void hacer(evento)}>
      <h3>Hacer una copia</h3>
      <p className="menor">
        {evaluaciones.length === 0
          ? 'Todavía no hay evaluaciones que copiar.'
          : `Un archivo con ${contar(evaluaciones.length, 'evaluación', 'evaluaciones')}. ${ultima}`}
      </p>
      <label className="casilla">
        <input
          type="checkbox"
          checked={cifrar}
          onChange={({ target }) => {
            setCifrar(target.checked)
            setError(null)
          }}
        />
        Cifrar con contraseña
      </label>
      {cifrar && (
        <>
          <CampoDeClave rotulo="Contraseña" clave={clave} alEscribir={setClave} nueva />
          <CampoDeClave
            rotulo="Repítela"
            clave={repetida}
            alEscribir={setRepetida}
            nueva
            error={error}
          />
          <p className="nota">
            Nadie puede recuperarla: si la olvidas, el archivo no se abre más. Guárdala en tu gestor
            de contraseñas.
          </p>
        </>
      )}
      {!cifrar && error && (
        <p className="mensaje-error" role="alert">
          {error}
        </p>
      )}
      <div>
        <button
          type="submit"
          className="boton"
          disabled={ocupada || evaluaciones.length === 0}
        >
          {ocupada ? 'Preparando…' : 'Descargar la copia'}
        </button>
      </div>
      <p className="menor" role="status">
        {aviso}
      </p>
    </form>
  )
}

const CRITERIOS: readonly { criterio: Criterio; rotulo: string }[] = [
  { criterio: 'reciente', rotulo: 'La que se cambió más tarde' },
  { criterio: 'copia', rotulo: 'La de la copia' },
  { criterio: 'navegador', rotulo: 'La de este navegador' },
]

function Plan({
  creada,
  contenido,
  alTerminar,
}: {
  creada: string
  contenido: readonly EvaluacionGuardada[]
  alTerminar: (mensaje: string) => void
}) {
  const { evaluaciones } = useTienda()
  const [criterio, setCriterio] = useState<Criterio>('reciente')
  const [error, setError] = useState<string | null>(null)
  const plan = planearImportacion(contenido, evaluaciones)
  const porEscribir = resolverImportacion(plan, criterio)

  async function importar(): Promise<void> {
    try {
      await tienda.importar(porEscribir, { creada, contenido })
      alTerminar(
        `Listo: ${contar(porEscribir.length, 'evaluación importada', 'evaluaciones importadas')}.`,
      )
    } catch (fallo) {
      setError(`No se importó ninguna: ${describir(fallo)}`)
    }
  }

  return (
    <div className="aviso">
      <p>
        <strong>Copia del {escribirMomento(creada)}.</strong> Trae{' '}
        {contar(contenido.length, 'evaluación', 'evaluaciones')}.
      </p>
      <ul className="recuento menor">
        <li>{contar(plan.nuevas.length, 'nueva', 'nuevas')} en este navegador</li>
        <li>{contar(plan.iguales.length, 'igual', 'iguales')} a la que ya tienes</li>
        <li>{contar(plan.distintas.length, 'distinta', 'distintas')} de la que ya tienes</li>
      </ul>
      {plan.distintas.length > 0 && (
        <fieldset className="alternativas alternativas-en-columna">
          <legend className="menor">
            Para {plan.distintas.map(({ copia }) => copia.persona).join(', ')}, quedarme con:
          </legend>
          {CRITERIOS.map((opcion) => (
            <label key={opcion.criterio}>
              <input
                type="radio"
                name="criterio"
                checked={criterio === opcion.criterio}
                onChange={() => setCriterio(opcion.criterio)}
              />
              {opcion.rotulo}
            </label>
          ))}
          <p className="nota">La otra versión se pierde.</p>
        </fieldset>
      )}
      {error && (
        <p className="mensaje-error" role="alert">
          {error}
        </p>
      )}
      <div className="botones">
        {porEscribir.length > 0 ? (
          <button type="button" className="boton" onClick={() => void importar()}>
            Importar {contar(porEscribir.length, 'evaluación', 'evaluaciones')}
          </button>
        ) : (
          <p>No hay nada que importar.</p>
        )}
        <button type="button" className="boton boton-discreto" onClick={() => alTerminar('')}>
          Cancelar
        </button>
      </div>
    </div>
  )
}

type Paso =
  | { tipo: 'elegir' }
  | { tipo: 'clave'; archivo: Archivo }
  | { tipo: 'plan'; creada: string; contenido: EvaluacionGuardada[] }

export function RestaurarCopia() {
  const [paso, setPaso] = useState<Paso>({ tipo: 'elegir' })
  const [clave, setClave] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [aviso, setAviso] = useState('')
  const [ocupada, setOcupada] = useState(false)
  const selector = useRef<HTMLInputElement>(null)

  function terminar(mensaje: string): void {
    setPaso({ tipo: 'elegir' })
    setClave('')
    setError(null)
    setAviso(mensaje)
    // El mismo archivo se puede elegir otra vez.
    if (selector.current) selector.current.value = ''
  }

  async function abrir(archivo: Archivo, conClave: string | null): Promise<void> {
    setOcupada(true)
    setError(null)
    try {
      const contenido = await abrirCopia(archivo, conClave)
      setPaso({ tipo: 'plan', creada: archivo.creada, contenido })
    } catch (fallo) {
      setError(
        fallo instanceof ClaveIncorrecta ? 'La contraseña no es la de este archivo.' : describir(fallo),
      )
    } finally {
      setOcupada(false)
    }
  }

  async function elegir(elegido: File | undefined): Promise<void> {
    if (!elegido) return
    setAviso('')
    setClave('')
    setPaso({ tipo: 'elegir' })
    try {
      const archivo = leerArchivo(await elegido.text())
      if (archivo.cifrado) {
        setError(null)
        setPaso({ tipo: 'clave', archivo })
      } else {
        await abrir(archivo, null)
      }
    } catch (fallo) {
      setError(describir(fallo))
    }
  }

  return (
    <div className="copia">
      <h3>Restaurar una copia</h3>
      <p className="menor">
        Elige el archivo. Antes de escribir nada verás qué trae y decidirás qué se queda.
      </p>
      <div className="campo">
        <label htmlFor="archivo-de-copia">Archivo de copia</label>
        <input
          ref={selector}
          id="archivo-de-copia"
          className="archivo"
          type="file"
          accept=".json,application/json"
          onChange={({ target }) => void elegir(target.files?.[0])}
        />
      </div>
      {paso.tipo === 'clave' && (
        <form
          className="copia"
          onSubmit={(evento) => {
            evento.preventDefault()
            void abrir(paso.archivo, clave)
          }}
        >
          <CampoDeClave
            rotulo="Contraseña de esta copia"
            clave={clave}
            alEscribir={setClave}
            error={error}
          />
          <div>
            <button type="submit" className="boton" disabled={ocupada || clave === ''}>
              {ocupada ? 'Abriendo…' : 'Abrir la copia'}
            </button>
          </div>
        </form>
      )}
      {paso.tipo !== 'clave' && error && (
        <p className="mensaje-error" role="alert">
          {error}
        </p>
      )}
      {paso.tipo === 'plan' && <Plan {...paso} alTerminar={terminar} />}
      <p className="menor" role="status">
        {aviso}
      </p>
    </div>
  )
}
