import type { IdCita } from '../contenido/citas'
import { REGLAS, type IdRegla } from '../contenido/reglas'
import { escribirNumero, escribirReloj } from '../ui/textos'
import type { Definicion } from './definicion'
import {
  Cotejo,
  reglasDeDecision,
  type ComoSeEscribe,
  type Comparacion,
  type DatosDelCaso,
  type Decision,
  type Razon,
  type Trampa,
} from './tipos'

/** Lo que se escribe al pie de una hoja. `null` si quedó en blanco. */
export type Totales = Readonly<Record<string, number | null>>

export interface HojaConTotales {
  totales: Totales
}

/** Un dato que se calcula al calificar, con los errores de cuenta que se pueden reconocer. */
export interface Total extends ComoSeEscribe {
  clave: string
  rotulo: string
  valor: number
  regla: IdRegla
  porque: string
  trampas?: readonly Trampa[]
  /** Más motivos, además de la cuenta. */
  razones?: readonly Razon[]
}

/** Cómo se mide una parte de la aplicación. */
export interface Reloj {
  /** Segundo en que hay que detener a la persona. */
  limite: number | null
  /** Total en el que se escribe el tiempo. `null` si solo importa el límite. */
  casilla: string | null
  reglas: { limite: IdRegla; tiempo: IdRegla }
}

/** Una parte de la aplicación que corre con el reloj de la persona: un ensayo, una tarea. */
export interface Acto {
  tipo: 'acto'
  donde: string
  /** Lo que hace quien practica antes de empezar: decir la consigna, leer la lista. */
  antes: string
  /** Lo último que se dice, y con lo que la persona empieza. */
  empezar: string
  /** Segundo en que la persona termina. `null` si sigue hasta que la detengan. */
  termina: number | null
  /** `null` si no se toma el tiempo. */
  reloj: Reloj | null
}

/** Algo que se decide sin que nadie corrija hasta el final. */
export interface Alto {
  tipo: 'decision'
  donde: string
  pregunta: Extract<Decision, { tipo: 'opcion' }>
}

export type Momento = Acto | Alto

export function detenerse(donde: string, pregunta: Decision): Alto {
  if (pregunta.tipo !== 'opcion') throw new Error('En el reto solo se decide entre opciones')
  return { tipo: 'decision', donde, pregunta }
}

export interface Medida {
  /** Lo que marcaba el cronómetro de quien practica al detenerlo. */
  cronometro: number | null
  /** Segundo de la persona en que se la detuvo. */
  suspendido: number | null
}

/** Lo que queda de un reto: la hoja que se llenó, lo que se decidió y los tiempos tomados. */
export interface RegistroEnVivo<H> {
  hoja: H
  /** Por número de momento. */
  decidido: Readonly<Record<number, string>>
  medidas: Readonly<Record<number, Medida>>
}

/** Lo que hubo que decir, para compararlo al final con lo que se dijo de memoria. */
export interface Consigna {
  cuando: string
  cita: IdCita
}

/** El reto de una subprueba, sin pantallas: qué pasa, qué se ve y cómo se corrige. */
export interface Reto<C, M, H extends HojaConTotales> {
  momentos: (caso: C) => readonly Momento[]
  /** La mesa en un segundo de un momento. `null`: antes de empezar. */
  mesaEn: (caso: C, momento: number, segundo: number | null) => M | null
  /** Prepara la hoja al llegar a un momento: por ejemplo, la columna en la que se anota. */
  abrir?: (hoja: H, caso: C, momento: number) => H
  /** Lo que se escribe solo, porque lo que se ensaya es clasificarlo. */
  transcribir?: (hoja: H, caso: C, momento: number, segundo: number) => H
  /** Los totales de una hoja, calculados con el motor. */
  totales: (caso: C, hoja: H) => readonly Total[]
  /** Compara lo anotado, fila por fila. Los tiempos, las decisiones y los totales van aparte. */
  cotejarHoja: (cotejo: Cotejo, caso: C, hoja: H) => void
  consignas: (caso: C) => readonly Consigna[]
}

/**
 * Si una cifra escrita es la que tocaba. Con decimales vale redondear o cortar donde se quiera:
 * 4.75 puede escribirse 4.8 o 4.7, pero no 4.72.
 */
export function esLaMismaCifra(escrita: number, correcta: number): boolean {
  const decimales = String(escrita).split('.')[1]?.length ?? 0
  const diferencia = Math.abs(escrita - correcta)
  return diferencia < 1e-9 || (decimales > 0 && diferencia < 10 ** -decimales - 1e-9)
}

export const vacio = (valor: number | null | undefined) =>
  valor === null || valor === undefined ? 'en blanco' : escribirNumero(valor)

function cotejarDecisiones(
  cotejo: Cotejo,
  momentos: readonly Momento[],
  decidido: RegistroEnVivo<unknown>['decidido'],
): void {
  momentos.forEach((momento, i) => {
    if (momento.tipo !== 'decision') return
    const { pregunta, donde } = momento
    const elegida = pregunta.opciones.find(({ texto }) => texto === decidido[i])
    if (elegida?.correcta) return reglasDeDecision(pregunta).forEach((regla) => cotejo.bien(regla))
    const correcta = pregunta.opciones.find((opcion) => opcion.correcta)!
    cotejo.mal({
      regla: elegida?.regla ?? pregunta.regla,
      donde,
      tuyo: elegida?.texto ?? 'Sin responder',
      correcto: correcta.texto,
      porque: elegida?.porque ?? correcta.porque,
    })
  })
}

/** Si se detuvo a la persona cuando tocaba. Devuelve si terminó por su cuenta. */
export function cotejarLimite(
  cotejo: Cotejo,
  { donde, termina, limite, suspendido, tolerancia, regla, porque }: {
    donde: string
    termina: number | null
    limite: number | null
    suspendido: number | null
    tolerancia: number
    regla: IdRegla
    porque: string
  },
): boolean {
  const seCumple = limite !== null && (termina === null || termina > limite)
  if (!seCumple && suspendido === null) return true
  const bien = seCumple && suspendido !== null && Math.abs(limite - suspendido) <= tolerancia
  cotejo.comparar({
    regla,
    donde,
    tuyo: bien
      ? 'Suspender'
      : suspendido === null
        ? 'No suspendiste'
        : `Suspendiste a los ${escribirReloj(suspendido)}`,
    correcto: seCumple || termina === null ? 'Suspender' : `Terminó en ${escribirReloj(termina)}`,
    porque,
  })
  return false
}

/** Si el cronómetro se puso en marcha y se detuvo a tiempo. */
export function cotejarCronometro(
  cotejo: Cotejo,
  { donde, termina, cronometro, tolerancia, regla, porque }: {
    donde: string
    termina: number
    cronometro: number | null
    tolerancia: number
    regla: IdRegla
    porque: string
  },
): void {
  if (cronometro !== null && Math.abs(cronometro - termina) <= tolerancia) return cotejo.bien(regla)
  cotejo.mal({
    regla,
    donde,
    tuyo: cronometro === null ? 'Sin medir' : escribirReloj(cronometro),
    correcto: escribirReloj(termina),
    porque,
  })
}

/**
 * El tiempo escrito frente a lo que marcaba el propio cronómetro: medir mal y convertir mal son
 * errores distintos.
 */
export function cotejarSegundos(
  cotejo: Cotejo,
  { donde, regla, marca, escrito }: {
    donde: string
    regla: IdRegla
    marca: number | null
    escrito: number | null | undefined
  },
): void {
  if (marca === null) return
  const bien = typeof escrito === 'number' && Math.abs(escrito - marca) <= 1
  // Por debajo del minuto no hay nada que convertir: acertar no demuestra nada.
  if (bien && marca < 60) return
  cotejo.comparar({
    regla,
    donde,
    tuyo: bien ? 'Bien convertido' : vacio(escrito),
    correcto: bien ? 'Bien convertido' : `${Math.round(marca)}`,
    porque: `Tu cronómetro marcaba ${escribirReloj(marca)}, que son ${Math.round(marca)} segundos.`,
  })
}

/**
 * Los totales se comprueban contra la hoja de quien practica, calificada por el motor: así un
 * error al anotar no se cobra otra vez al sumar. Si el número delata cómo se llegó a él, se dice.
 */
function cotejarTotales(
  cotejo: Cotejo,
  correctos: readonly Total[],
  suyos: Totales,
  { conLaHojaBuena }: { conLaHojaBuena: Totales },
): void {
  for (const { clave, rotulo, valor, regla, porque, trampas = [], tambien = [] } of correctos) {
    const suyo = suyos[clave]
    const escrito = (otro: number) => typeof suyo === 'number' && esLaMismaCifra(suyo, otro)
    if ([valor, ...tambien].some(escrito)) {
      cotejo.bien(regla)
      continue
    }
    const trampa = trampas.find((una) => una.valor !== valor && escrito(una.valor))
    cotejo.mal({
      regla: trampa?.regla ?? regla,
      donde: rotulo,
      tuyo: vacio(suyo),
      correcto:
        conLaHojaBuena[clave] === valor
          ? escribirNumero(valor)
          : `${escribirNumero(valor)}, con lo que anotaste`,
      porque: trampa?.porque ?? porque,
    })
  }
}

/** La corrección de un reto, siempre en el mismo orden: decisiones, hoja, tiempos y totales. */
export function compararReto<C extends DatosDelCaso, M, H extends HojaConTotales>(
  { guion, reto: { momentos, cotejarHoja, totales } }: Pick<Definicion<C, M, H>, 'guion' | 'reto'>,
  caso: C,
  { hoja, decidido, medidas }: RegistroEnVivo<H>,
  tolerancia: number,
): Comparacion {
  const cotejo = new Cotejo()
  const suyos = momentos(caso)
  cotejarDecisiones(cotejo, suyos, decidido)
  cotejarHoja(cotejo, caso, hoja)
  suyos.forEach((momento, i) => {
    if (momento.tipo !== 'acto' || !momento.reloj) return
    const { donde, termina, reloj } = momento
    const { limite, casilla, reglas } = reloj
    const { cronometro, suspendido } = medidas[i] ?? { cronometro: null, suspendido: null }
    const termino = cotejarLimite(cotejo, {
      donde,
      termina,
      limite,
      suspendido,
      tolerancia,
      regla: reglas.limite,
      porque: REGLAS[reglas.limite].hacer,
    })
    if (casilla === null) return
    if (termino && termina !== null) {
      cotejarCronometro(cotejo, {
        donde,
        termina,
        cronometro,
        tolerancia,
        regla: reglas.tiempo,
        porque: REGLAS[reglas.tiempo].hacer,
      })
    }
    cotejarSegundos(cotejo, {
      donde: `Tiempo. ${donde}`,
      regla: reglas.tiempo,
      marca: cronometro ?? suspendido,
      escrito: hoja.totales[casilla],
    })
  })
  cotejarTotales(cotejo, totales(caso, hoja), hoja.totales, {
    conLaHojaBuena: guion(caso).at(-1)!.escena.hoja.totales,
  })
  return cotejo
}
