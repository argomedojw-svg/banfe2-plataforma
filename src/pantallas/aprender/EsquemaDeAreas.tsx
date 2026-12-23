import { useId, useState } from 'react'
import { Link } from 'react-router'
import {
  AREAS,
  areasDe,
  FUENTE_DE_AREAS,
  puntuacionesEn,
  type Area,
  type IdArea,
} from '../../contenido/areas'
import { CON_FICHA, FICHAS, NUMERO_DE, subpruebaDe } from '../../contenido/fichas'
import type { IdSubprueba } from '../../contenido/tipos'
import { conMinuscula, contar } from '../../ui/textos'
import { DeDonde } from '../estudio/Citas'
import { Cerebro } from './Cerebro'

type Eleccion = 'todas' | IdArea | 'dos'

const OPCIONES: readonly { id: Eleccion; nombre: string }[] = [
  { id: 'todas', nombre: 'Las tres' },
  ...AREAS.map(({ id, nombre }) => ({ id, nombre })),
  { id: 'dos', nombre: 'En dos áreas' },
]

const FILAS = CON_FICHA.map((id) => ({ id, areas: areasDe(id) }))
const EN_DOS = FILAS.filter(({ areas }) => areas.length > 1)

const cuantasEn = (area: Area) =>
  FILAS.reduce((suma, { id }) => suma + puntuacionesEn(id, area).length, 0)

const TOTAL = AREAS.reduce((suma, area) => suma + cuantasEn(area), 0)

/** Lo que se lee al elegir: qué evalúa el área y cuánto suma. */
function Explicacion({ elegida }: { elegida: Eleccion }) {
  const area = AREAS.find(({ id }) => id === elegida)
  if (area) {
    const suyas = FILAS.filter(({ areas }) => areas.includes(area))
    return (
      <>
        <p>
          <strong>{area.nombre}.</strong> {area.evalua}
        </p>
        <p className="menor secundario">
          {cuantasEn(area)} de las {TOTAL} puntuaciones, de{' '}
          {contar(suyas.length, 'subprueba', 'subpruebas')}.
        </p>
      </>
    )
  }
  return elegida === 'dos' ? (
    <>
      <p>
        <strong>En dos áreas.</strong> Una misma tarea da puntuaciones distintas, y cada una se suma
        donde corresponde.
      </p>
      <p className="menor secundario">
        {contar(EN_DOS.length, 'subprueba', 'subpruebas')} de {FILAS.length}. La línea une sus
        casillas.
      </p>
    </>
  ) : (
    <>
      <p>
        <strong>Las tres.</strong> Quince subpruebas dan {TOTAL} puntuaciones, y cada una se suma en
        una sola área.
      </p>
      <p className="menor secundario">
        Así es desde los 10 años; antes se aplican menos. Elige un área para ver sus puntuaciones.
      </p>
    </>
  )
}

function Fila({
  id,
  areas,
  elegida,
}: {
  id: IdSubprueba
  areas: readonly Area[]
  elegida: Eleccion
}) {
  const suya =
    elegida === 'todas' ||
    (elegida === 'dos' ? areas.length > 1 : areas.some((area) => area.id === elegida))
  const lugares = areas.map((area) => AREAS.indexOf(area))
  const nombradas = suya
    ? areas.filter((area) => elegida === 'dos' || area.id === elegida)
    : []
  return (
    <tr data-apagada={!suya || undefined}>
      <th scope="row">
        <span className="numero">{NUMERO_DE[id]}</span>
        <div>
          <Link to={`/aprender/${id}/${FICHAS[id].pantallas[0]!.id}`}>{subpruebaDe(id).nombre}</Link>
          {nombradas.map((area) => (
            <p key={area.id} className="nota">
              {elegida === 'dos' && `${area.nombre}: `}
              {puntuacionesEn(id, area)
                .map(({ rotulo }, i) => (i > 0 || elegida === 'dos' ? conMinuscula(rotulo) : rotulo))
                .join(', ')}
            </p>
          ))}
        </div>
      </th>
      {AREAS.map((area, i) => {
        const cuantas = puntuacionesEn(id, area).length
        const enlaza = areas.length > 1 && i >= Math.min(...lugares) && i <= Math.max(...lugares)
        return (
          <td
            key={area.id}
            data-elegida={area.id === elegida || undefined}
            data-enlace={
              !enlaza
                ? undefined
                : i === Math.min(...lugares)
                  ? 'sale'
                  : i === Math.max(...lugares)
                    ? 'llega'
                    : 'pasa'
            }
          >
            {cuantas > 0 && (
              <span className="casillas-de-area" aria-hidden="true">
                {Array.from({ length: cuantas }, (_, n) => (
                  <i key={n} />
                ))}
              </span>
            )}
            <span className="solo-lector">
              {cuantas === 0 ? 'No aporta' : contar(cuantas, 'puntuación', 'puntuaciones')}
            </span>
          </td>
        )
      })}
    </tr>
  )
}

/** Las tres áreas, sus regiones y qué subprueba suma en cada una. */
export function EsquemaDeAreas() {
  const [elegida, setElegida] = useState<Eleccion>('todas')
  const grupo = useId()
  return (
    <figure className="esquema-de-areas">
      <fieldset className="elegir-area">
        <legend className="solo-lector">Qué área quieres ver</legend>
        {OPCIONES.map(({ id, nombre }) => (
          <label key={id}>
            <input
              type="radio"
              name={grupo}
              className="solo-lector"
              checked={id === elegida}
              onChange={() => setElegida(id)}
            />
            {nombre}
          </label>
        ))}
      </fieldset>
      <div className="que-evalua" aria-live="polite">
        <Explicacion elegida={elegida} />
      </div>
      <div className="regiones-y-tabla">
        <Cerebro elegida={elegida === 'todas' || elegida === 'dos' ? null : elegida} />
        <table className="tabla-de-areas">
          <caption className="solo-lector">Puntuaciones de cada subprueba en cada área</caption>
          <thead>
            <tr>
              <th scope="col">Subprueba</th>
              {AREAS.map(({ id, nombre }) => (
                <th key={id} scope="col" data-elegida={id === elegida || undefined}>
                  {nombre}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {FILAS.map(({ id, areas }) => (
              <Fila key={id} id={id} areas={areas} elegida={elegida} />
            ))}
          </tbody>
        </table>
      </div>
      <figcaption>
        <p className="menor">
          Cada casilla es una puntuación. El dibujo es un esquema de esta aplicación: sitúa las
          regiones, no las mide.
        </p>
        <DeDonde fuente={FUENTE_DE_AREAS} />
        <DeDonde fuente={{ obra: 'protocolo', seccion: 'hoja de resumen' }} />
      </figcaption>
    </figure>
  )
}
