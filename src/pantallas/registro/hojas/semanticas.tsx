import { useState, type FormEvent } from 'react'
import { calificarGrupos, esLaMisma } from '../../../detalle/calcular'
import { sinGrupo } from '../../../detalle/cambios'
import { TIPOS_ANOTABLES, type GrupoAnotado } from '../../../detalle/hojas'
import { LAMINA_3, TIPOS_DE_CATEGORIA } from '../../../motor'
import { conMayuscula, contar } from '../../../ui/textos'
import { PieDeHoja } from '../../subpruebas/PieDeHoja'
import { Opcion, ParaAnotar, type PropsDeHoja } from './piezas'

const FIGURAS: readonly string[] = LAMINA_3.flat()

const GRUPO_NUEVO: GrupoAnotado = {
  criterio: '',
  animales: [],
  tachados: [],
  tipo: null,
  repite: null,
}

const EN_PLURAL = { concreta: 'concretas', funcional: 'funcionales', abstracta: 'abstractas' }

const sin = (lista: readonly string[], uno: string) => lista.filter((otro) => otro !== uno)

/** Los treinta de la lámina y, si nombró alguno que no está, ese también. */
function ElegirAnimales({
  lugar,
  grupo: { animales, tachados },
  alCambiar,
}: {
  lugar: number
  grupo: GrupoAnotado
  alCambiar: (cambio: Partial<GrupoAnotado>) => void
}) {
  const [texto, setTexto] = useState('')
  const ajenos = animales.filter((animal) => !FIGURAS.includes(animal))

  function anotarOtro(evento: FormEvent): void {
    evento.preventDefault()
    const dicho = texto.trim()
    if (dicho === '') return
    const conocido = [...FIGURAS, ...ajenos].find((uno) => esLaMisma(uno, dicho))
    const animal = conocido ?? dicho
    if (!animales.includes(animal)) {
      // El que no está en la lámina se anota, pero no cuenta.
      alCambiar({
        animales: [...animales, animal],
        ...(!FIGURAS.includes(animal) && { tachados: [...tachados, animal] }),
      })
    }
    setTexto('')
  }

  return (
    <div className="elegir-animales">
      <ul aria-label={`Animales del grupo ${lugar + 1}`}>
        {[...FIGURAS, ...ajenos].map((animal) => {
          const esta = animales.includes(animal)
          return (
            <li key={animal}>
              <button
                type="button"
                aria-pressed={esta}
                onClick={() =>
                  alCambiar(
                    esta
                      ? { animales: sin(animales, animal), tachados: sin(tachados, animal) }
                      : { animales: [...animales, animal] },
                  )
                }
              >
                {animal}
              </button>
            </li>
          )
        })}
      </ul>
      <form className="otra" onSubmit={anotarOtro}>
        <label>
          <span>Animal que no está en la lámina</span>
          <input
            className="entrada"
            autoComplete="off"
            maxLength={40}
            value={texto}
            onChange={({ target }) => setTexto(target.value)}
          />
        </label>
        <button type="submit" className="boton boton-chico" disabled={texto.trim() === ''}>
          Anotar
        </button>
      </form>
    </div>
  )
}

function Grupo({
  lugar,
  grupo,
  abierto,
  alAbrir,
  alCambiar,
  alQuitar,
}: {
  lugar: number
  grupo: GrupoAnotado
  abierto: boolean
  alAbrir: () => void
  alCambiar: (cambio: Partial<GrupoAnotado>) => void
  alQuitar: () => void
}) {
  const { criterio, animales, tachados, tipo, repite } = grupo
  const numero = lugar + 1
  return (
    <li className="grupo-anotado">
      <div className="criterio-de-grupo">
        <span className="numero-de-grupo">Grupo {numero}</span>
        <input
          className="entrada"
          aria-label={`Criterio del grupo ${numero}`}
          placeholder="Criterio, con sus palabras"
          autoComplete="off"
          maxLength={120}
          value={criterio}
          onChange={({ target }) => alCambiar({ criterio: target.value })}
        />
      </div>
      {repite === null ? (
        <div className="botones" role="group" aria-label={`Tipo del grupo ${numero}`}>
          {TIPOS_ANOTABLES.map((uno) => (
            <Opcion
              key={uno}
              elegida={uno === tipo}
              alElegir={() => alCambiar({ tipo: uno === tipo ? null : uno })}
            >
              {uno === 'ninguno' ? 'De ningún tipo' : conMayuscula(uno)}
            </Opcion>
          ))}
        </div>
      ) : (
        <p className="menor">Cuenta junto con el grupo {repite + 1}.</p>
      )}
      {animales.length > 0 && (
        <ul className="animales-del-grupo" aria-label={`Lo que nombró en el grupo ${numero}`}>
          {animales.map((animal) => {
            const tachado = tachados.includes(animal)
            return (
              <li key={animal}>
                <button
                  type="button"
                  aria-pressed={tachado}
                  aria-label={`Tachar ${animal}`}
                  onClick={() =>
                    alCambiar({
                      tachados: tachado ? sin(tachados, animal) : [...tachados, animal],
                    })
                  }
                >
                  {animal}
                </button>
              </li>
            )
          })}
        </ul>
      )}
      <ParaAnotar>
        <div className="botones">
          <button
            type="button"
            className="boton boton-chico"
            aria-expanded={abierto}
            onClick={alAbrir}
          >
            {abierto ? 'Cerrar la lista' : 'Elegir animales'}
          </button>
          {lugar > 0 && (
            <label className="juntar-con">
              <span>Se junta con</span>
              <select
                className="entrada"
                aria-label={`El grupo ${numero} se junta con`}
                value={repite ?? ''}
                onChange={({ target }) =>
                  alCambiar({ repite: target.value === '' ? null : Number(target.value) })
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
          <button type="button" className="boton boton-discreto" onClick={alQuitar}>
            Quitar el grupo<span className="solo-lector"> {numero}</span>
          </button>
        </div>
        {abierto && <ElegirAnimales lugar={lugar} grupo={grupo} alCambiar={alCambiar} />}
      </ParaAnotar>
    </li>
  )
}

export function Semanticas({ hoja, alAnotar }: PropsDeHoja<'semanticas'>) {
  const { grupos } = hoja
  const [abierto, setAbierto] = useState<number | null>(null)
  const { porTipo } = calificarGrupos(hoja)
  return (
    <>
      <ol className="grupos-anotados">
        {grupos.map((grupo, lugar) => (
          <Grupo
            key={lugar}
            lugar={lugar}
            grupo={grupo}
            abierto={lugar === abierto}
            alAbrir={() => setAbierto(lugar === abierto ? null : lugar)}
            alCambiar={(cambio) =>
              alAnotar({
                grupos: grupos.map((uno, i) => (i === lugar ? { ...uno, ...cambio } : uno)),
              })
            }
            alQuitar={() => {
              alAnotar(sinGrupo(hoja, lugar))
              setAbierto(null)
            }}
          />
        ))}
      </ol>
      <ParaAnotar>
        <button
          type="button"
          className="boton"
          disabled={grupos.length >= 30}
          onClick={() => {
            alAnotar({ grupos: [...grupos, GRUPO_NUEVO] })
            setAbierto(grupos.length)
          }}
        >
          Añadir un grupo
        </button>
      </ParaAnotar>
      {grupos.length > 0 && (
        <PieDeHoja
          rotulo="Por tipo"
          casillas={TIPOS_DE_CATEGORIA.flatMap((tipo) => [
            [tipo, conMayuscula(EN_PLURAL[tipo])],
            [`promedio-${tipo}`, `Promedio, ${EN_PLURAL[tipo]}`],
          ])}
          totales={Object.fromEntries(
            TIPOS_DE_CATEGORIA.flatMap((tipo) => [
              [tipo, porTipo[tipo].cuantas],
              [`promedio-${tipo}`, porTipo[tipo].cuantas > 0 ? porTipo[tipo].promedio : null],
            ]),
          )}
        />
      )}
      <p className="nota">
        Pulsa un animal ya anotado para tacharlo: se lee, pero no cuenta.{' '}
        {grupos.length > 0 && `Hay ${contar(grupos.length, 'grupo', 'grupos')}. `}Un grupo de menos
        de dos figuras no cuenta.
      </p>
    </>
  )
}
