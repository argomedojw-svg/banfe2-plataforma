import {
  calificarSemanticas,
  FIGURAS_MINIMAS,
  LIMITE_DE_SEMANTICAS,
  PUNTOS_POR_TIPO,
  TIPOS_DE_CATEGORIA,
  type CategoriaSemantica,
  type GrupoSemantico,
  type TipoDeCategoria,
} from '../../motor'
import { contar, enumerar, escribirNumero } from '../../ui/textos'
import type { HojaConTotales, Total } from '../reto'
import type { Trampa } from '../tipos'
import type { GrupoDicho } from './casos'

/** Una columna del protocolo: el criterio, los animales y lo que se marcó al calificar. */
export interface GrupoAnotado {
  criterio: string
  animales: readonly string[]
  /** No cuentan: no corresponden a la categoría. */
  tachados: readonly string[]
  tipo: TipoDeCategoria | null
  /** Lugar del grupo con el que se junta. */
  repite: number | null
}

export interface HojaDeSemanticas extends HojaConTotales {
  grupos: readonly GrupoAnotado[]
}

export const HOJA_DE_SEMANTICAS: HojaDeSemanticas = { grupos: [], totales: {} }

/** Lo que alcanza a decir hasta un segundo, sin calificar todavía. */
export function transcribirGrupo(
  { criterio, animales }: GrupoDicho,
  hasta: number,
  anotado?: GrupoAnotado,
): GrupoAnotado {
  return {
    tachados: [],
    tipo: null,
    repite: null,
    ...anotado,
    criterio,
    animales: animales.filter(({ segundo }) => segundo <= hasta).map(({ nombre }) => nombre),
  }
}

/** Lo que dijo hasta el límite: lo de después no cuenta. */
export const animalesDe = (grupo: GrupoDicho): readonly string[] =>
  transcribirGrupo(grupo, LIMITE_DE_SEMANTICAS).animales

/** Los que corresponden a la categoría. */
export const validosDe = (grupo: GrupoDicho): string[] =>
  animalesDe(grupo).filter((nombre) => !Object.hasOwn(grupo.ajenos, nombre))

export const llegaADos = (grupo: GrupoDicho) => validosDe(grupo).length >= FIGURAS_MINIMAS

/** La columna ya calificada. */
export function calificarGrupo(grupo: GrupoDicho): GrupoAnotado {
  const { tipo, repite, ajenos } = grupo
  return {
    ...transcribirGrupo(grupo, LIMITE_DE_SEMANTICAS),
    tachados: Object.keys(ajenos),
    // Sin dos figuras no hay puntos que escribir, y la repetida ya los tiene en su primer grupo.
    tipo: repite === null && llegaADos(grupo) ? tipo : null,
    repite,
  }
}

export function cambiarGrupo(
  hoja: HojaDeSemanticas,
  lugar: number,
  cambio: Partial<GrupoAnotado>,
): HojaDeSemanticas {
  return {
    ...hoja,
    grupos: hoja.grupos.map((grupo, i) => (i === lugar ? { ...grupo, ...cambio } : grupo)),
  }
}

const paraElMotor = ({ grupos }: HojaDeSemanticas): GrupoSemantico[] =>
  grupos.map(({ tipo, repite, animales, tachados }) => ({
    tipo,
    repite,
    animales: animales.filter((nombre) => !tachados.includes(nombre)),
  }))

export const NOMBRE_DE_TIPO: Record<TipoDeCategoria, { una: string; varias: string }> = {
  concreta: { una: 'concreta', varias: 'concretas' },
  funcional: { una: 'funcional', varias: 'funcionales' },
  abstracta: { una: 'abstracta', varias: 'abstractas' },
}

const REGLA_DE_TIPO = {
  concreta: 'semanticas.concreta',
  funcional: 'semanticas.funcional',
  abstracta: 'semanticas.abstracta',
} as const

export const reglaDeTipo = (tipo: TipoDeCategoria) => REGLA_DE_TIPO[tipo]

/** «(5 + 4) ÷ 2 = 4.5.» */
function escribirPromedio(categorias: readonly CategoriaSemantica[], promedio: number): string {
  const cuantos = categorias.map(({ animales }) => animales.length)
  if (cuantos.length === 0) return 'No hay ninguna: se escribe 0.'
  if (cuantos.length === 1) return `Una sola categoría, con ${contar(cuantos[0]!, 'animal', 'animales')}.`
  return `(${cuantos.join(' + ')}) ÷ ${cuantos.length} = ${escribirNumero(promedio)}.`
}

const sumar = (cifras: readonly number[]) => cifras.reduce((suma, una) => suma + una, 0)

/** Los nueve totales del protocolo, cada uno con los errores de cuenta que se reconocen. */
export function totalesDeSemanticas(hoja: HojaDeSemanticas): Total[] {
  const grupos = paraElMotor(hoja)
  const { categorias, porTipo, total, promedio, puntuacion } = calificarSemanticas(grupos)
  const validas = categorias.filter(({ cuenta }) => cuenta)
  const nombrar = (unas: readonly CategoriaSemantica[]) =>
    enumerar(unas.map((una) => `«${hoja.grupos[una.grupos[0]!]!.criterio}»`))
  /** Con tipo, pero sin dos figuras. */
  const sueltas = categorias.filter(({ cuenta, tipo }) => !cuenta && tipo !== null)
  const repetidas = validas.filter((una) => una.grupos.length > 1)
  const deMas = (unas: readonly CategoriaSemantica[]) => sumar(unas.map((una) => una.grupos.length - 1))
  const conSueltas = (valor: number): Trampa => ({
    valor,
    regla: 'semanticas.dos',
    porque: `Contaste ${nombrar(sueltas)}, que no llega a dos figuras.`,
  })
  const conRepetidas = (valor: number): Trampa => ({
    valor,
    regla: 'semanticas.repetida',
    porque: `Contaste dos veces ${nombrar(repetidas)}. Los dos grupos son una sola categoría.`,
  })
  const animales = sumar(validas.map((una) => una.animales.length))
  const tachados = sumar(
    hoja.grupos.map((grupo) => grupo.tachados.filter((uno) => grupo.animales.includes(uno)).length),
  )
  const promedios = TIPOS_DE_CATEGORIA.map((tipo) => porTipo[tipo]).filter(({ cuantas }) => cuantas > 0)

  const delTipo = TIPOS_DE_CATEGORIA.flatMap((tipo): Total[] => {
    const suyas = validas.filter((una) => una.tipo === tipo)
    const { cuantas, promedio: suyo } = porTipo[tipo]
    const { varias } = NOMBRE_DE_TIPO[tipo]
    const suma = sumar(suyas.map((una) => una.animales.length))
    const suyasSueltas = sueltas.filter((una) => una.tipo === tipo).length
    const suyasDeMas = deMas(suyas)
    return [
      {
        clave: varias,
        rotulo: `Categorías ${varias}`,
        valor: cuantas,
        regla: reglaDeTipo(tipo),
        porque:
          cuantas === 0
            ? `Ninguna de las que cuentan es ${tipo}.`
            : `${contar(cuantas, 'categoría', 'categorías')}: ${nombrar(suyas)}.`,
        trampas: [
          ...(suyasDeMas > 0 && suyasSueltas > 0
            ? [
                {
                  valor: cuantas + suyasDeMas + suyasSueltas,
                  regla: 'semanticas.repetida',
                  porque: 'Contaste todos los grupos. La repetida es una sola y la de una figura no cuenta.',
                } as const,
              ]
            : []),
          ...(suyasDeMas > 0 ? [conRepetidas(cuantas + suyasDeMas)] : []),
          ...(suyasSueltas > 0 ? [conSueltas(cuantas + suyasSueltas)] : []),
        ],
      },
      {
        clave: `promedio-${varias}`,
        rotulo: `Promedio de animales, ${varias}`,
        valor: suyo,
        regla: 'semanticas.promedio',
        porque: escribirPromedio(suyas, suyo),
        trampas: [
          ...(cuantas > 1
            ? [{ valor: suma, porque: `Esa es la suma. Falta dividirla entre ${cuantas}.` }]
            : []),
          ...(suyasDeMas > 0
            ? [
                {
                  valor: suma / (cuantas + suyasDeMas),
                  regla: 'semanticas.repetida',
                  porque: 'Dividiste entre los dos grupos. Son una sola categoría, con los animales de ambos.',
                } as const,
              ]
            : []),
        ],
      },
    ]
  })

  return [
    ...delTipo,
    {
      clave: 'total',
      rotulo: 'Total de categorías',
      valor: total,
      regla: repetidas.length > 0 ? 'semanticas.repetida' : 'semanticas.dos',
      porque: `${TIPOS_DE_CATEGORIA.map((tipo) => porTipo[tipo].cuantas).join(' + ')} = ${total}.`,
      trampas: [
        {
          valor: grupos.length,
          porque: `Hay ${grupos.length} grupos en la hoja, pero no todos cuentan como categoría.`,
        },
        ...(repetidas.length > 0 ? [conRepetidas(total + deMas(repetidas))] : []),
        ...(sueltas.length > 0 ? [conSueltas(total + sueltas.length)] : []),
      ],
    },
    {
      clave: 'promedio',
      rotulo: 'Promedio total de animales',
      valor: promedio,
      regla: 'semanticas.promedio',
      porque:
        total === 0
          ? 'No hay ninguna categoría que cuente: se escribe 0.'
          : `${animales} animales ÷ ${contar(total, 'categoría', 'categorías')} = ${escribirNumero(promedio)}.`,
      trampas:
        total === 0
          ? []
          : [
              {
                valor: sumar(promedios.map((uno) => uno.promedio)) / promedios.length,
                porque: 'Promediaste los promedios de cada tipo. Se dividen todos los animales entre todas las categorías.',
              },
              ...(tachados > 0
                ? [
                    {
                      valor: (animales + tachados) / total,
                      regla: 'semanticas.corresponde',
                      porque: 'Contaste también lo que está tachado.',
                    } as const,
                  ]
                : []),
              {
                valor: animales / grupos.length,
                porque: `Dividiste entre los ${grupos.length} grupos de la hoja. Solo cuentan ${total}.`,
              },
              {
                valor: Math.round(promedio),
                regla: 'semanticas.redondeo',
                porque: 'Aquí va con sus decimales. Se redondea al pasar a la hoja de resumen.',
              },
              { valor: animales, porque: `Esa es la suma. Falta dividirla entre ${total}.` },
            ],
    },
    {
      clave: 'puntuacion',
      rotulo: 'Puntuación total',
      valor: puntuacion,
      regla: 'semanticas.puntos',
      porque: `${TIPOS_DE_CATEGORIA.map((tipo) => `${porTipo[tipo].cuantas} × ${PUNTOS_POR_TIPO[tipo]}`).join(' + ')} = ${puntuacion}.`,
      trampas: [
        { valor: total, porque: 'Diste un punto a cada categoría. Valen 1, 2 o 3 según el tipo.' },
        ...(sueltas.length > 0
          ? [conSueltas(puntuacion + sumar(sueltas.map(({ tipo }) => PUNTOS_POR_TIPO[tipo!])))]
          : []),
        ...(repetidas.length > 0
          ? [
              conRepetidas(
                puntuacion +
                  sumar(repetidas.map((una) => PUNTOS_POR_TIPO[una.tipo!] * (una.grupos.length - 1))),
              ),
            ]
          : []),
        {
          valor: sumar(validas.map((una) => PUNTOS_POR_TIPO[una.tipo!] * una.animales.length)),
          porque: 'Diste los puntos por animal. Se dan una sola vez por categoría.',
        },
      ],
    },
  ]
}
