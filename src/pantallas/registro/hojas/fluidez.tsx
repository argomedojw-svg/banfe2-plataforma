import { useRef, type FocusEvent, type KeyboardEvent } from 'react'
import { clasesDeVerbos } from '../../../detalle/calcular'
import { CLASES_DE_VERBO, type LineaAnotada } from '../../../detalle/hojas'
import { contarFluidez, EDAD_CON_CONTEXTO, type ClaseDeVerbo } from '../../../motor'
import { PieDeHoja } from '../../subpruebas/PieDeHoja'
import type { PropsDeHoja } from './piezas'

const LETRA: Record<ClaseDeVerbo, string> = {
  acierto: 'A',
  perseveración: 'P',
  intrusión: 'I',
  'sin regla': '−',
}

const NOMBRE: Record<ClaseDeVerbo, string> = {
  acierto: 'acierto',
  perseveración: 'perseveración',
  intrusión: 'intrusión',
  'sin regla': 'ni acierto ni intrusión',
}

const MAXIMO_DE_LINEAS = 120

/** Una línea por palabra. Siempre queda una libre al final. */
export function Fluidez({ hoja, alAnotar, cerrada, edad }: PropsDeHoja<'fluidez'>) {
  const { lineas } = hoja
  const clases = clasesDeVerbos(hoja)
  const lista = useRef<HTMLOListElement>(null)
  const cuantas = cerrada ? lineas.length : Math.min(lineas.length + 1, MAXIMO_DE_LINEAS)

  const cambiar = (lugar: number, cambio: Partial<LineaAnotada>) =>
    alAnotar({ lineas: lineas.map((una, i) => (i === lugar ? { ...una, ...cambio } : una)) })

  function escribir(lugar: number, palabra: string): void {
    if (lugar < lineas.length) return cambiar(lugar, { palabra, clase: null })
    if (palabra.trim() !== '') alAnotar({ lineas: [...lineas, { palabra, clase: null }] })
  }

  /**
   * Al salir de una línea se quitan los espacios sobrantes. Las que quedaron vacías, solo al salir
   * de la lista: antes correrían de sitio a la que se acaba de pulsar.
   */
  function limpiar({ relatedTarget }: FocusEvent<HTMLElement>): void {
    const sigueDentro = lista.current?.contains(relatedTarget) ?? false
    const limpias = lineas
      .map((una) => ({ ...una, palabra: una.palabra.trim() }))
      .filter(({ palabra }) => sigueDentro || palabra !== '')
    if (JSON.stringify(limpias) !== JSON.stringify(lineas)) alAnotar({ lineas: limpias })
  }

  function moverse(evento: KeyboardEvent<HTMLInputElement>, lugar: number): void {
    const salto = { Enter: 1, ArrowDown: 1, ArrowUp: -1 }[evento.key]
    if (!salto) return
    evento.preventDefault()
    lista.current?.querySelectorAll('input')[lugar + salto]?.focus()
  }

  const { intrusiones } = contarFluidez(clases)
  const sinRegla = clases.filter((clase) => clase === 'sin regla').length
  const conContexto = edad <= EDAD_CON_CONTEXTO

  return (
    <>
      <ol className="verbos-anotados" ref={lista} onBlur={limpiar}>
        {Array.from({ length: cuantas }, (_, i) => {
          const linea = lineas[i]
          const clase = clases[i] ?? null
          return (
            <li key={i} data-por-decidir={(linea && clase === null) || undefined}>
              <input
                className="entrada"
                aria-label={`Palabra ${i + 1}`}
                autoComplete="off"
                maxLength={80}
                value={linea?.palabra ?? ''}
                onChange={({ target }) => escribir(i, target.value)}
                onKeyDown={(evento) => moverse(evento, i)}
              />
              {linea && (
                <span
                  role="group"
                  aria-label={`${linea.palabra}: ${clase ? NOMBRE[clase] : 'falta decidir qué es'}`}
                >
                  {CLASES_DE_VERBO.filter(
                    (una) => una !== 'sin regla' || !conContexto || una === clase,
                  ).map((una) => (
                    <button
                      key={una}
                      type="button"
                      aria-label={NOMBRE[una]}
                      aria-pressed={una === clase}
                      onClick={() => cambiar(i, { clase: una === linea.clase ? null : una })}
                    >
                      {LETRA[una]}
                    </button>
                  ))}
                </span>
              )}
            </li>
          )
        })}
      </ol>
      <PieDeHoja
        casillas={[
          ['intrusiones', 'Intrusiones'],
          ...(conContexto ? [] : [['sin-regla', 'Ni acierto ni intrusión'] as const]),
        ]}
        totales={lineas.length === 0 ? {} : { intrusiones, 'sin-regla': sinRegla }}
      />
      <p className="nota">
        A, acierto. P, perseveración. I, intrusión.{' '}
        {!conContexto &&
          '−, ni acierto ni intrusión: un verbo conjugado o con contexto, que a esta edad el manual no clasifica. '}
        La aplicación no entiende las palabras: propone P si se repite tal cual y A si termina como un
        infinitivo. Revísalo, porque «mar» también termina así.
      </p>
    </>
  )
}
