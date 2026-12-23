import { sonContiguas, type Figura } from '../../../motor'
import { Lamina1, LaminaNumerada } from '../../subpruebas/Lamina1'

/** El ejemplo del capítulo 4, en el orden en que señaló. */
const EJEMPLO_DEL_MANUAL: readonly Figura[] = [
  'ardilla', 'bicicleta', 'pez', 'plátano', 'hacha', 'mano', 'caballo', 'manzana',
  'estufa', 'jarra', 'chamarra', 'guitarra', 'cinturón', 'foco', 'estufa', 'manzana',
]

export const FIGURAS_DE_SENALAMIENTO = {
  'lamina-1': () => <Lamina1 />,
  'senalamiento-ejemplo': () => <LaminaNumerada senaladas={EJEMPLO_DEL_MANUAL} />,
  contiguas: () => (
    <div className="contiguas">
      <Lamina1
        sobre={(figura) => {
          if (figura === 'hormiga') return <span className="dedo" />
          return sonContiguas('hormiga', figura) ? <span className="es-contigua" /> : null
        }}
      />
    </div>
  ),
}
