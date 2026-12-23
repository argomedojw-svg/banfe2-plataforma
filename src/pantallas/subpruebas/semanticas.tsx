import type { CSSProperties } from 'react'
import lamina3 from '../../contenido/laminas/lamina-3.png'
import {
  GRUPOS_POR_HOJA,
  LAMINA_3,
  PUNTOS_POR_TIPO,
  TIPOS_DE_CATEGORIA,
  type Animal,
} from '../../motor'
import { SEMANTICAS } from '../../practica/semanticas'
import { conArticulo, enumerarAnimales, type MesaDeLamina3 } from '../../practica/semanticas/animales'
import { cambiarGrupo, NOMBRE_DE_TIPO, type GrupoAnotado } from '../../practica/semanticas/hoja'
import { conMayuscula } from '../../ui/textos'
import { LaminaConLugares } from './LaminaConLugares'
import { PieDeHoja } from './PieDeHoja'
import { crearTaller } from './taller'

/** La lámina 3, con un aro sobre los animales que se estén nombrando. */
export function Lamina3({ aros }: { aros?: (animal: Animal) => React.ReactNode }) {
  return (
    <LaminaConLugares
      numero={3}
      imagen={lamina3}
      ancho={1520}
      alto={1172}
      filas={LAMINA_3}
      sobre={aros}
    />
  )
}

/** «Son grandes: la jirafa, el rinoceronte…» */
function escribirLoQueDice({ criterio, animales, aparte, alPaso }: MesaDeLamina3): string {
  if (aparte) return aparte
  if (!criterio) return ''
  if (animales.length === 0) return `${criterio}…`
  return alPaso
    ? `${criterio}: ${animales.map(conArticulo).join(', ')}…`
    : `${criterio}: ${enumerarAnimales(animales)}.`
}

function LaminaClasificada({ mesa }: { mesa: MesaDeLamina3 }) {
  const { criterio, animales, aparte, alPaso } = mesa
  const frase = escribirLoQueDice(mesa)
  return (
    <div className="senalando clasificando">
      <Lamina3
        aros={(animal) => {
          const turno = animales.indexOf(animal)
          if (turno < 0) return null
          return (
            <span
              key={criterio}
              className="dedo"
              // Aparecen al nombrarlos: en vivo ya llegan uno por uno.
              style={{ '--turno': alPaso ? 0 : turno } as CSSProperties}
            />
          )
        }}
      />
      <p className="se-oye" aria-hidden="true">
        {frase && `«${frase}»`}
      </p>
      <p className="solo-lector" role="status">
        {aparte ?? animales.at(-1) ?? criterio ?? ''}
      </p>
    </div>
  )
}

type Cambiar = (lugar: number, cambio: Partial<GrupoAnotado>) => void

/** El cuadro de la izquierda: los puntos de cada grupo, en la casilla de su tipo. */
function CuadroDeTipos({
  grupos,
  lugares,
  alCambiar,
}: {
  grupos: readonly GrupoAnotado[]
  lugares: number
  alCambiar?: Cambiar | undefined
}) {
  return (
    <table className="cuadro-de-tipos">
      <thead>
        <tr>
          <th scope="col">
            <abbr title="Grupo">Gr.</abbr>
          </th>
          {TIPOS_DE_CATEGORIA.map((tipo) => (
            <th key={tipo} scope="col">
              <abbr title={conMayuscula(NOMBRE_DE_TIPO[tipo].varias)}>
                {conMayuscula(tipo)[0]}
              </abbr>
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {Array.from({ length: lugares }, (_, i) => {
          const grupo = grupos[i]
          return (
            <tr key={i}>
              <th scope="row">{i + 1}</th>
              {grupo && grupo.repite !== null ? (
                <td colSpan={3} className="anotado">
                  con el {grupo.repite + 1}
                </td>
              ) : (
                TIPOS_DE_CATEGORIA.map((tipo) => {
                  const suyo = grupo?.tipo === tipo
                  const puntos = suyo && PUNTOS_POR_TIPO[tipo]
                  return (
                    <td key={tipo} className="anotado">
                      {alCambiar && grupo ? (
                        <button
                          type="button"
                          aria-pressed={suyo}
                          onClick={() => alCambiar(i, { tipo: suyo ? null : tipo })}
                        >
                          <span className="solo-lector">
                            Grupo {i + 1}, {tipo}{' '}
                          </span>
                          {puntos}
                        </button>
                      ) : (
                        puntos
                      )}
                    </td>
                  )
                })
              )}
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/** Una columna por grupo: el criterio con sus palabras y, debajo, cada animal. */
function ColumnaDeGrupo({
  lugar,
  grupo,
  alCambiar,
  puedeJuntar,
}: {
  lugar: number
  grupo: GrupoAnotado | undefined
  alCambiar?: Cambiar | undefined
  puedeJuntar: boolean
}) {
  const rotulo = <p className="numero-de-grupo">Grupo {lugar + 1}</p>
  if (!grupo?.criterio) return <li data-vacio>{rotulo}</li>
  const { criterio, animales, tachados, repite } = grupo
  return (
    <li>
      {rotulo}
      <p className="criterio anotado">{criterio}</p>
      <ul className="anotado">
        {animales.map((animal) => {
          const tachado = tachados.includes(animal)
          return (
            <li key={animal}>
              {alCambiar ? (
                <button
                  type="button"
                  aria-pressed={tachado}
                  aria-label={`Tachar ${conArticulo(animal)}`}
                  onClick={() =>
                    alCambiar(lugar, {
                      tachados: tachado
                        ? tachados.filter((uno) => uno !== animal)
                        : [...tachados, animal],
                    })
                  }
                >
                  {animal}
                </button>
              ) : tachado ? (
                <s>
                  {animal}
                  <span className="solo-lector">, no cuenta</span>
                </s>
              ) : (
                animal
              )}
            </li>
          )
        })}
      </ul>
      {alCambiar && puedeJuntar && lugar > 0 && (
        <label className="se-junta">
          <span>Se junta con</span>
          <select
            className="entrada"
            aria-label={`El grupo ${lugar + 1} se junta con`}
            value={repite ?? ''}
            onChange={({ target }) =>
              alCambiar(lugar, { repite: target.value === '' ? null : Number(target.value) })
            }
          >
            <option value="">ninguno</option>
            {Array.from({ length: lugar }, (_, i) => (
              <option key={i} value={i}>
                el {i + 1}
              </option>
            ))}
          </select>
        </label>
      )}
    </li>
  )
}

/** Las dos partes del protocolo, juntas para no perder de vista a qué grupo se dan los puntos. */
export function CuadroYGrupos({
  grupos,
  lugares = GRUPOS_POR_HOJA,
  alCambiar,
  puedeJuntar = false,
}: {
  grupos: readonly GrupoAnotado[]
  lugares?: number
  alCambiar?: Cambiar | undefined
  puedeJuntar?: boolean
}) {
  return (
    <div className="cuadro-y-grupos">
      <div>
        <CuadroDeTipos grupos={grupos} lugares={lugares} alCambiar={alCambiar} />
        <ol className="grupos-semanticos" data-pocos={lugares <= 4 || undefined}>
          {Array.from({ length: lugares }, (_, i) => (
            <ColumnaDeGrupo
              key={i}
              lugar={i}
              grupo={grupos[i]}
              alCambiar={alCambiar}
              puedeJuntar={puedeJuntar}
            />
          ))}
        </ol>
      </div>
    </div>
  )
}

/** En el orden del protocolo: cada tipo con su promedio y, al final, los tres totales. */
const CASILLAS = [
  ['concretas', 'No. de categorías concretas'],
  ['promedio-concretas', 'Promedio animales, concretas'],
  ['funcionales', 'No. de categorías funcionales'],
  ['promedio-funcionales', 'Promedio animales, funcionales'],
  ['abstractas', 'No. de categorías abstractas'],
  ['promedio-abstractas', 'Promedio animales, abstractas'],
  ['total', 'Total de categorías'],
  ['promedio', 'Promedio total animales'],
  ['puntuacion', 'Puntuación total'],
] as const

export const TALLER_DE_SEMANTICAS = crearTaller(SEMANTICAS, {
  Mesa: LaminaClasificada,
  Hoja: ({ hoja, alAnotar, calificando = false }) => (
    <div className="hoja-semanticas">
      <div className="hoja">
        <CuadroYGrupos
          grupos={hoja.grupos}
          alCambiar={alAnotar && ((lugar, cambio) => alAnotar(cambiarGrupo(hoja, lugar, cambio)))}
          puedeJuntar={calificando}
        />
        <div className="pie-de-nueve">
          <PieDeHoja casillas={CASILLAS} totales={hoja.totales} />
        </div>
      </div>
    </div>
  ),
})
