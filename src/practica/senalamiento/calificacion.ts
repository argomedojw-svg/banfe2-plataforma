import { calificarSenalamiento, LAMINA_1, type Figura } from '../../motor'
import { contar } from '../../ui/textos'
import { enumerarFiguras, estanEnDiagonal } from '../figuras'
import type { Total } from '../reto'

const EN_LA_LAMINA = LAMINA_1.flat().length

/** Los tres conteos de una hoja, cada uno con los errores de cuenta que se reconocen. */
export function totalesDeSenalamiento(senaladas: readonly Figura[]): Total[] {
  const { senalamientos, aciertos, perseveraciones, omisiones } = calificarSenalamiento(senaladas)
  const distintas = new Set(senaladas).size
  const contiguas = senalamientos.filter(({ tipo }) => tipo === 'contigua').length
  const tardias = senalamientos.filter(
    ({ tipo, juntoALaAnterior }) => tipo === 'acierto' && juntoALaAnterior,
  ).length
  const repetidas = [
    ...new Set(
      senalamientos.filter(({ tipo }) => tipo === 'perseveración').map(({ figura }) => figura),
    ),
  ]
  const primerasBuenas = repetidas.filter((figura) =>
    senalamientos.some((uno) => uno.figura === figura && uno.tipo === 'acierto'),
  ).length
  const enDiagonal = senalamientos.filter(
    ({ tipo, figura }, i) => tipo === 'contigua' && estanEnDiagonal(figura, senaladas[i - 1]!),
  ).length
  return [
    {
      clave: 'perseveraciones',
      rotulo: 'Perseveraciones',
      valor: perseveraciones,
      regla: 'senalamiento.perseveracion',
      porque:
        repetidas.length === 0
          ? 'Ninguna figura lleva más de un número.'
          : `Volvió a señalar ${enumerarFiguras(repetidas)}: ${perseveraciones} en total.`,
      trampas: [
        {
          valor: perseveraciones + repetidas.length,
          porque: 'Contaste también la primera vez que señaló esas figuras. Solo cuenta volver.',
        },
      ],
    },
    {
      clave: 'omisiones',
      rotulo: 'Omisiones',
      valor: omisiones,
      regla: 'senalamiento.omisiones',
      porque: `${EN_LA_LAMINA} − ${distintas} figuras distintas = ${omisiones}.`,
      trampas: [
        {
          valor: EN_LA_LAMINA - senaladas.length,
          porque: `Restaste los ${senaladas.length} señalamientos. Las figuras repetidas cuentan una sola vez.`,
        },
      ],
    },
    {
      clave: 'aciertos',
      rotulo: 'Aciertos',
      valor: aciertos,
      regla: 'senalamiento.contigua',
      porque: `${contar(senaladas.length, 'señalamiento', 'señalamientos')} − ${contar(contiguas, 'contiguo', 'contiguos')} entre los 12 primeros − ${contar(perseveraciones, 'repetido', 'repetidos')} = ${aciertos}.`,
      trampas: [
        {
          valor: aciertos + contiguas,
          porque: 'No descontaste las figuras contiguas a la anterior de los 12 primeros.',
        },
        {
          valor: aciertos + enDiagonal,
          porque: 'Te faltó alguna contigua en diagonal: también está junta.',
        },
        {
          valor: aciertos - tardias,
          regla: 'senalamiento.desde-12',
          porque: 'Descontaste también las contiguas posteriores al 12, que sí son aciertos.',
        },
        {
          valor: aciertos - primerasBuenas,
          regla: 'senalamiento.perseveracion',
          porque:
            'Quitaste también la primera vez que señaló las repetidas. El ejemplo del manual la cuenta.',
        },
        {
          valor: senaladas.length,
          porque: 'Ese es el número de señalamientos. Falta quitar los contiguos y los repetidos.',
        },
      ],
    },
  ]
}
