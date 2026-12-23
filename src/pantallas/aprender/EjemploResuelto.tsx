import type { IdSubprueba } from '../../contenido/tipos'
import type { DatosDelCaso } from '../../practica/tipos'
import { CodigosDelCaso } from '../estudio/CodigosDelCaso'
import { montar } from '../subpruebas'

function Presentacion({ caso: { persona, situaciones } }: { caso: DatosDelCaso }) {
  const { nombre, edad, nota } = persona
  return (
    <div>
      <p>
        <strong>
          {nombre}, {edad} años.
        </strong>{' '}
        {nota} <span className="etiqueta">Ejemplo simulado</span>
      </p>
      <p className="menor secundario">{situaciones.join(' · ')}</p>
    </div>
  )
}

/** Una aplicación ya registrada y calificada. Las cifras las calcula el motor. */
export function EjemploResuelto({ subprueba, caso: id }: { subprueba: IdSubprueba; caso: string }) {
  const montaje = montar(subprueba, id)
  if (!montaje) return null
  const { caso, pasos, dibujar, puntuaciones, mesaEnFicha } = montaje
  const { mesa, hoja } = dibujar({ paso: pasos.length - 1, anotado: 'todo' })
  return (
    <>
      <Presentacion caso={caso} />
      {mesaEnFicha && mesa}
      {hoja}
      <CodigosDelCaso persona={caso.persona} filas={puntuaciones} />
    </>
  )
}
