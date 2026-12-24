import { tiempoAlCortar } from '../../../detalle/cambios'
import { conCasilla } from '../../../detalle/casillas'
import { TORRE_EN_BLANCO, type TareaDeHanoiAnotada } from '../../../detalle/hojas'
import { limiteDeTiempo, type DiscosDeHanoi } from '../../../motor'
import { FILAS_DE_RAYAS } from '../../../practica/hanoi/hoja'
import { MINIMO_IMPRESO, Palotes } from '../../subpruebas/hanoi'
import { PieDeHoja } from '../../subpruebas/PieDeHoja'
import { Conteo, CortePorTiempo, type PropsDeHoja } from './piezas'

function Tarea({
  discos,
  tarea,
  cerrada,
  limite,
  alCambiar,
}: {
  discos: DiscosDeHanoi
  tarea: TareaDeHanoiAnotada
  cerrada: boolean
  limite: number | null
  alCambiar: (cambio: Partial<TareaDeHanoiAnotada>) => void
}) {
  const { movimientos, tipo1, tipo2, corte, tiempo } = tarea
  const de = `${discos} discos`
  return (
    <div className="tarea-de-hanoi">
      <p className="titulo-de-lista">
        {de} <small>Mínimo impreso: {MINIMO_IMPRESO[discos]} movimientos</small>
      </p>
      <ul>
        {FILAS_DE_RAYAS.map(([clave, nombre]) => (
          <li key={clave}>
            {cerrada ? (
              <div className="fila-de-rayas">
                {nombre} <Palotes cuantos={tarea[clave]} />
              </div>
            ) : (
              <button
                type="button"
                className="fila-de-rayas"
                onClick={() => alCambiar({ [clave]: tarea[clave] + 1 })}
              >
                <span>
                  {nombre}
                  <span className="solo-lector">, {de}: sumar uno</span>
                </span>
                <Palotes cuantos={tarea[clave]} />
              </button>
            )}
            <Conteo
              rotulo={`${nombre}, ${de}`}
              valor={tarea[clave]}
              alCambiar={(valor) => alCambiar({ [clave]: valor })}
            />
          </li>
        ))}
      </ul>
      <PieDeHoja
        rotulo={de}
        casillas={[['errores', 'Total de errores']]}
        totales={movimientos + tipo1 + tipo2 === 0 ? {} : { errores: tipo1 + tipo2 }}
      />
      <CortePorTiempo
        de={de}
        corte={corte}
        alCambiar={(nuevo) =>
          alCambiar({ corte: nuevo, tiempo: tiempoAlCortar(nuevo, tiempo, limite) })
        }
      />
    </div>
  )
}

export function Hanoi({ hoja: { tareas }, alAnotar, cerrada, edad, pide }: PropsDeHoja<'hanoi'>) {
  const pedidas = ([3, 4] as const).filter(
    (discos) => pide(`hanoi${discos}_movimientos`) || pide(`hanoi${discos}_tiempo`),
  )
  return (
    <>
      <div className="tareas-de-hanoi">
        {pedidas.map((discos) => (
          <Tarea
            key={discos}
            discos={discos}
            tarea={tareas[discos] ?? TORRE_EN_BLANCO}
            cerrada={cerrada}
            limite={limiteDeTiempo(`hanoi${discos}_tiempo`, edad)}
            alCambiar={(cambio) => {
              const nueva = { ...TORRE_EN_BLANCO, ...tareas[discos], ...cambio }
              const enBlanco = JSON.stringify(nueva) === JSON.stringify(TORRE_EN_BLANCO)
              alAnotar({ tareas: conCasilla(tareas, discos, enBlanco ? null : nueva) })
            }}
          />
        ))}
      </div>
      <p className="nota">
        Pulsa cada fila para sumar uno, o escribe el número. Tipo 1, mover más de un disco a la vez;
        tipo 2, poner uno grande sobre uno pequeño.
      </p>
    </>
  )
}
