import { minimoDeHanoi, type DiscosDeHanoi } from '../../motor'
import type { HojaConTotales, Total } from '../reto'
import type { Trampa } from '../tipos'
import { clavesDe, type CasoDeHanoi, type TareaDeHanoi } from './casos'

/** Lo que se cuenta con rayas mientras mueve los discos. */
export interface Rayas {
  movimientos: number
  tipo1: number
  tipo2: number
}

export interface HojaDeHanoi extends HojaConTotales {
  rayas: Readonly<Record<DiscosDeHanoi, Rayas>>
  /** La tarea en la que se anota. `null` al calificar. */
  abierta: DiscosDeHanoi | null
}

const SIN_RAYAS: Rayas = { movimientos: 0, tipo1: 0, tipo2: 0 }

export const HOJA_DE_HANOI: HojaDeHanoi = {
  rayas: { 3: SIN_RAYAS, 4: SIN_RAYAS },
  abierta: null,
  totales: {},
}

export const FILAS_DE_RAYAS: readonly (readonly [keyof Rayas, string])[] = [
  ['movimientos', 'Movimientos'],
  ['tipo1', 'Error tipo 1'],
  ['tipo2', 'Error tipo 2'],
]

export function rayar(
  hoja: HojaDeHanoi,
  discos: DiscosDeHanoi,
  nuevas: Partial<Rayas>,
): HojaDeHanoi {
  return {
    ...hoja,
    rayas: { ...hoja.rayas, [discos]: { ...hoja.rayas[discos], ...nuevas } },
  }
}

/**
 * Pasar un disco con otro en la mano rompe la tercera regla, y el manual solo define dos tipos de
 * error. Aquí se anota en el tipo 1 y se describe.
 */
export function rayasDe(caso: CasoDeHanoi, tarea: TareaDeHanoi): Rayas {
  const { movimientos, tipo1, tipo2, conOtroEnLaMano } = clavesDe(caso, tarea)
  return { movimientos, tipo1: tipo1 + conOtroEnLaMano, tipo2 }
}

/** Las cuentas equivocadas que delatan cómo se contó. */
export function trampasAlContar(caso: CasoDeHanoi, tarea: TareaDeHanoi): Trampa[] {
  const { hechos, movimientos } = clavesDe(caso, tarea)
  const { tipo1, tipo2 } = rayasDe(caso, tarea)
  return [
    {
      valor: movimientos - tipo1 - tipo2,
      porque: 'Descontaste los que rompen una regla. También son movimientos.',
    },
    {
      valor: hechos.filter(({ cuenta }) => cuenta).reduce((suma, { discos }) => suma + discos, 0),
      porque: 'Contaste uno por disco. Si lleva dos juntos es un solo movimiento, y un error tipo 1.',
    },
    {
      valor: hechos.length,
      porque: 'Levantar un disco todavía no es un movimiento. Cuenta cuando queda en un poste.',
    },
  ]
}

/** Lo que se escribe al pie de cada tarea, a partir de las rayas. */
export function totalesDeHanoi(
  tareas: readonly DiscosDeHanoi[],
  { rayas }: Pick<HojaDeHanoi, 'rayas'>,
): Total[] {
  return tareas.flatMap((discos): Total[] => {
    const { movimientos, tipo1, tipo2 } = rayas[discos]
    const minimo = minimoDeHanoi(discos)
    const cual = `${discos} discos`
    return [
      {
        clave: `movimientos-${discos}`,
        rotulo: `Movimientos, ${cual}`,
        valor: movimientos,
        regla: 'hanoi.movimientos',
        porque:
          movimientos < minimo
            ? `Hay ${movimientos} rayas. Con ${cual} hacen falta ${minimo} como mínimo: la torre quedó sin terminar o falta alguna raya.`
            : `Hay ${movimientos} rayas, una por movimiento.`,
        trampas: [
          {
            valor: movimientos + tipo1 + tipo2,
            porque: 'Sumaste los errores. Van aparte: esos movimientos ya tienen su raya.',
          },
          {
            valor: movimientos - tipo1 - tipo2,
            porque: 'Descontaste los que rompen una regla. También son movimientos.',
          },
          {
            valor: movimientos - minimo,
            porque: `Eso es lo que pasa del mínimo de ${minimo}. Se anotan todos.`,
          },
        ],
      },
      {
        clave: `tipo1-${discos}`,
        rotulo: `Errores tipo 1, ${cual}`,
        valor: tipo1,
        regla: 'hanoi.tipo-1',
        porque: 'Una raya por cada vez que movió más de un disco a la vez.',
        trampas: [{ valor: tipo1 + tipo2, porque: 'Esos son los dos tipos juntos.' }],
      },
      {
        clave: `tipo2-${discos}`,
        rotulo: `Errores tipo 2, ${cual}`,
        valor: tipo2,
        regla: 'hanoi.tipo-2',
        porque: 'Una raya por cada vez que puso un disco encima de otro más pequeño.',
        trampas: [{ valor: tipo1 + tipo2, porque: 'Esos son los dos tipos juntos.' }],
      },
      {
        clave: `errores-${discos}`,
        rotulo: `Total de errores, ${cual}`,
        valor: tipo1 + tipo2,
        regla: 'hanoi.tipo-1',
        porque: `${tipo1} del tipo 1 y ${tipo2} del tipo 2 son ${tipo1 + tipo2}.`,
      },
    ]
  })
}
