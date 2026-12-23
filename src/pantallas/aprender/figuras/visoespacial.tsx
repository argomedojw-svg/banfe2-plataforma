import { SECUENCIAS_VISOESPACIALES } from '../../../motor'
import { HOJA_SIN_ENSAYOS } from '../../../practica/ensayos'
import { TablasDeEnsayos } from '../../subpruebas/TablaDeEnsayos'
import { nivelDelProtocolo } from '../../subpruebas/visoespacial'

const EJEMPLO = {
  '1-1': ['casa', 'martillo', 'pantalón', 'cinturón'],
  '1-2': ['casa', 'pantalón', 'martillo', 'cinturón'],
}

export const FIGURAS_DE_VISOESPACIAL = {
  secuencias: () => (
    <dl className="pares">
      {Object.entries(SECUENCIAS_VISOESPACIALES).map(([nivel, figuras]) => (
        <div key={nivel}>
          <dt>Nivel {nivel}</dt>
          <dd>{figuras.join(' · ')}</dd>
        </div>
      ))}
    </dl>
  ),
  'visoespacial-ejemplo': () => (
    <TablasDeEnsayos
      grupos={[nivelDelProtocolo(1)]}
      hoja={{ ...HOJA_SIN_ENSAYOS, ensayos: EJEMPLO }}
      ajeno=""
    />
  ),
}
