import type { IdRegla } from '../contenido/reglas'
import { codigoDe, grupoDe, nombrarGrupo, seSumaTalCual } from './codigos'
import { pedirCifra, type Guion } from './guion'
import type { HojaConTotales, Total } from './reto'
import type { Decision, Persona, Puntuacion, Razon } from './tipos'
import { enumerar, escribirNumero, escribirReloj } from '../ui/textos'

/**
 * Una cuenta por paso, con los totales llenándose a la vista. Los que quedan en cero sin nada que
 * confundir van juntos al final: preguntarlos uno por uno no enseña nada.
 */
export function contarTotales<M, H extends HojaConTotales>(
  guion: Guion<M, H>,
  totales: readonly Total[],
): void {
  const anotar = (nuevos: readonly Total[]) => {
    const { hoja } = guion.escena()
    const suyos = Object.fromEntries(nuevos.map(({ clave, valor }) => [clave, valor]))
    guion.poner({ hoja: { ...hoja, totales: { ...hoja.totales, ...suyos } } })
  }
  const enCero = totales.filter(
    ({ valor, trampas = [] }) => valor === 0 && trampas.every((trampa) => trampa.valor === 0),
  )
  for (const total of totales) {
    if (enCero.length > 1 && enCero.includes(total)) continue
    const { rotulo, valor, regla, porque, trampas = [], razones = [] } = total
    anotar([total])
    guion.paso({
      donde: 'Calificación',
      titulo: rotulo,
      anota: `${escribirNumero(valor)} en «${rotulo}».`,
      razones: [{ texto: porque, regla }, ...razones],
      empieza: 'evaluador',
      decision: pedirCifra(regla, `¿Cuánto escribes en «${rotulo}»?`, valor, porque, trampas),
    })
  }
  if (enCero.length > 1) {
    anotar(enCero)
    guion.paso({
      donde: 'Calificación',
      titulo: 'Lo demás, en cero',
      anota: `0 en ${enumerar(enCero.map(({ rotulo }) => `«${rotulo}»`))}.`,
      razones: [
        {
          texto: 'El cero también se escribe. Una casilla vacía no dice si no hubo ninguno o si nadie lo miró.',
          nota: true,
        },
      ],
      empieza: 'evaluador',
    })
  }
}

/** De minutos y segundos a segundos, con el fallo de siempre como trampa. */
export function pasarASegundos(regla: IdRegla, segundos: number, pregunta?: string): Decision {
  const reloj = escribirReloj(segundos)
  return pedirCifra(
    regla,
    pregunta ?? `El cronómetro marca ${reloj}. ¿Qué escribes en Tiempo?`,
    segundos,
    `${Math.floor(segundos / 60)} × 60 + ${segundos % 60} = ${segundos} segundos.`,
    segundos < 60
      ? []
      : [
          {
            valor: Number(reloj.replace(':', '')),
            porque: 'Uniste minutos y segundos. Un minuto son 60 segundos, no 100.',
          },
        ],
  )
}

/** «Aciertos 21, se suman tal cual. Tiempo 95 → código 4.» */
export function escribirCodigos(persona: Persona, puntuaciones: readonly Puntuacion[]): string {
  const grupo = grupoDe(persona)
  return puntuaciones
    .map(({ variable, rotulo, valores }) => {
      if (seSumaTalCual(grupo, variable)) return `${rotulo} ${valores.join(' o ')}: pasa tal cual.`
      const codigos = valores.map((valor) => codigoDe(grupo, variable, valor) ?? 'sin código')
      return `${rotulo} ${valores.join(' o ')} → código ${codigos.join(' o ')}.`
    })
    .join(' ')
}

/** El último paso de todos los guiones: del natural al código, con la tabla de su grupo. */
export function pasarAlResumen<M, H>(
  guion: Guion<M, H>,
  persona: Persona,
  puntuaciones: readonly Puntuacion[],
  razones: readonly Razon[] = [],
): void {
  const grupo = grupoDe(persona)
  const directas = puntuaciones.filter(({ variable }) => seSumaTalCual(grupo, variable))
  guion.poner({ segundo: null })
  guion.paso({
    donde: 'Hoja de resumen',
    titulo: 'Del natural al código',
    anota: escribirCodigos(persona, puntuaciones),
    razones: [
      ...razones,
      {
        texto: `Los códigos salen de la tabla A del grupo de ${nombrarGrupo(persona)}.`,
        cita: 'general.codificar',
      },
      ...(directas.length > 0
        ? [
            {
              texto: `${enumerar(directas.map(({ rotulo }) => rotulo))}: no ${directas.length === 1 ? 'pasa por la tabla A; se suma' : 'pasan por la tabla A; se suman'} tal cual a su área.`,
              cita: 'general.directas',
            } as const,
          ]
        : []),
    ],
    clave: false,
    empieza: 'evaluador',
  })
}
