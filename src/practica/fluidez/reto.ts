import { LIMITE_DE_FLUIDEZ } from '../../motor'
import type { IdRegla } from '../../contenido/reglas'
import type { Momento, Reto } from '../reto'
import type { Cotejo } from '../tipos'
import { SILENCIO, type MesaDeVoz } from '../voz'
import { palabrasDe, type CasoDeFluidez, type PalabraOida } from './casos'
import {
  lineasDe,
  oidasHasta,
  totalesDeFluidez,
  type HojaDeFluidez,
  type MarcaDeFluidez,
} from './hoja'

const APLICACION: Momento = {
  tipo: 'acto',
  donde: 'Aplicación',
  antes:
    'Di la consigna en voz alta, de memoria: al final podrás compararla. Con «Comience», pon en marcha el cronómetro. La aplicación escribe lo que oigas dentro del minuto; tú marcas lo que no sea un acierto.',
  empezar: 'Comience',
  // Aunque se quede en silencio, nadie avisa que terminó: hay que mirar el reloj.
  termina: null,
  reloj: {
    limite: LIMITE_DE_FLUIDEZ,
    casilla: null,
    reglas: { limite: 'fluidez.limite', tiempo: 'fluidez.limite' },
  },
}

const NOMBRE: Record<MarcaDeFluidez, string> = {
  perseveración: 'Perseveración',
  intrusión: 'Intrusión',
  'sin regla': 'No cuenta',
}
const nombrar = (marca: MarcaDeFluidez | null) => (marca === null ? 'Acierto' : NOMBRE[marca])

function cotejarPalabra(
  cotejo: Cotejo,
  { dicha, verbo }: PalabraOida,
  correcta: MarcaDeFluidez | null,
  suya: MarcaDeFluidez | null,
  donde: string,
): void {
  // Un verbo conjugado desde los 10 años: el manual no lo clasifica, vale lo que se decida.
  if (correcta === 'sin regla') return
  const enInfinitivo = dicha === verbo
  // Dejar sin marca un verbo corriente no demuestra nada.
  if (correcta === null && suya === null && enInfinitivo) return
  const explicar = (): { regla: IdRegla; porque: string } => {
    if (correcta === 'intrusión') {
      return { regla: 'fluidez.intrusiones', porque: `«${dicha}» no es un verbo.` }
    }
    if (correcta === 'perseveración') {
      return { regla: 'fluidez.perseveraciones', porque: `Ya había dicho «${verbo}».` }
    }
    if (suya === 'perseveración') {
      return {
        regla: 'fluidez.perseveraciones',
        porque: 'Es la primera vez que dice ese verbo: cuenta como acierto.',
      }
    }
    return enInfinitivo
      ? { regla: 'fluidez.aciertos', porque: 'Es un verbo en infinitivo y no lo había dicho.' }
      : {
          regla: 'fluidez.contexto',
          porque: 'De 6 a 9 años cuentan los verbos con contexto o conjugados.',
        }
  }
  cotejo.comparar({
    donde,
    tuyo: nombrar(suya),
    correcto: nombrar(correcta),
    ...explicar(),
  })
}

export const RETO_DE_FLUIDEZ: Reto<CasoDeFluidez, MesaDeVoz, HojaDeFluidez> = {
  momentos: () => [APLICACION],
  mesaEn(caso, momento, segundo) {
    if (momento > 0) return null
    if (segundo === null) return SILENCIO
    const dichas = [...palabrasDe(caso), ...caso.deMas].filter((una) => una.segundo <= segundo)
    return dichas.length === 0
      ? SILENCIO
      : { ...SILENCIO, dice: dichas.map(({ dicha }) => dicha), alPaso: true }
  },
  // Se ensaya a clasificar y a contar; a mano, escribir deprisa se practica con una persona.
  transcribir: (hoja, caso, momento, segundo) =>
    momento === 0
      ? {
          ...hoja,
          lineas: oidasHasta(caso, segundo).map(({ dicha }, i) => ({
            palabra: dicha,
            marca: hoja.lineas[i]?.marca ?? null,
          })),
        }
      : hoja,
  totales: (_caso, hoja) => totalesDeFluidez(hoja),
  cotejarHoja(cotejo, caso, { lineas }) {
    const palabras = palabrasDe(caso)
    const correctas = lineasDe(caso)
    lineas.forEach(({ marca }, i) => {
      cotejarPalabra(
        cotejo,
        palabras[i]!,
        correctas[i]!.marca,
        marca,
        `Palabra ${i + 1}, «${palabras[i]!.dicha}»`,
      )
    })
  },
  consignas: () => [{ cuando: 'Con el cronómetro listo', cita: 'fluidez.consigna' }],
}
