import { SECUENCIAS_VISOESPACIALES, type NivelVisoespacial } from '../../motor'
import { VISOESPACIAL } from '../../practica/visoespacial'
import { LaminaSenalada } from './Lamina1'
import { PieDeHoja } from './PieDeHoja'
import { TablasDeEnsayos, type GrupoDeEnsayos } from './TablaDeEnsayos'
import { crearTaller } from './taller'

const NIVELES: readonly NivelVisoespacial[] = [1, 2, 3, 4]

const CASILLAS = [
  ['sustituciones', 'Sustituciones'],
  ['perseveraciones', 'Perseveraciones'],
  ['orden', 'Errores de orden'],
  ['maxima', 'Secuencia máxima (máx. 4)'],
] as const

export const nivelDelProtocolo = (nivel: NivelVisoespacial): GrupoDeEnsayos => ({
  numero: nivel,
  titulo: `Nivel ${nivel}`,
  filas: SECUENCIAS_VISOESPACIALES[nivel].map((nombre, i) => ({ nombre, impreso: i + 1 })),
  ensayos: 2,
})

export const TALLER_DE_VISOESPACIAL = crearTaller(VISOESPACIAL, {
  Mesa: LaminaSenalada,
  seCierra: true,
  Hoja: ({ hoja, alAnotar, mesa }) => (
    <div className="hoja hoja-visoespacial">
      <TablasDeEnsayos
        grupos={NIVELES.map(nivelDelProtocolo)}
        hoja={hoja}
        alAnotar={alAnotar}
        oido={mesa?.visto ?? []}
        ajeno="Figura que no está en la lista"
      />
      <PieDeHoja casillas={CASILLAS} totales={hoja.totales} />
    </div>
  ),
})
