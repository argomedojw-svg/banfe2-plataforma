import { describe, expect, it } from 'vitest'
import { CITAS } from '../src/contenido/citas'
import { CON_FICHA, pantallaDe } from '../src/contenido/fichas'
import { nombrarDeQue } from '../src/contenido/deQue'
import {
  TARJETAS,
  tarjetaDe,
  TEMAS,
  type TarjetaSituada,
} from '../src/contenido/tarjetas'
import { leccionDe } from '../src/contenido/teoria'
import { alcanceDe } from '../src/contenido/teoria/edades'
import { puntuacionesDe } from '../src/contenido/areas'
import {
  BLOQUES,
  calificarSerie,
  CASILLAS_DEL_JUEGO,
  castigoDeBloque,
  DATOS,
  esColumnaDeColor,
  FILAS_STROOP,
  COLUMNAS_STROOP,
  limiteDeTiempo,
  LIMITE_DE_FLUIDEZ,
  MAXIMO_STROOP,
  minimoDeHanoi,
  REFRANES,
  puntosDeRefran,
  SERIES,
  type Variable,
} from '../src/motor'
import {
  contarTarjetas,
  INTERVALOS,
  NUEVAS_POR_DIA,
  POR_SESION,
  proximoDia,
  repasar,
  sesionDeHoy,
  sumarDias,
  type Repaso,
} from '../src/estudio/tarjetas'

const reves = (id: string): string => {
  const tarjeta = tarjetaDe(id)
  if (!tarjeta || !('reves' in tarjeta)) throw new Error(`No existe ${id}, o su respuesta es una cita`)
  return tarjeta.reves
}

describe('tarjetas', () => {
  it('no se repite ninguna y todas llevan a una pantalla que existe', () => {
    expect(new Set(TARJETAS.map(({ id }) => id)).size).toBe(TARJETAS.length)
    expect(TARJETAS.length).toBeGreaterThan(100)
    for (const { id, de, pantalla } of TARJETAS) {
      const existe = de === 'general' ? leccionDe(pantalla) : pantallaDe(de, pantalla)
      expect(existe, id).toBeDefined()
    }
    const preguntas = TARJETAS.map(({ de, frente }) => `${nombrarDeQue(de)}: ${frente}`)
    expect(new Set(preguntas).size).toBe(preguntas.length)
  })

  it('la consigna se responde con el texto del manual, y lo que no puede faltar está en él', () => {
    const consignas = TARJETAS.filter(
      (una): una is TarjetaSituada & { claves: readonly string[]; cita: keyof typeof CITAS } =>
        'claves' in una,
    )
    expect(consignas.every(({ tema }) => tema === 'consigna')).toBe(true)
    expect(consignas).toHaveLength(TARJETAS.filter(({ tema }) => tema === 'consigna').length)
    for (const { id, cita, claves } of consignas) {
      const { texto } = CITAS[cita]
      let desde = 0
      for (const clave of claves) {
        const lugar = texto.indexOf(clave, desde)
        expect(lugar, `${id}: «${clave}»`).toBeGreaterThanOrEqual(desde)
        desde = lugar + clave.length
      }
    }
  })

  it('caben de una mirada', () => {
    for (const tarjeta of TARJETAS) {
      expect(tarjeta.frente.length, tarjeta.id).toBeLessThan(95)
      if ('reves' in tarjeta) expect(tarjeta.reves.length, tarjeta.id).toBeLessThan(190)
    }
  })

  it('cada subprueba tiene consigna, tiempo y criterios; y edades, si no se aplica igual a todas', () => {
    for (const subprueba of CON_FICHA) {
      const temas = TARJETAS.filter(({ de }) => de === subprueba).map(({ tema }) => tema)
      const siempreIgual = DATOS.grupos.every(({ id }) => alcanceDe(subprueba, id) === 'entera')
      for (const tema of TEMAS) {
        if (tema === 'edad' && siempreIgual) continue
        expect(temas, `${subprueba}: ${tema}`).toContain(tema)
      }
    }
  })
})

describe('las cifras de las tarjetas son las del motor', () => {
  const minutos = (variable: Variable, edad: number) => (limiteDeTiempo(variable, edad) ?? 0) / 60

  it('tiempos', () => {
    for (const subprueba of CON_FICHA) {
      const texto = reves(`tiempo/${subprueba}.limite`)
      const tiempos = puntuacionesDe(subprueba).filter(({ variable }) => limiteDeTiempo(variable, 30))
      if (tiempos.length === 0) {
        // Sin tiempo que anotar: o no hay límite, o el límite es la propia tarea.
        const esperado = { fluidez: `${LIMITE_DE_FLUIDEZ / 60} minuto`, semanticas: '5 minutos', juego: '5 minutos' }
        expect(texto).toContain(esperado[subprueba as 'fluidez'] ?? 'No hay límite')
        continue
      }
      for (const { variable } of tiempos) {
        const [joven, mayor] = [minutos(variable, 7), minutos(variable, 8)]
        // La torre de cuatro discos no se aplica con 7 años.
        if (variable !== 'hanoi4_tiempo') expect(texto, subprueba).toContain(`${joven} minutos`)
        if (joven !== mayor) expect(texto, subprueba).toContain(`A los ${mayor}, desde los 8`)
      }
    }
    expect(reves('tiempo/juego.limite')).toContain(`${CASILLAS_DEL_JUEGO} casillas`)
    // Las dos que cambian con la edad, y ninguna más.
    const cambian = CON_FICHA.filter((id) =>
      puntuacionesDe(id).some(({ variable }) => limiteDeTiempo(variable, 7) !== limiteDeTiempo(variable, 8)),
    )
    expect(cambian).toEqual(['laberintos', 'hanoi'])
    const deDiez = CON_FICHA.filter((id) =>
      puntuacionesDe(id).some(({ variable }) => limiteDeTiempo(variable, 30) === 600),
    )
    expect(deDiez).toEqual(['cartas'])
  })

  it('edades', () => {
    const en = (grupo: (typeof DATOS.grupos)[number]['id'], alcance: string) =>
      CON_FICHA.filter((id) => alcanceDe(id, grupo) === alcance)
    const noSeAplican = en('6-7', 'no')
    expect(noSeAplican).toEqual(['ordenamiento', 'resta', 'suma', 'stroop-a', 'refranes', 'stroop-b'])
    expect(CON_FICHA.length - noSeAplican.length).toBe(9)
    expect(en('8-9', 'no')).toEqual(['refranes'])
    expect(en('8-9', 'recortada')).toEqual(['ordenamiento', 'resta', 'hanoi'])
    expect(en('10-11', 'entera')).toHaveLength(15)
    expect(en('31-55_esc4-9', 'recortada')).toEqual(['ordenamiento'])
  })

  it('criterios', () => {
    expect(calificarSerie('resta100', [93, 86, 78, 71])).toMatchObject({ aciertos: 3, errores: 1 })
    expect(calificarSerie('suma', [6, 11, 17, 22])).toMatchObject({ aciertos: 3, errores: 1 })
    expect(reves('criterio/resta.maximo')).toBe(
      `${SERIES.resta40.maximo} en 40 − 3 y ${SERIES.resta100.maximo} en 100 − 7.`,
    )
    expect(reves('criterio/suma.maximo')).toContain(`${SERIES.suma.maximo}`)
    expect(reves('criterio/stroop-a.maximo')).toContain(`${MAXIMO_STROOP}`)
    expect([COLUMNAS_STROOP, FILAS_STROOP]).toEqual([14, 6])
    expect([1, 2, 3, 4].map((columna) => esColumnaDeColor(columna - 1))).toEqual([false, true, false, true])
    expect(BLOQUES.map(castigoDeBloque)).toEqual([2, 3, 5, 8, 12])
    expect([minimoDeHanoi(3), minimoDeHanoi(4)]).toEqual([7, 15])
    const puntos = REFRANES.map((_, i) =>
      (['a', 'b', 'c'] as const).map((letra) => puntosDeRefran(i + 1, letra)),
    )
    expect(puntos[1]).toEqual([0, 0, 1])
    expect(puntos[4]!.slice(0, 2)).toEqual([1, 1])
    for (const i of [0, 2, 3]) expect([...puntos[i]!].sort()).toEqual([0, 0.5, 1])
  })
})

describe('repetición espaciada', () => {
  const HOY = '2026-12-30'
  const nueva = repasar(undefined, 'si', HOY)

  it('saberla la aleja cada vez más, hasta dieciséis días', () => {
    let [repaso, dia]: [Repaso | undefined, string] = [undefined, HOY]
    const esperas: number[] = []
    for (let vez = 0; vez < 6; vez++) {
      repaso = repasar(repaso, 'si', dia)
      const antes = dia
      dia = repaso.toca
      esperas.push((Date.parse(dia) - Date.parse(antes)) / 86_400_000)
    }
    expect(esperas).toEqual([...INTERVALOS.slice(1), 16])
    expect(nueva).toEqual({ caja: 1, toca: '2026-12-31', desde: HOY, visto: HOY })
  })

  it('fallarla la trae hoy mismo; dudar la deja donde estaba', () => {
    const lejos: Repaso = { caja: 4, toca: HOY, desde: '2026-12-01', visto: '2026-12-22' }
    expect(repasar(lejos, 'no', HOY)).toEqual({ ...lejos, caja: 0, toca: HOY, visto: HOY })
    expect(repasar(lejos, 'dudando', HOY)).toEqual({ ...lejos, toca: '2027-01-07', visto: HOY })
    expect(repasar(undefined, 'dudando', HOY).toca).toBe('2026-12-31')
  })

  it('repasarla antes de tiempo no la adelanta, salvo que falle', () => {
    expect(repasar({ ...nueva, toca: '2027-01-03' }, 'si', HOY)).toMatchObject({ caja: 1, toca: '2027-01-03' })
    expect(repasar({ ...nueva, toca: '2027-01-03' }, 'no', HOY)).toMatchObject({ caja: 0, toca: HOY })
  })

  it('cada día, primero lo que vuelve y después hasta diez nuevas', () => {
    const ids = Array.from({ length: 60 }, (_, i) => `t${i}`)
    const deAyer = (caja: number, toca: string): Repaso => ({ caja, toca, desde: '2026-12-01', visto: '2026-12-02' })
    const repasos = { t3: deAyer(2, HOY), t5: deAyer(1, '2026-12-20'), t7: deAyer(1, '2027-01-01') }
    const sesion = sesionDeHoy(ids, repasos, HOY)
    expect(sesion.vuelven).toEqual(['t5', 't3'])
    expect(sesion.nuevas).toEqual(ids.filter((id) => !(id in repasos)).slice(0, NUEVAS_POR_DIA))
    expect(contarTarjetas(ids, repasos, HOY)).toEqual({ total: 60, vistas: 3, aprendidas: 0, vuelven: 2 })
    // Las empezadas hoy gastan el cupo, y se pueden pedir más.
    const empezadas = Object.fromEntries(ids.slice(0, 8).map((id) => [id, nueva]))
    expect(sesionDeHoy(ids, empezadas, HOY).nuevas).toHaveLength(2)
    expect(sesionDeHoy(ids, empezadas, HOY, 10).nuevas).toHaveLength(12)
    expect(proximoDia(ids, empezadas)).toBe('2026-12-31')
    expect(proximoDia(ids, {})).toBeNull()
    // Si se acumulan, una sesión no pasa de treinta.
    const atrasadas = Object.fromEntries(ids.map((id) => [id, deAyer(1, '2026-12-20')]))
    expect(sesionDeHoy(ids, atrasadas, HOY)).toMatchObject({ nuevas: [] })
    expect(sesionDeHoy(ids, atrasadas, HOY).vuelven).toHaveLength(POR_SESION)
  })

  it('los días se suman en el calendario', () => {
    expect(sumarDias('2027-02-27', 2)).toBe('2027-03-01')
    expect(sumarDias('2026-12-31', 1)).toBe('2027-01-01')
  })
})
