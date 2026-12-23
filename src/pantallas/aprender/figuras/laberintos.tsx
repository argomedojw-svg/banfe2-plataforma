import { NUMEROS_DE_LABERINTO } from '../../../contenido/laminas/laberintos'
import { CASOS_DE_LABERINTOS } from '../../../practica/laberintos/casos'
import { Laberinto } from '../../estudio/Laberinto'

/** Los tres registros de Mateo que ilustran las tres columnas. */
function RegistroDeLaberintos() {
  const mateo = CASOS_DE_LABERINTOS.find(({ id }) => id === 'mateo')
  if (!mateo) return null
  const leyendas = {
    1: 'Atraviesa: la línea cruza la pared.',
    2: 'Toca: roza la pared, sin cruzarla.',
    3: 'Sin salida: pasa de la mitad del camino cerrado.',
  }
  const claseDe = { 1: 'atraviesa', 2: 'toca', 3: 'callejon' }
  return (
    <ul className="tres-laberintos">
      {([1, 2, 3] as const).map((numero) => {
        const recorrido = mateo.recorridos[numero - 1]!
        const avance = recorrido.momentos.find(({ clase }) => clase === claseDe[numero])?.avance ?? 0
        return (
          <li key={numero}>
            <Laberinto
              numero={numero}
              trazo={{ puntos: recorrido.puntos, largo: recorrido.largo, avance }}
              senalar
            />
            <p className="menor">{leyendas[numero]}</p>
          </li>
        )
      })}
    </ul>
  )
}

export const FIGURAS_DE_LABERINTOS = {
  laberintos: () => (
    <ul className="cinco-laberintos">
      {NUMEROS_DE_LABERINTO.map((numero) => (
        <li key={numero}>
          <Laberinto numero={numero} />
        </li>
      ))}
    </ul>
  ),
  'laberintos-registro': RegistroDeLaberintos,
}
