import {
  calificarVisoespacial,
  SECUENCIAS_VISOESPACIALES,
  type EnsayoVisoespacial,
  type Figura,
  type FiguraSenalada,
  type NivelVisoespacial,
} from '../../motor'
import { leerClave, type HojaDeEnsayos } from '../ensayos'
import type { Total } from '../reto'
import type { Trampa } from '../tipos'

/** Los ensayos de una hoja, en el orden en que se aplicaron. */
export function ensayosAnotados({ ensayos }: HojaDeEnsayos): EnsayoVisoespacial[] {
  return Object.entries(ensayos)
    .sort(([una], [otra]) => una.localeCompare(otra))
    .map(([clave, senaladas]) => ({
      nivel: leerClave(clave)[0] as NivelVisoespacial,
      // «Otra figura», en el reto, no está en ninguna secuencia: cuenta como sustitución.
      senaladas: senaladas as readonly Figura[],
    }))
}

export function totalesDeVisoespacial(hoja: HojaDeEnsayos): Total[] {
  const { ensayos, secuenciaMaxima, erroresDeOrden, sustituciones, perseveraciones } =
    calificarVisoespacial(ensayosAnotados(hoja))
  const cuantos = (tipo: FiguraSenalada['tipo']) =>
    ensayos.map(({ figuras }) => figuras.filter((una) => una.tipo === tipo).length)
  const sumar = (tipo: FiguraSenalada['tipo'], total: number) => {
    const partes = cuantos(tipo).filter((uno) => uno > 0)
    if (partes.length === 0) return 'No hubo en ningún ensayo.'
    return partes.length === 1
      ? `${total === 1 ? 'Una' : total}, en un solo ensayo.`
      : `${partes.join(' + ')} = ${total}, un sumando por ensayo.`
  }
  const alSumar = (tipo: FiguraSenalada['tipo']): Trampa[] => [
    {
      valor: cuantos(tipo).at(-1) ?? 0,
      regla: 'visoespacial.totales',
      porque: 'Contaste solo el último ensayo. Se suman todos, también los fallidos.',
    },
    {
      valor: cuantos(tipo).filter((uno) => uno > 0).length,
      porque: 'Ese es el número de ensayos con error. Se cuenta cada figura.',
    },
  ]
  const ultimo = ensayos.at(-1)?.nivel ?? 0
  const figuras = secuenciaMaxima
    ? SECUENCIAS_VISOESPACIALES[secuenciaMaxima as NivelVisoespacial].length
    : 0
  return [
    {
      clave: 'sustituciones',
      rotulo: 'Sustituciones',
      valor: sustituciones,
      regla: 'visoespacial.sustitucion',
      porque: sumar('sustitución', sustituciones),
      trampas: alSumar('sustitución'),
    },
    {
      clave: 'perseveraciones',
      rotulo: 'Perseveraciones',
      valor: perseveraciones,
      regla: 'visoespacial.perseveracion',
      porque: sumar('perseveración', perseveraciones),
      trampas: alSumar('perseveración'),
    },
    {
      clave: 'orden',
      rotulo: 'Errores de orden',
      valor: erroresDeOrden,
      regla: 'visoespacial.orden',
      porque: sumar('orden', erroresDeOrden).replace(/^Una/, 'Uno'),
      trampas: [
        ...alSumar('orden'),
        {
          valor: erroresDeOrden + sustituciones,
          regla: 'visoespacial.sustitucion',
          porque: 'Sumaste también las sustituciones, que van en su propia casilla.',
        },
        {
          valor: erroresDeOrden + perseveraciones,
          regla: 'visoespacial.perseveracion',
          porque: 'Sumaste también las perseveraciones, que van en su propia casilla.',
        },
      ],
    },
    {
      clave: 'maxima',
      rotulo: 'Secuencia máxima',
      valor: secuenciaMaxima,
      regla: 'visoespacial.maxima',
      porque:
        secuenciaMaxima === 0
          ? 'No reprodujo sin fallos ninguna secuencia.'
          : `El nivel ${secuenciaMaxima} es el más alto que reprodujo sin fallos.`,
      trampas: [
        {
          valor: ultimo,
          porque: `El nivel ${ultimo} es donde terminó, pero no lo logró en ninguno de los dos ensayos.`,
        },
        {
          valor: figuras,
          porque: 'Anotaste cuántas figuras tenía la secuencia. La puntuación es el nivel.',
        },
      ],
    },
  ]
}
