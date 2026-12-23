import { createHash } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CITAS, type IdCita } from '../src/contenido/citas'
import { REGLAS } from '../src/contenido/reglas'
import { escribirFuente, type Cita, type Fuente } from '../src/contenido/tipos'
import { igualar, leerParrafos } from './ayudas/word'

const WORD = 'material/BANFE-2_Manual_Corregido.docx'
/** Huellas de las citas que ya se encontraron en el Word. En Vercel no hay `material/`. */
const COMPROBADAS = 'pruebas/citas-comprobadas.json'

const citas = Object.entries(CITAS) as [IdCita, Cita][]
const huella = ({ texto, fuente }: Cita) =>
  createHash('sha256').update(`${igualar(texto)}\n${escribirFuente(fuente)}`).digest('hex')

/** Dónde empieza y acaba cada sección del manual, por sus títulos. */
const SECCIONES: Record<string, [desde: RegExp, hasta: RegExp]> = {
  '1 Conceptos generales': [/^Esta segunda edición de la Batería/, /^INTRODUCCIÓN$/],
  '1 Introducción': [/^INTRODUCCIÓN$/, /^NEUROANATOMÍA FUNCIONAL/],
  '1 Neuroanatomía funcional de los lóbulos frontales': [
    /^NEUROANATOMÍA FUNCIONAL/,
    /^■ Neurodesarrollo de la corteza prefrontal$/,
  ],
  '1 Neurodesarrollo de la corteza prefrontal': [
    /^■ Neurodesarrollo de la corteza prefrontal$/,
    /^■ /,
  ],
  '1 Corteza prefrontal dorsolateral': [/^■ Corteza prefrontal dorsolateral$/, /^■ /],
  '1 Corteza orbitofrontal': [/^■ Corteza orbitofrontal$/, /^■ /],
  '1 Corteza frontomedial': [/^■ Corteza frontomedial$/, /^DIFERENCIAS HEMISFÉRICAS$/],
  '1 Diferencias hemisféricas': [/^DIFERENCIAS HEMISFÉRICAS$/, /^EVALUACIÓN NEUROPSICOLÓGICA/],
  '1 Evaluación neuropsicológica de las funciones ejecutivas': [
    /^EVALUACIÓN NEUROPSICOLÓGICA/,
    /^SENSIBILIDAD AL DESARROLLO$/,
  ],
  '1 Sensibilidad al desarrollo': [
    /^SENSIBILIDAD AL DESARROLLO$/,
    /^COMPLEJIDAD VS PRECISIÓN NEUROPSICOLÓGICA$/,
  ],
  '1 Complejidad vs precisión neuropsicológica': [
    /^COMPLEJIDAD VS PRECISIÓN NEUROPSICOLÓGICA$/,
    /^ESTRUCTURA$/,
  ],
  '2 Estructura': [/^ESTRUCTURA$/, /^MAPA CONCEPTUAL$/],
  '2 Mapa conceptual': [/^MAPA CONCEPTUAL$/, /^DESCRIPCIÓN DE LAS PRUEBAS/],
  '2 Descripción de las pruebas Laberintos': [/^■ Laberintos$/, /^■ Juego de cartas$/],
  '2 Descripción de las pruebas Clasificación de cartas': [
    /^■ Clasificación de cartas$/,
    /^Tabla 2-2\./,
  ],
  '2 Tabla 2-2': [/^Tabla 2-2\./, /^■ Clasificaciones semánticas$/],
  '2 Descripción de las pruebas Señalamiento autodirigido': [
    /^■ Señalamiento autodirigido$/,
    /^■ Memoria de trabajo visoespacial$/,
  ],
  '2 Descripción de las pruebas Memoria de trabajo visoespacial': [
    /^■ Memoria de trabajo visoespacial$/,
    /^■ Ordenamiento alfabético de palabras$/,
  ],
  '2 Descripción de las pruebas Ordenamiento alfabético de palabras': [
    /^■ Ordenamiento alfabético de palabras$/,
    /^■ Clasificación de cartas$/,
  ],
  '2 Descripción de las pruebas Resta y suma consecutiva': [
    /^■ Resta y suma consecutiva$/,
    /^■ /,
  ],
  '2 Descripción de las pruebas Efecto Stroop': [/^■ Efecto Stroop$/, /^■ Laberintos$/],
  '2 Descripción de las pruebas Fluidez verbal': [/^■ Fluidez verbal$/, /^■ /],
  '2 Descripción de las pruebas Selección de refranes': [/^■ Selección de refranes$/, /^■ /],
  '2 Descripción de las pruebas Clasificaciones semánticas': [
    /^■ Clasificaciones semánticas$/,
    /^■ /,
  ],
  '2 Descripción de las pruebas Juego de cartas': [/^■ Juego de cartas$/, /^■ /],
  '2 Descripción de las pruebas Torre de Hanoi': [/^■ Torre de Hanoi$/, /^■ /],
  '2 Descripción de las pruebas Metamemoria': [
    /^■ Metamemoria$/,
    /^CUESTIONARIO NEUROPSICOLÓGICO DE DAÑO FRONTAL$/,
  ],
  '3 Confiabilidad y validez': [
    /^CONFIABILIDAD Y VALIDEZ$/,
    /^CARACTERÍSTICAS DE LA MUESTRA$/,
  ],
  '3 Características de la muestra': [
    /^CARACTERÍSTICAS DE LA MUESTRA$/,
    /^FUNCIONES EJECUTIVAS Y OTROS PROCESOS COGNITIVOS$/,
  ],
  '3 Funciones ejecutivas y otros procesos cognitivos': [
    /^FUNCIONES EJECUTIVAS Y OTROS PROCESOS COGNITIVOS$/,
    /^MATERIALES$/,
  ],
  '4 Criterios de aplicación': [/^CRITERIOS DE APLICACIÓN$/, /^TIEMPO DE APLICACIÓN$/],
  '4 Laberintos': [/^1\. Laberintos$/, /^2\. Señalamiento autodirigido$/],
  '4 Señalamiento autodirigido': [
    /^2\. Señalamiento autodirigido$/,
    /^3\. Ordenamiento alfabético de palabras$/,
  ],
  '4 Ordenamiento alfabético de palabras': [
    /^3\. Ordenamiento alfabético de palabras$/,
    /^4\. Resta consecutiva$/,
  ],
  '4 Resta consecutiva': [/^4\. Resta consecutiva$/, /^5\. Suma consecutiva$/],
  '4 Suma consecutiva': [/^5\. Suma consecutiva$/, /^6\. Clasificación de cartas$/],
  '4 Memoria de trabajo visoespacial': [
    /^14\. Memoria de trabajo visoespacial$/,
    /^15\. Efecto Stroop Forma B$/,
  ],
  '4 Efecto Stroop Forma A': [/^8\. Efecto Stroop Forma A$/, /^9\. Fluidez verbal$/],
  '4 Efecto Stroop Forma B': [
    /^15\. Efecto Stroop Forma B$/,
    /^CÁLCULO DE PUNTUACIONES NATURALES$/,
  ],
  '4 Clasificación de cartas': [
    /^6\. Clasificación de cartas$/,
    /^7\. Clasificaciones semánticas$/,
  ],
  '4 Clasificaciones semánticas': [
    /^7\. Clasificaciones semánticas$/,
    /^8\. Efecto Stroop Forma A$/,
  ],
  '4 Fluidez verbal': [/^9\. Fluidez verbal$/, /^10\. /],
  '4 Juego de cartas': [/^10\. Juego de cartas$/, /^11\. /],
  '4 Selección de refranes': [/^11\. Selección de refranes$/, /^12\. /],
  '4 Torre de Hanoi': [/^12\. Torre de Hanoi$/, /^13\. /],
  '4 Metamemoria': [/^13\. Metamemoria$/, /^14\. /],
  '4 Cálculo de puntuaciones naturales': [
    /^CÁLCULO DE PUNTUACIONES NATURALES$/,
    /^CÁLCULO DE PUNTUACIONES NORMALIZADAS$/,
  ],
  '4 Cálculo de puntuaciones normalizadas': [
    /^CÁLCULO DE PUNTUACIONES NORMALIZADAS$/,
    /^PERFIL GENERAL DE EJECUCIÓN$/,
  ],
  '4 Perfil general de ejecución': [
    /^PERFIL GENERAL DE EJECUCIÓN$/,
    /^CUESTIONARIO NEUROPSICOLÓGICO DE DAÑO FRONTAL$/,
  ],
  '4 Caso de estudio': [/^CASO DE ESTUDIO$/, /^Figura 4-1\./],
}

function seccionDe(fuente: Fuente): [RegExp, RegExp] {
  if (fuente.obra !== 'manual') throw new Error('Las citas literales son del manual')
  const parte = 'parte' in fuente ? fuente.parte : undefined
  const clave = `${fuente.capitulo} ${fuente.seccion}`
  const seccion = SECCIONES[`${clave} ${parte}`] ?? SECCIONES[clave]
  if (!seccion) throw new Error(`Falta decir dónde está la sección «${clave}»`)
  return seccion
}

describe('citas literales', () => {
  it.runIf(existsSync(WORD))('cada una está en el Word, en la sección que dice', () => {
    const parrafos = leerParrafos(readFileSync(WORD))
    const perdidas = citas.filter(([, { texto, fuente }]) => {
      const [desde, hasta] = seccionDe(fuente)
      const inicio = parrafos.findIndex((parrafo) => desde.test(parrafo))
      const fin = parrafos.findIndex((parrafo, i) => i > inicio && hasta.test(parrafo))
      expect(inicio, String(desde)).toBeGreaterThan(-1)
      expect(fin, String(hasta)).toBeGreaterThan(inicio)
      return !parrafos.slice(inicio, fin).some((parrafo) => parrafo.includes(igualar(texto)))
    })
    expect(perdidas.map(([id]) => id)).toEqual([])
    // Solo se puede apuntar una cita nueva donde está el Word y después de encontrarla.
    if (process.env.APUNTAR_CITAS) {
      const huellas = Object.fromEntries(citas.map(([id, cita]) => [id, huella(cita)]))
      writeFileSync(COMPROBADAS, `${JSON.stringify(huellas, null, 2)}\n`)
    }
  })

  it('todas están comprobadas (si falta alguna: APUNTAR_CITAS=1 npm test, con material/)', () => {
    const huellas = JSON.parse(readFileSync(COMPROBADAS, 'utf8')) as Record<string, string>
    expect(Object.fromEntries(citas.map(([id, cita]) => [id, huella(cita)]))).toEqual(huellas)
  })

  it('no hay citas sueltas: cada regla se apoya en una', () => {
    for (const { cita } of Object.values(REGLAS)) expect(CITAS[cita]).toBeDefined()
  })
})
