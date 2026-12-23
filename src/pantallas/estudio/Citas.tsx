import { CITAS, type IdCita } from '../../contenido/citas'
import { SILENCIOS } from '../../contenido/silencios'
import { escribirFuente, type Fuente, type IdSilencio } from '../../contenido/tipos'
import { estudio, useEstudio } from '../../estudio'

export function DeDonde({ fuente }: { fuente: Fuente }) {
  return <p className="nota">{escribirFuente(fuente)}</p>
}

/**
 * Texto del manual. En lo que se dice en voz alta, lo que va entre paréntesis no se lee: es lo
 * que hace el evaluador mientras habla.
 */
export function Literal({ cita, enVozAlta = false }: { cita: IdCita; enVozAlta?: boolean }) {
  const { texto } = CITAS[cita]
  const partes = enVozAlta ? texto.split(/(\([^)]*\))/) : [texto]
  return (
    <>
      «
      {partes.map((parte, i) =>
        enVozAlta && parte.startsWith('(') ? (
          <span key={i} className="acotacion">
            {parte}
          </span>
        ) : (
          parte
        ),
      )}
      »
    </>
  )
}

/** La fuente a la vista y el texto del manual a un clic. */
export function CitaPlegada({ cita }: { cita: IdCita }) {
  return (
    <details className="cita-plegada">
      <summary>{escribirFuente(CITAS[cita].fuente)}</summary>
      <p>
        <Literal cita={cita} />
      </p>
    </details>
  )
}

export function PedirNota({ silencio }: { silencio: IdSilencio }) {
  const pedida = useEstudio().pedidas.includes(silencio)
  return (
    <button
      type="button"
      className="boton boton-discreto"
      aria-pressed={pedida}
      onClick={() => estudio.pedirNota(silencio, !pedida)}
    >
      {pedida ? 'Nota didáctica pedida' : 'Quiero una nota didáctica'}
    </button>
  )
}

/** Algo que el manual no resuelve, dicho como tal. */
export function Hueco({
  silencio,
  sinRotulo = false,
}: {
  silencio: IdSilencio
  /** Donde el título de la pantalla ya lo dice. */
  sinRotulo?: boolean
}) {
  const { situacion, mientras } = SILENCIOS[silencio]
  return (
    <div className="hueco">
      {!sinRotulo && <p className="rotulo-de-bloque">El manual no lo indica</p>}
      <p>{situacion}</p>
      <p className="menor secundario">Mientras tanto: {minuscula(mientras)}</p>
      <PedirNota silencio={silencio} />
    </div>
  )
}

const minuscula = (texto: string) => texto.charAt(0).toLowerCase() + texto.slice(1)
