import { useRef, useState, type FormEvent, type ReactNode } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { tienda } from '../../almacen'
import {
  crearEvaluacion,
  normalizarCodigo,
  revisarCodigo,
  type DatosDePersona,
} from '../../almacen/evaluacion'
import { useEvaluacion } from '../../almacen/usar'
import { describirGrupo, edadCumplida, elegirGrupo, tablaA, tablaB } from '../../motor'
import { Carga } from '../../ui/Carga'
import { Pagina } from '../../ui/Pagina'
import { hoy } from '../../ui/textos'
import './evaluaciones.css'

type Campo = 'persona' | 'fecha' | 'nacimiento' | 'edad' | 'escolaridad'
type Escrito = Record<Campo, string>
type Errores = Partial<Record<Campo, string>>

const EDAD_MAXIMA = 120
const ESCOLARIDAD_MAXIMA = 40

function leerAnios(texto: string, maximo: number): number | null {
  const limpio = texto.trim()
  return /^\d{1,3}$/.test(limpio) && Number(limpio) <= maximo ? Number(limpio) : null
}

/** La edad que sale del nacimiento, o por qué no sale. */
function calcularEdad({ nacimiento, fecha }: Escrito): { edad: number } | { error: string } | null {
  if (!nacimiento || !fecha) return null
  try {
    const edad = edadCumplida(nacimiento, fecha)
    return edad > EDAD_MAXIMA ? { error: 'Revisa el año: da una edad imposible' } : { edad }
  } catch (fallo) {
    return { error: fallo instanceof Error ? fallo.message : String(fallo) }
  }
}

function leerFormulario(escrito: Escrito): { datos: DatosDePersona | null; errores: Errores } {
  const errores: Errores = {}
  const persona = normalizarCodigo(escrito.persona)
  const errorDeCodigo = revisarCodigo(persona)
  if (errorDeCodigo) errores.persona = errorDeCodigo

  if (!escrito.fecha) errores.fecha = 'Escribe la fecha de evaluación'
  else if (escrito.fecha > hoy()) errores.fecha = 'La fecha es posterior a hoy'

  const calculada = calcularEdad(escrito)
  if (calculada && 'error' in calculada) errores.nacimiento = calculada.error
  const edad = escrito.nacimiento
    ? calculada && 'edad' in calculada
      ? calculada.edad
      : null
    : leerAnios(escrito.edad, EDAD_MAXIMA)
  if (edad === null && !escrito.nacimiento) errores.edad = 'Escribe la edad en años cumplidos'

  const hayEscolaridad = escrito.escolaridad.trim() !== ''
  const escolaridad = leerAnios(escrito.escolaridad, ESCOLARIDAD_MAXIMA)
  if (hayEscolaridad && escolaridad === null) {
    errores.escolaridad = 'Escribe los años de estudio completos, solo con números'
  } else if (escolaridad !== null && edad !== null && escolaridad > edad) {
    errores.escolaridad = 'No puede haber más años de estudio que de edad'
  }

  const correcto = Object.keys(errores).length === 0 && edad !== null
  return {
    errores,
    datos: correcto
      ? {
          persona,
          fecha: escrito.fecha,
          nacimiento: escrito.nacimiento || null,
          edad,
          escolaridad,
        }
      : null,
  }
}

/** Con qué baremo se calificará, mientras se escriben los datos. */
function GrupoPrevisto({ escrito }: { escrito: Escrito }) {
  const calculada = calcularEdad(escrito)
  const edad = escrito.nacimiento
    ? calculada && 'edad' in calculada
      ? calculada.edad
      : null
    : leerAnios(escrito.edad, EDAD_MAXIMA)
  const seleccion =
    edad === null ? null : elegirGrupo(edad, leerAnios(escrito.escolaridad, ESCOLARIDAD_MAXIMA))
  return (
    <div className="aviso grupo-previsto" role="status">
      <p className="nota">Grupo normativo</p>
      {!seleccion ? (
        <p className="secundario">Sale de la edad y, desde los 16 años, de la escolaridad.</p>
      ) : seleccion.tipo === 'con-baremo' ? (
        <p>
          <strong>{describirGrupo(seleccion.grupo)}</strong>
          <br />
          Tablas {tablaA(seleccion.grupo.id)} y {tablaB(seleccion.grupo.id, 'OM')} del manual
        </p>
      ) : (
        <p>
          <strong>
            {seleccion.tipo === 'falta-escolaridad' ? 'Falta la escolaridad.' : 'Sin baremo.'}
          </strong>{' '}
          {seleccion.motivo}. Puedes registrar, pero no se normaliza.
        </p>
      )}
    </div>
  )
}

function CampoDeTexto({
  nombre,
  rotulo,
  ayuda,
  error,
  children,
}: {
  nombre: Campo
  rotulo: string
  ayuda?: ReactNode
  error: string | undefined
  children: (atributos: {
    id: string
    name: string
    className: string
    'aria-invalid': boolean
    'aria-describedby': string
  }) => ReactNode
}) {
  return (
    <div className="campo">
      <label htmlFor={nombre}>{rotulo}</label>
      {children({
        id: nombre,
        name: nombre,
        className: 'entrada',
        'aria-invalid': error !== undefined,
        'aria-describedby': `${nombre}-ayuda`,
      })}
      <div id={`${nombre}-ayuda`}>
        {error && <p className="mensaje-error">{error}.</p>}
        {ayuda && <p className="nota">{ayuda}</p>}
      </div>
    </div>
  )
}

function Formulario({
  inicial,
  accion,
  cancelar,
  alGuardar,
}: {
  inicial: Escrito
  accion: string
  /** Adónde vuelve quien se arrepiente. */
  cancelar: string
  alGuardar: (datos: DatosDePersona) => void
}) {
  const [escrito, setEscrito] = useState(inicial)
  // Los errores aparecen al intentar guardar; desde entonces se corrigen mientras se escribe.
  const [revisado, setRevisado] = useState(false)
  const formulario = useRef<HTMLFormElement>(null)
  const errores = revisado ? leerFormulario(escrito).errores : {}
  const calculada = calcularEdad(escrito)
  const edadCalculada = calculada && 'edad' in calculada ? calculada.edad : null

  const poner = (campo: Campo) => ({
    value: escrito[campo],
    onChange: ({ target }: { target: HTMLInputElement }) =>
      setEscrito((actual) => ({ ...actual, [campo]: target.value })),
  })

  function guardar(evento: FormEvent): void {
    evento.preventDefault()
    const { datos, errores: hallados } = leerFormulario(escrito)
    if (datos) return alGuardar(datos)
    setRevisado(true)
    const primero = (Object.keys(escrito) as Campo[]).find((campo) => hallados[campo])
    if (primero) formulario.current?.querySelector<HTMLInputElement>(`#${primero}`)?.focus()
  }

  return (
    <form ref={formulario} className="datos" onSubmit={guardar} noValidate>
      <CampoDeTexto
        nombre="persona"
        rotulo="Código de la persona"
        ayuda="Nunca su nombre ni su DNI. Usa el mismo código si la evalúas otra vez."
        error={errores.persona}
      >
        {(atributos) => (
          <input {...atributos} {...poner('persona')} autoComplete="off" placeholder="P-001" />
        )}
      </CampoDeTexto>
      <CampoDeTexto nombre="fecha" rotulo="Fecha de evaluación" error={errores.fecha}>
        {(atributos) => <input {...atributos} {...poner('fecha')} type="date" max={hoy()} />}
      </CampoDeTexto>
      <CampoDeTexto
        nombre="edad"
        rotulo="Edad"
        ayuda={
          escrito.nacimiento
            ? 'Sale de la fecha de nacimiento, a la fecha de evaluación.'
            : 'En años cumplidos a la fecha de evaluación.'
        }
        error={errores.edad}
      >
        {(atributos) => (
          <input
            {...atributos}
            {...poner('edad')}
            {...(escrito.nacimiento && { value: edadCalculada ?? '', readOnly: true })}
            inputMode="numeric"
            autoComplete="off"
          />
        )}
      </CampoDeTexto>
      <CampoDeTexto
        nombre="nacimiento"
        rotulo="Fecha de nacimiento (opcional)"
        ayuda="Solo sirve para calcular la edad. Si la escribes, queda guardada."
        error={errores.nacimiento}
      >
        {(atributos) => (
          <input {...atributos} {...poner('nacimiento')} type="date" max={escrito.fecha} />
        )}
      </CampoDeTexto>
      <CampoDeTexto
        nombre="escolaridad"
        rotulo="Escolaridad"
        ayuda="Años de estudio completos. Hace falta desde los 16 años."
        error={errores.escolaridad}
      >
        {(atributos) => (
          <input
            {...atributos}
            {...poner('escolaridad')}
            inputMode="numeric"
            autoComplete="off"
          />
        )}
      </CampoDeTexto>
      <GrupoPrevisto escrito={escrito} />
      <div className="botones">
        <button type="submit" className="boton boton-principal">
          {accion}
        </button>
        <Link className="boton" to={cancelar}>
          Cancelar
        </Link>
      </div>
    </form>
  )
}

/** Al crearla se sigue por donde se vino: registrar una ya aplicada o aplicarla ahora. */
export function NuevaEvaluacion({ para = 'registrar' }: { para?: 'registrar' | 'aplicar' }) {
  const navegar = useNavigate()

  function crear(datos: DatosDePersona): void {
    const evaluacion = crearEvaluacion(datos)
    tienda.agregar(evaluacion)
    // Pide al navegador que no borre el almacén si le falta espacio.
    void navigator.storage?.persist?.()
    const destino = para === 'aplicar' ? '/aplicar' : '/evaluaciones'
    void navegar(`${destino}/${evaluacion.id}`, { replace: true })
  }

  return (
    <Pagina titulo="Nueva evaluación">
      <Formulario
        inicial={{ persona: '', fecha: hoy(), edad: '', nacimiento: '', escolaridad: '' }}
        accion={para === 'aplicar' ? 'Crear y aplicar' : 'Crear y registrar'}
        cancelar={para === 'aplicar' ? '/aplicar' : '/evaluaciones'}
        alGuardar={crear}
      />
    </Pagina>
  )
}

export function DatosDeEvaluacion() {
  const { id = '' } = useParams()
  const navegar = useNavigate()
  const edicion = useEvaluacion(id)
  if (typeof edicion === 'string' || 'fallo' in edicion) return <Carga carga={edicion} />
  const { evaluacion, clase, cambiar } = edicion
  const { persona, fecha, nacimiento, edad, escolaridad, cierre } = evaluacion
  const volver = `/evaluaciones/${id}`

  if (cierre || clase !== 'real') {
    return (
      <Pagina titulo={`Datos de ${persona}`}>
        <p>
          {clase === 'real'
            ? 'La evaluación está cerrada. Reábrela para cambiar sus datos.'
            : clase === 'ejemplo'
              ? 'Los datos del caso del manual no se cambian.'
              : 'Los datos de una persona ficticia no se cambian.'}
        </p>
        <p className="botones enlaces">
          <Link className="boton" to={volver}>
            Volver al registro
          </Link>
        </p>
      </Pagina>
    )
  }
  return (
    <Pagina titulo={`Datos de ${persona}`}>
      <Formulario
        inicial={{
          persona,
          fecha,
          edad: `${edad}`,
          nacimiento: nacimiento ?? '',
          escolaridad: escolaridad === null ? '' : `${escolaridad}`,
        }}
        accion="Guardar los datos"
        cancelar={volver}
        alGuardar={(datos) => {
          cambiar(datos)
          void navegar(volver, { replace: true })
        }}
      />
    </Pagina>
  )
}
