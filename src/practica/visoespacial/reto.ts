import { SECUENCIAS_VISOESPACIALES } from '../../motor'
import { claveDe, cotejarSecuencia, type HojaDeEnsayos } from '../ensayos'
import { enumerarFiguras, LAMINA_QUIETA, type MesaDeLamina1 } from '../figuras'
import { detenerse, type Momento, type Reto } from '../reto'
import { totalesDeVisoespacial } from './calificacion'
import type { CasoDeVisoespacial } from './casos'
import { decidirQueSigue, decidirSiHabla } from './guion'

/** Segundos entre una figura y la siguiente. */
const PASO = 1.6
const ANTES = 1.2

const segundoDe = (lugar: number) => ANTES + lugar * PASO

function momentosDe({ ensayos }: CasoDeVisoespacial): Momento[] {
  return ensayos.flatMap((hecho): Momento[] => {
    const { nivel, ensayo, senaladas, habla } = hecho
    const donde = `Nivel ${nivel}, ensayo ${ensayo}`
    const primero = nivel === 1 && ensayo === 1
    return [
      {
        tipo: 'acto',
        donde,
        antes: `${primero ? 'Di la consigna de memoria. ' : ''}Señala con el dedo, sobre la lámina, ${enumerarFiguras(SECUENCIAS_VISOESPACIALES[nivel])}. Un segundo en cada una.`,
        empezar: 'Ya las señalé',
        termina: segundoDe(senaladas.length),
        reloj: null,
      },
      ...(habla ? [detenerse(donde, decidirSiHabla(habla))] : []),
      detenerse(donde, decidirQueSigue(hecho)),
    ]
  })
}

/** El ensayo de cada momento: tras un acto vienen las decisiones sobre ese mismo ensayo. */
function ensayoDe(caso: CasoDeVisoespacial, momento: number) {
  const actos = momentosDe(caso)
    .slice(0, momento + 1)
    .filter(({ tipo }) => tipo === 'acto').length
  return caso.ensayos[actos - 1]!
}

const yaTermino = (caso: CasoDeVisoespacial, momento: number) => momento >= momentosDe(caso).length

export const RETO_DE_VISOESPACIAL: Reto<CasoDeVisoespacial, MesaDeLamina1, HojaDeEnsayos> = {
  momentos: momentosDe,
  mesaEn(caso, momento, segundo) {
    if (yaTermino(caso, momento)) return null
    if (segundo === null) return LAMINA_QUIETA
    const { senaladas } = ensayoDe(caso, momento)
    const cuantas = Math.floor((segundo - ANTES) / PASO) + 1
    const visto = senaladas.slice(0, Math.max(0, cuantas))
    return { ...LAMINA_QUIETA, visto, dedo: visto.at(-1) ?? null }
  },
  abrir(hoja, caso, momento) {
    const { nivel, ensayo } = ensayoDe(caso, momento)
    return { ...hoja, abierto: yaTermino(caso, momento) ? null : claveDe(nivel, ensayo) }
  },
  totales: (_caso, hoja) => totalesDeVisoespacial(hoja),
  cotejarHoja(cotejo, { ensayos }, hoja) {
    for (const { nivel, ensayo, senaladas } of ensayos) {
      cotejarSecuencia<string>(cotejo, {
        donde: `Nivel ${nivel}, ensayo ${ensayo}`,
        regla: 'visoespacial.registro',
        suya: hoja.ensayos[claveDe(nivel, ensayo)] ?? [],
        correcta: senaladas,
        escribir: (figura) => figura,
        noEsta: 'Nada: no la señaló',
        porque: 'Cada figura lleva el número del lugar en que la señaló.',
      })
    }
  },
  consignas: () => [{ cuando: 'Con la lámina 1 delante', cita: 'visoespacial.consigna' }],
}
