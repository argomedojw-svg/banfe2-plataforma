import { buscarCaso } from '../../../practica/casos'
import { HOJA_DE_SERIE } from '../../../practica/series/hoja'
import { SUMA } from '../../../practica/suma'
import { HojaDeSeries } from '../../subpruebas/series'

/** El ejemplo del capítulo 4, con los totales que imprime. Solo trae la tarea B. */
const EJEMPLO_DEL_MANUAL = {
  ...HOJA_DE_SERIE,
  anotadas: { resta100: [93, 86, 79, 72, 65, 58, 51, 45, 37, 30, 23, 16, 9, 2] },
  revisadas: ['resta100'],
  totales: { 'resta100-aciertos': 12, 'resta100-errores': 2, 'resta100-tiempo': 65 },
} as const

/** El manual no trae ningún ejemplo de la suma: se toma el de la ficha. */
function hojaDeRenata() {
  const { hoja } = SUMA.guion(buscarCaso(SUMA.casos, 'renata')).at(-1)!.escena
  return { ...hoja, revisadas: ['suma'] as const }
}

export const FIGURAS_DE_SERIES = {
  'resta-hoja': () => <HojaDeSeries series={['resta40', 'resta100']} hoja={HOJA_DE_SERIE} />,
  'resta-ejemplo': () => <HojaDeSeries series={['resta100']} hoja={EJEMPLO_DEL_MANUAL} />,
  'suma-hoja': () => <HojaDeSeries series={['suma']} hoja={HOJA_DE_SERIE} />,
  'suma-ejemplo': () => (
    <>
      <p>
        <span className="etiqueta">Ejemplo simulado</span>
      </p>
      <HojaDeSeries series={['suma']} hoja={hojaDeRenata()} />
    </>
  ),
}
