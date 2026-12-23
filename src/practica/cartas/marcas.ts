import type { IdRegla } from '../../contenido/reglas'
import { LETRAS, type Criterio, type Letra } from '../../motor'

export type SignoDeLetra = 'diagonal' | 'subrayado' | 'equis'

/** Una fila de la matriz de registro, tal como se dibuja en el papel. */
export interface FilaDeMarcas {
  /** Letra encerrada en un círculo: el criterio con el que empieza la serie. */
  circulo: Letra | null
  signos: Partial<Record<Letra, SignoDeLetra>>
}

export type Respuesta = 'incorrecto' | 'nada'

export const FILA_VACIA: FilaDeMarcas = { circulo: null, signos: {} }

export const NOMBRE_DE_CRITERIO: Record<Letra, string> = {
  C: 'Color',
  F: 'Forma',
  N: 'Número',
  O: 'Otro',
}

export const enMinuscula = (letra: Letra) => NOMBRE_DE_CRITERIO[letra].toLowerCase()

/** Cómo debe quedar la fila de una carta que coincide en `letras`. */
export function marcasDe(
  letras: readonly Letra[],
  criterio: Criterio | null,
  abreSerie: boolean,
): { marcas: FilaDeMarcas; respuesta: Respuesta } {
  const acierta = criterio !== null && letras.includes(criterio)
  const signoDe = (letra: Letra): SignoDeLetra =>
    letra === criterio ? 'diagonal' : acierta ? 'subrayado' : 'equis'
  return {
    marcas: {
      circulo: abreSerie ? criterio : null,
      signos: Object.fromEntries(letras.map((letra) => [letra, signoDe(letra)])),
    },
    respuesta: acierta ? 'nada' : 'incorrecto',
  }
}

export function mismasMarcas(una: FilaDeMarcas, otra: FilaDeMarcas): boolean {
  return una.circulo === otra.circulo && LETRAS.every((letra) => una.signos[letra] === otra.signos[letra])
}

/** Un ensayo, visto desde la hoja: lo que decide cómo se marca su fila. */
export interface Renglon {
  numero: number
  letras: readonly Letra[]
  criterio: Criterio
  abreSerie: boolean
}

/** Las reglas que se ponen a prueba al marcar una fila. */
export function reglasDelRenglon({ numero, letras, abreSerie }: Renglon): IdRegla[] {
  return [
    letras.includes('O') ? 'cartas.otro' : 'cartas.coincidencias',
    'cartas.respuesta',
    ...(abreSerie ? ([numero === 1 ? 'cartas.circulo' : 'cartas.cambio'] as const) : []),
  ]
}

export interface Reparo {
  regla: IdRegla
  porque: string
}

const listar = (letras: readonly Letra[]) =>
  new Intl.ListFormat('es').format(letras.map((letra) => enMinuscula(letra)))

/** Qué falta o sobra en una fila, dicho de lo más importante a lo menos. */
export function revisarMarcas(
  { letras, criterio, abreSerie }: Omit<Renglon, 'numero'>,
  suyas: FilaDeMarcas,
  respuesta: Respuesta,
): Reparo[] {
  const { marcas: debidas, respuesta: debida } = marcasDe(letras, criterio, abreSerie)
  const reparos: Reparo[] = []
  const nombre = NOMBRE_DE_CRITERIO[criterio]

  if (suyas.circulo !== debidas.circulo) {
    reparos.push(
      debidas.circulo === null
        ? {
            regla: 'cartas.circulo',
            porque: 'El círculo va solo en la primera fila de cada serie.',
          }
        : {
            regla: suyas.circulo === null ? 'cartas.circulo' : 'cartas.cambio',
            porque: `Aquí empieza una serie: encierra la ${criterio}. El criterio es ${nombre}.`,
          },
    )
  }

  const marcadas = LETRAS.filter((letra) => suyas.signos[letra])
  const faltan = letras.filter((letra) => !marcadas.includes(letra))
  const sobran = marcadas.filter((letra) => !letras.includes(letra))
  if (letras.includes('O') && faltan.length > 0) {
    reparos.push({
      regla: 'cartas.otro',
      porque: 'No coincide en color, forma ni número con esa carta de base: se tacha la O.',
    })
  } else {
    if (faltan.length > 0) {
      reparos.push({
        regla: 'cartas.coincidencias',
        porque: `Falta marcar algo: la carta también coincide en ${listar(faltan)}.`,
      })
    }
    if (sobran.length > 0) {
      reparos.push({
        regla: 'cartas.coincidencias',
        porque: `La carta no coincide en ${listar(sobran)} con esa carta de base.`,
      })
    }
  }

  const malPuestos = letras.filter(
    (letra) => suyas.signos[letra] && suyas.signos[letra] !== debidas.signos[letra],
  )
  if (malPuestos.length > 0) {
    const acierta = debida === 'nada'
    reparos.push({
      regla: malPuestos.includes(criterio) || !acierta ? 'cartas.cambio' : 'cartas.coincidencias',
      porque: acierta
        ? `El criterio en curso es ${nombre}: esa letra lleva la diagonal, y lo demás que coincida se subraya.`
        : `El criterio en curso es ${nombre} y la carta no coincide en eso: lo que coincide se tacha con una X.`,
    })
  }

  if (respuesta !== debida) {
    reparos.push({
      regla: 'cartas.respuesta',
      porque:
        debida === 'nada'
          ? `Coincide en ${enMinuscula(criterio)}, el criterio en curso: no se dice nada.`
          : `No coincide en ${enMinuscula(criterio)}, el criterio en curso: se dice «incorrecto».`,
    })
  }
  return reparos
}
