import { calificarJuego, type BloqueDePuntos, type PorBloque } from '../../../motor'
import { MESA_PUESTA } from '../../../practica/juego/guion'
import {
  CASILLAS_DE_JUEGO,
  CuentasDeJuego,
  TablaDeJuego,
  TableroDeJuego,
} from '../../subpruebas/juego'
import { PieDeHoja } from '../../subpruebas/PieDeHoja'

/** El ejemplo de anotación del capítulo 4: «3C» es una carta del bloque 3 que trajo castigo. */
const ANOTADAS = '1 2 5 3C 4 1 1 2 3C 4 4C'
  .split(' ')
  .map((una) => ({ bloque: Number(una[0]) as BloqueDePuntos, castigo: una.endsWith('C') }))

const CARTAS: PorBloque = [6, 3, 2, 7, 7]
const CASTIGOS: PorBloque = [1, 1, 1, 2, 3]

function totalesDelManual() {
  const cuentas = calificarJuego(CARTAS, CASTIGOS)
  return {
    ...Object.fromEntries(CARTAS.map((cuantas, i) => [`cartas-${i + 1}`, cuantas])),
    ...Object.fromEntries(CASTIGOS.map((cuantos, i) => [`castigos-${i + 1}`, cuantos])),
    cartas: cuentas.cartas,
    puntos: cuentas.puntosGanados,
    castigos: cuentas.puntosDeCastigo,
    total: cuentas.puntuacionTotal,
    riesgo: cuentas.porcentajeDeRiesgo,
  }
}

export const FIGURAS_DE_JUEGO = {
  'juego-mesa': () => (
    <div className="figura-de-juego">
      <TableroDeJuego mesa={MESA_PUESTA} />
    </div>
  ),
  'juego-registro': () => <TablaDeJuego casillas={ANOTADAS} cuantas={27} />,
  'juego-calificacion': () => {
    const totales = totalesDelManual()
    return (
      <div className="hoja">
        <CuentasDeJuego totales={totales} conProductos />
        <PieDeHoja casillas={CASILLAS_DE_JUEGO} totales={totales} />
      </div>
    )
  },
}
