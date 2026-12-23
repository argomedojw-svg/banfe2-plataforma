import { CITAS, type IdCita } from '../../contenido/citas'
import { SILENCIOS } from '../../contenido/silencios'
import {
  escribirFuente,
  NOTA_DIDACTICA,
  type Fuente,
  type IdSilencio,
} from '../../contenido/tipos'
import { SinPartir } from '../../ui/SinPartir'
import { conMinuscula } from '../../ui/textos'

export function DeDonde({ fuente }: { fuente: Fuente | typeof NOTA_DIDACTICA }) {
  return (
    <p className="nota">
      <SinPartir>{fuente === NOTA_DIDACTICA ? fuente : escribirFuente(fuente)}</SinPartir>
    </p>
  )
}

/** Lo que hace el evaluador mientras habla, o la otra versión de la frase: «(o del 100)». */
const ACOTACION = /(\((?:se |señal|indic|o )[^)]*\))/

/** Texto del manual. En lo que se dice en voz alta se apartan las acotaciones, que no se leen. */
export function Literal({ cita, enVozAlta = false }: { cita: IdCita; enVozAlta?: boolean }) {
  const { texto } = CITAS[cita]
  const partes = enVozAlta ? texto.split(ACOTACION) : [texto]
  return (
    <>
      «
      {partes.map((parte, i) =>
        i % 2 === 1 ? (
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

/** Cómo salir del paso cuando el manual calla. No viene de él, y se dice. */
export function NotaDelHueco({ silencio }: { silencio: IdSilencio }) {
  return (
    <details className="nota-plegada">
      <summary>Ver la nota didáctica</summary>
      <p>{SILENCIOS[silencio].nota}</p>
    </details>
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
  const { situacion, aqui } = SILENCIOS[silencio]
  return (
    <div className="hueco">
      {!sinRotulo && <p className="rotulo-de-bloque">El manual no lo indica</p>}
      <p>
        <SinPartir>{situacion}</SinPartir>
      </p>
      <p className="menor secundario">En esta aplicación: {conMinuscula(aqui)}</p>
      <NotaDelHueco silencio={silencio} />
    </div>
  )
}
