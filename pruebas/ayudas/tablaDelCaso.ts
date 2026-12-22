import {
  cadenaDe,
  DATOS,
  escribirNormalizada,
  escribirRango,
  NOMBRE_COLUMNA,
  subtotal,
  tablaA,
  tablaB,
  VARIABLES,
  type ResultadoConBaremo,
  type Sumando,
} from '../../src/motor'
import type { Columna } from '../../src/motor/tipos'
import type { Seccion } from '../../src/motor/variables'
import { casoDelManual, conBaremo } from './evaluaciones'
import { FIGURA_4_1, SUBTOTALES_4_1 } from './figura41'

const SECCIONES: [Seccion, titulo: string][] = [
  ['OM', 'Orbitomedial'],
  ['PFA', 'Prefrontal anterior'],
  ['MT', 'Dorsolateral: memoria de trabajo'],
  ['FE', 'Dorsolateral: funciones ejecutivas'],
]

const fila = (...celdas: (string | number)[]) => `| ${celdas.join(' | ')} |`

/** Resalta lo que no coincide con lo impreso. */
const comparar = (calculado: number, impreso: number) =>
  calculado === impreso ? `${impreso}` : `**${impreso}** ✗`

function explicar({ via, codigo, rango }: Sumando): string {
  if (via === 'directa') return 'se suma sin codificar'
  if (codigo === 0) return 'lista no lograda → código 0'
  return `${rango ? escribirRango(rango) : ''} → código ${codigo}`
}

function escribirSeccion(resultado: ResultadoConBaremo, seccion: Seccion, titulo: string): string[] {
  const area = resultado.areas[seccion === 'MT' || seccion === 'FE' ? 'DL' : seccion]
  let acumulado = 0
  const filas = area.sumandos
    .filter(({ variable }) => VARIABLES[variable].seccion === seccion)
    .map((sumando) => {
      const aporta = sumando.aporta ?? 0
      acumulado += aporta
      return fila(
        VARIABLES[sumando.variable].rotulo,
        sumando.natural ?? '',
        explicar(sumando),
        aporta,
        acumulado,
        comparar(aporta, FIGURA_4_1[sumando.variable]),
      )
    })
  const suma = subtotal(area, seccion) ?? 0
  return [
    `## ${titulo}`,
    '',
    fila('Puntuación', 'Natural', `Tabla ${tablaA(resultado.grupo.id)}`, 'Suma', 'Acumulado', 'Manual'),
    '|---|---:|---|---:|---:|---:|',
    ...filas,
    fila('**Subtotal**', '', '', `**${suma}**`, '', comparar(suma, SUBTOTALES_4_1[seccion])),
    '',
  ]
}

function leerColumna({ areas, total }: ResultadoConBaremo, columna: Columna) {
  const { natural, normalizada, niveles } = columna === 'TOTAL' ? total : areas[columna]
  return {
    natural: natural ?? 0,
    normalizada: normalizada ? escribirNormalizada(normalizada) : '',
    nivel: niveles.join(' o '),
  }
}

function escribirTotales(resultado: ResultadoConBaremo): string[] {
  const { natural: naturales, normalizada: normalizadas } = DATOS.caso_manual.impreso_en_manual
  const { OM, PFA, DL } = resultado.areas
  const cuentas: Record<Columna, string> = {
    OM: 'su subtotal',
    PFA: 'su subtotal',
    DL: `${subtotal(DL, 'MT')} + ${subtotal(DL, 'FE')}`,
    TOTAL: `${OM.natural} + ${PFA.natural} + ${DL.natural}`,
  }
  return [
    fila('', 'Cuenta', 'Natural', `Tabla ${tablaB(resultado.grupo.id, 'TOTAL')}`, 'Nivel', 'Manual'),
    '|---|---|---:|---:|---|---|',
    ...(['OM', 'PFA', 'DL', 'TOTAL'] as const).map((columna) => {
      const { natural, normalizada, nivel } = leerColumna(resultado, columna)
      const impreso = `${naturales[columna]} → ${normalizadas[columna]}`
      const coincide = `${natural} → ${normalizada}` === impreso
      return fila(
        NOMBRE_COLUMNA[columna],
        cuentas[columna],
        natural,
        `**${normalizada}**`,
        nivel,
        coincide ? impreso : `**${impreso}** ✗`,
      )
    }),
  ]
}

function escribirSegundoAviso(original: ResultadoConBaremo): string[] {
  const corregido = conBaremo(casoDelManual({ stroopB_aciertos: 80 }))
  const escribir = (resultado: ResultadoConBaremo, columna: Columna) => {
    const { natural, normalizada, nivel } = leerColumna(resultado, columna)
    return `${natural} → ${normalizada}, ${nivel.toLowerCase()}`
  }
  return [
    fila('', 'Con 84 aciertos, como imprime el manual', 'Con 80 aciertos'),
    '|---|---|---|',
    ...(['OM', 'TOTAL'] as const).map((columna) =>
      fila(NOMBRE_COLUMNA[columna], escribir(original, columna), escribir(corregido, columna)),
    ),
  ]
}

/** El caso del manual en Markdown, con todos los números calculados por el motor. */
export function escribirCaso(): string {
  const resultado = conBaremo(casoDelManual())
  return [
    '# El caso del manual, paso a paso',
    '',
    'Mujer de 55 años con 17 de escolaridad (manual, cap. 4, «Caso de estudio» y figura 4-1).',
    'Le corresponde el grupo de 31 a 55 años con escolaridad 10 a 24: tablas A-9 y B-10.',
    '',
    'Todos los números los calcula el motor. La columna «Manual» es lo que imprime la figura',
    '4-1, y ✗ señala dónde no coincide. Si el cálculo cambia, `npm test` falla.',
    '',
    '## Resultado',
    '',
    ...escribirTotales(resultado),
    '',
    ...SECCIONES.flatMap(([seccion, titulo]) => escribirSeccion(resultado, seccion, titulo)),
    '## Dónde se equivoca el manual',
    '',
    'En Señalamiento autodirigido anota 6 perseveraciones y les da el código 1. Su propia tabla',
    'A-9 da el código 2 a los valores 6 y 7. Ese punto sube el área dorsolateral de 152 a 153 y',
    'el total de 363 a 364. Los niveles no cambian.',
    '',
    '## Segundo aviso: Stroop B',
    '',
    'La lámina tiene 84 palabras, así que 84 aciertos y 4 errores no pueden darse a la vez. No se',
    'sabe cuál de los dos datos está mal. El motor avisa y calcula con lo escrito.',
    '',
    ...escribirSegundoAviso(resultado),
    '',
    'Cuatro aciertos cambian el nivel del área orbitomedial.',
    '',
    '## ¿De dónde sale este número?',
    '',
    'Así explica el motor cualquier puntuación. Ejemplo con «Laberintos. Atravesar»:',
    '',
    ...cadenaDe(resultado, 'laberintos_atravesar').map(
      ({ texto, fuente }, i) => `${i + 1}. ${texto}. *${fuente}*`,
    ),
    '',
  ].join('\n')
}
