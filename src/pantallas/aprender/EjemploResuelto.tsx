import type { IdSubprueba } from '../../contenido/tipos'
import { CASOS_DE_CARTAS } from '../../practica/cartas/casos'
import { elegidasPorDefecto, pieDe, VARIABLES_DE_CARTAS } from '../../practica/cartas/guion'
import { CASOS_DE_LABERINTOS } from '../../practica/laberintos/casos'
import { guionDeLaberintos, VARIABLES_DE_LABERINTOS } from '../../practica/laberintos/guion'
import type { DatosDelCaso } from '../../practica/tipos'
import { CodigosDelCaso } from '../estudio/CodigosDelCaso'
import { HojaDeCartas } from '../estudio/HojaDeCartas'
import { HojaDeLaberintos } from '../estudio/HojaDeLaberintos'
import { filasDeCartas, LaberintosTerminados } from '../estudio/montaje'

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
  if (subprueba === 'laberintos') {
    const caso = CASOS_DE_LABERINTOS.find((uno) => uno.id === id)
    if (!caso) return null
    const { hoja } = guionDeLaberintos(caso).at(-1)!.escena
    return (
      <>
        <Presentacion caso={caso} />
        <LaberintosTerminados caso={caso} />
        <HojaDeLaberintos hoja={hoja} />
        <CodigosDelCaso
          persona={caso.persona}
          filas={VARIABLES_DE_LABERINTOS.map(({ variable, rotulo, total }) => ({
            variable,
            rotulo,
            valores: [hoja.totales[total] ?? 0],
          }))}
        />
      </>
    )
  }
  const caso = CASOS_DE_CARTAS.find((uno) => uno.id === id)
  if (!caso) return null
  const elegidas = elegidasPorDefecto(caso)
  const pie = pieDe(caso, elegidas)
  return (
    <>
      <Presentacion caso={caso} />
      <HojaDeCartas filas={filasDeCartas(caso, elegidas)} pie={pie} />
      <CodigosDelCaso
        persona={caso.persona}
        filas={VARIABLES_DE_CARTAS.map(({ variable, rotulo, casilla }) => ({
          variable,
          rotulo,
          valores: [pie[casilla] ?? 0],
        }))}
      />
    </>
  )
}
