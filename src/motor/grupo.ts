import { DATOS } from './datos'
import type { GrupoNormativo } from './tipos'

export type SeleccionDeGrupo =
  | { tipo: 'con-baremo'; grupo: GrupoNormativo }
  /** Se puede registrar, pero no se normaliza ni se usa el grupo más cercano. */
  | { tipo: 'sin-baremo'; motivo: string }
  | { tipo: 'falta-escolaridad'; motivo: string }

const FORMATO_FECHA = /^(\d{4})-(\d{2})-(\d{2})$/

function leerFecha(texto: string): [anio: number, mes: number, dia: number] {
  const partes = FORMATO_FECHA.exec(texto)
  if (partes) {
    const [anio, mes, dia] = partes.slice(1).map(Number) as [number, number, number]
    const fecha = new Date(Date.UTC(anio, mes - 1, dia))
    if (fecha.getUTCMonth() === mes - 1 && fecha.getUTCDate() === dia) return [anio, mes, dia]
  }
  throw new RangeError(`La fecha «${texto}» no es válida: se espera AAAA-MM-DD`)
}

/**
 * Años cumplidos a la fecha de evaluación. Compara mes y día sin pasar por horas: así el
 * huso horario no puede restar un día. Quien nació un 29 de febrero cumple el 1 de marzo
 * en los años que no son bisiestos.
 */
export function edadCumplida(nacimiento: string, evaluacion: string): number {
  const [anioN, mesN, diaN] = leerFecha(nacimiento)
  const [anioE, mesE, diaE] = leerFecha(evaluacion)
  const yaCumplio = mesE > mesN || (mesE === mesN && diaE >= diaN)
  const edad = anioE - anioN - (yaCumplio ? 0 : 1)
  if (edad < 0) throw new RangeError('La fecha de nacimiento es posterior a la de evaluación')
  return edad
}

function dentro(valor: number, [desde, hasta]: readonly [number, number]): boolean {
  return valor >= desde && valor <= hasta
}

function exigirAnios(valor: number, nombre: string): void {
  if (!Number.isInteger(valor) || valor < 0) {
    throw new RangeError(`${nombre} se escribe en años completos, sin decimales`)
  }
}

/** Elige el grupo normativo por edad y, desde los 16 años, por escolaridad. */
export function elegirGrupo(
  edad: number,
  escolaridad: number | null,
  grupos: readonly GrupoNormativo[] = DATOS.grupos,
): SeleccionDeGrupo {
  exigirAnios(edad, 'La edad')
  if (escolaridad !== null) exigirAnios(escolaridad, 'La escolaridad')

  const deEsaEdad = grupos.filter((grupo) => dentro(edad, grupo.edad))
  const [primero] = deEsaEdad
  if (!primero) {
    const desde = Math.min(...grupos.map((grupo) => grupo.edad[0]))
    const hasta = Math.max(...grupos.map((grupo) => grupo.edad[1]))
    return {
      tipo: 'sin-baremo',
      motivo: `Los baremos van de ${desde} a ${hasta} años y la edad es ${edad}`,
    }
  }
  if (primero.escolaridad === null) return { tipo: 'con-baremo', grupo: primero }
  if (escolaridad === null) {
    return {
      tipo: 'falta-escolaridad',
      motivo: 'Desde los 16 años, el grupo depende también de la escolaridad',
    }
  }

  const rangos = deEsaEdad.flatMap((grupo) =>
    grupo.escolaridad ? [{ grupo, rango: grupo.escolaridad }] : [],
  )
  const elegido = rangos.find(({ rango }) => dentro(escolaridad, rango))
  if (elegido) return { tipo: 'con-baremo', grupo: elegido.grupo }

  const desde = Math.min(...rangos.map(({ rango }) => rango[0]))
  const hasta = Math.max(...rangos.map(({ rango }) => rango[1]))
  return {
    tipo: 'sin-baremo',
    motivo:
      `De ${primero.edad[0]} a ${primero.edad[1]} años, los baremos van de ${desde} a ` +
      `${hasta} años de escolaridad y la registrada es ${escolaridad}`,
  }
}
