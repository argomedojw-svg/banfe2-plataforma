import { useEffect, useState, type CSSProperties } from 'react'
import { POSTES, type DiscosDeHanoi, type Lugar, type Torres } from '../../motor'
import { HANOI } from '../../practica/hanoi'
import { leCorrespondenCuatro, type MovimientoConHora } from '../../practica/hanoi/casos'
import { POR_MOVIMIENTO, type MesaDeHanoi } from '../../practica/hanoi/guion'
import { FILAS_DE_RAYAS, rayar, type HojaDeHanoi } from '../../practica/hanoi/hoja'
import { contar } from '../../ui/textos'
import { crearTaller } from './taller'

/* ---------- La torre, vista por la persona ---------- */

const NOMBRE_DEL_POSTE: Record<Lugar, string> = {
  A: 'primer poste',
  B: 'poste del medio',
  C: 'último poste',
  mano: 'en la mano',
}

function describirTorres(torres: Torres): string {
  const partes = POSTES.flatMap((poste) => {
    const cuantos = torres[poste].length
    return cuantos === 0
      ? []
      : [`${NOMBRE_DEL_POSTE[poste]}: de abajo arriba, ${torres[poste].join(', ')}`]
  })
  if (torres.mano.length > 0) partes.push(`en la mano: ${torres.mano.join(', ')}`)
  return partes.length === 0
    ? 'Los tres postes están vacíos.'
    : `Los discos, por tamaño: 1 es el más pequeño. ${partes.join('. ')}.`
}

/** Los postes y los discos, de frente. */
export function TorreDeHanoi({
  discos,
  torres,
  deDonde = null,
}: {
  discos: DiscosDeHanoi
  torres: Torres
  /** De qué poste salió lo que está en la mano: se queda encima de él. */
  deDonde?: Lugar | null
}) {
  const sobre = (lugar: Lugar) => Math.max(0, (POSTES as readonly Lugar[]).indexOf(lugar))
  const puestos = [...POSTES, 'mano' as const].flatMap((lugar) =>
    torres[lugar].map((disco, nivel) => ({
      disco,
      poste: lugar === 'mano' ? sobre(deDonde ?? 'B') : sobre(lugar),
      // Por encima de la punta de los postes, para que se vea que nadie lo soltó.
      nivel: lugar === 'mano' ? discos + 1 + nivel : nivel,
      enLaMano: lugar === 'mano' && nivel === 0,
    })),
  )
  return (
    <div className="torre-de-hanoi" style={{ '--discos': discos } as CSSProperties}>
      <p className="solo-lector">{describirTorres(torres)}</p>
      <div className="postes" aria-hidden="true">
        {POSTES.map((poste, i) => (
          <span key={poste} className="poste" style={{ '--poste': i } as CSSProperties} />
        ))}
        {puestos
          .sort((uno, otro) => uno.disco - otro.disco)
          .map(({ disco, poste, nivel, enLaMano }) => (
            <span
              key={disco}
              className="disco"
              style={{ '--disco': disco, '--poste': poste, '--nivel': nivel } as CSSProperties}
            >
              {/* La clave cambia con el sitio: el disco sube y baja cada vez que se mueve. */}
              <span key={`${poste}-${nivel}`} />
              {enLaMano && <b>En la mano</b>}
            </span>
          ))}
      </div>
      <ol className="rotulos-de-postes" aria-hidden="true">
        {POSTES.map((poste) => (
          <li key={poste}>{poste}</li>
        ))}
      </ol>
    </div>
  )
}

const sinMovimiento = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches

const nombrarError = ({ tipo1, tipo2, conOtroEnLaMano }: MovimientoConHora) =>
  [
    ...(tipo1 ? ['tipo 1'] : []),
    ...(tipo2 ? ['tipo 2'] : []),
    ...(conOtroEnLaMano ? ['con otro en la mano'] : []),
  ].join(' y ')

/** Los movimientos de un paso, uno detrás de otro. */
function Recorrido({
  discos,
  recorrido: { antes, pasos, desde, sinContar },
}: {
  discos: DiscosDeHanoi
  recorrido: NonNullable<MesaDeHanoi['recorrido']>
}) {
  const [hechos, setHechos] = useState(() => (sinMovimiento() ? pasos.length : 0))
  useEffect(() => {
    if (hechos >= pasos.length) return
    const espera = setTimeout(() => setHechos(hechos + 1), POR_MOVIMIENTO)
    return () => clearTimeout(espera)
  }, [hechos, pasos.length])

  const ultimo = pasos[hechos - 1]
  const levantado = pasos.slice(0, hechos).findLast(({ a }) => a === 'mano')
  let numero = desde - 1
  return (
    <div className="recorrido">
      <TorreDeHanoi
        discos={discos}
        torres={ultimo?.quedan ?? antes}
        deDonde={levantado?.de ?? null}
      />
      {!sinContar && (
        <ol className="movimientos-de-hanoi">
          {pasos.map((paso, i) => {
            if (paso.cuenta) numero += 1
            const error = nombrarError(paso)
            return (
              <li key={i} data-hecho={i < hechos || undefined}>
                <span className="secundario">{paso.cuenta ? numero : '–'}</span>{' '}
                <span>
                  {paso.de}
                  <span aria-hidden="true"> → </span>
                  <span className="solo-lector"> a </span>
                  {paso.a}
                </span>
                {paso.discos > 1 && <span> ({paso.discos} discos)</span>}
                {error && <b className="anotado">{error}</b>}
              </li>
            )
          })}
        </ol>
      )}
      <button
        type="button"
        className="boton boton-discreto boton-chico"
        disabled={hechos < pasos.length}
        onClick={() => setHechos(0)}
      >
        Ver otra vez
      </button>
    </div>
  )
}

function MesaDeLaTorre({ mesa: { discos, torres, recorrido } }: { mesa: MesaDeHanoi }) {
  return (
    <div className="mesa-de-hanoi">
      {recorrido ? (
        <Recorrido key={`${discos}-${recorrido.desde}`} discos={discos} recorrido={recorrido} />
      ) : (
        <TorreDeHanoi discos={discos} torres={torres} />
      )}
      <p className="nota">La torre, vista por la persona.</p>
    </div>
  )
}

/* ---------- La hoja: una raya por movimiento ---------- */

const POR_GRUPO = 5

/** Palotes de cinco en cinco, con el quinto cruzado, como se cuentan a mano. */
export function Palotes({ cuantos }: { cuantos: number }) {
  const grupos = Array.from({ length: Math.ceil(cuantos / POR_GRUPO) }, (_, i) =>
    Math.min(POR_GRUPO, cuantos - i * POR_GRUPO),
  )
  return (
    <span className="palotes">
      <span className="solo-lector">{contar(cuantos, 'raya', 'rayas')}</span>
      {grupos.map((trazos, i) => (
        <svg key={i} viewBox="0 0 24 20" aria-hidden="true">
          <path
            d={[
              ...Array.from(
                { length: Math.min(trazos, POR_GRUPO - 1) },
                (_, n) => `M${3.5 + n * 5} 2.5L${3 + n * 5} 17.5`,
              ),
              ...(trazos === POR_GRUPO ? ['M0.5 15.5L22 4.5'] : []),
            ].join('')}
          />
        </svg>
      ))}
    </span>
  )
}

/** El mínimo que trae impreso el protocolo. Con cuatro discos no coincide con el real. */
export const MINIMO_IMPRESO: Record<DiscosDeHanoi, number> = { 3: 7, 4: 14 }

function Problema({
  discos,
  hoja: { rayas, totales },
  alRayar,
}: {
  discos: DiscosDeHanoi
  hoja: Pick<HojaDeHanoi, 'rayas' | 'totales'>
  alRayar?: ((rayas: Partial<HojaDeHanoi['rayas'][DiscosDeHanoi]>) => void) | undefined
}) {
  const cifra = (nombre: string, clave: string) => (
    <div>
      <dt>{nombre}</dt>
      <dd className="anotado">{totales[`${clave}-${discos}`]}</dd>
    </div>
  )
  return (
    <div className="problema-de-hanoi" role="group" aria-label={`Problema con ${discos} discos`}>
      <p className="titulo-de-lista">Problema con {discos} discos</p>
      <div>
        <ul>
          {FILAS_DE_RAYAS.map(([clave, nombre]) => {
            const cuantas = rayas[discos][clave]
            const rotulo = (
              <span>
                {nombre}
                {clave === 'movimientos' && (
                  <small className="secundario"> (mínimo {MINIMO_IMPRESO[discos]})</small>
                )}
              </span>
            )
            return (
              <li key={clave}>
                {alRayar ? (
                  <>
                    <button
                      type="button"
                      className="fila-de-rayas"
                      onClick={() => alRayar({ [clave]: cuantas + 1 })}
                    >
                      <span className="solo-lector">Añadir una raya: </span>
                      {rotulo}
                      <Palotes cuantos={cuantas} />
                    </button>
                    <button
                      type="button"
                      className="quitar-raya"
                      disabled={cuantas === 0}
                      onClick={() => alRayar({ [clave]: cuantas - 1 })}
                    >
                      <span aria-hidden="true">−</span>
                      <span className="solo-lector">Quitar una raya de {nombre}</span>
                    </button>
                  </>
                ) : (
                  <div className="fila-de-rayas">
                    {rotulo}
                    <Palotes cuantos={cuantas} />
                  </div>
                )}
                <b className="anotado">{totales[`${clave}-${discos}`]}</b>
              </li>
            )
          })}
        </ul>
        <dl>
          {cifra('Tiempo total', 'tiempo')}
          {cifra('Total errores', 'errores')}
        </dl>
      </div>
    </div>
  )
}

export const TALLER_DE_HANOI = crearTaller(HANOI, {
  Mesa: MesaDeLaTorre,
  Hoja: ({ caso, hoja, alAnotar }) => {
    // Al aplicar, solo la tarea en curso. Antes y después, la hoja entera.
    const visibles: readonly DiscosDeHanoi[] = alAnotar && hoja.abierta ? [hoja.abierta] : [3, 4]
    return (
      <div className="hoja-hanoi">
        <div>
          {visibles.map((discos) =>
            discos === 4 && !leCorrespondenCuatro(caso) ? (
              <div key={discos}>
                <p className="titulo-de-lista">Problema con 4 discos</p>
                <p className="lista-tachada">No le corresponde</p>
              </div>
            ) : (
              <Problema
                key={discos}
                discos={discos}
                hoja={hoja}
                alRayar={alAnotar && ((nuevas) => alAnotar(rayar(hoja, discos, nuevas)))}
              />
            ),
          )}
        </div>
      </div>
    )
  },
})
