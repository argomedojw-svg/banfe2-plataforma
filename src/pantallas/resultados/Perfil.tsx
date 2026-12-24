import type { CSSProperties } from 'react'
import type { EvaluacionGuardada } from '../../almacen/evaluacion'
import {
  HOJAS_DEL_PERFIL,
  nombrarPuntuacion,
  ubicar,
} from '../../contenido/subpruebas'
import {
  DATOS,
  escribirNivelPerfil,
  esVariable,
  MEJOR_NIVEL,
  NOMBRE_SECCION,
  PEOR_NIVEL,
  VARIABLES,
  type FilaDePerfil,
  type ResultadoConBaremo,
  type Variable,
} from '../../motor'
import { identificar } from './identificar'
import { Puntaje } from './origen'

const NIVELES = Array.from({ length: 19 }, (_, i) => 19 - i)

/** «Alteración leve-moderada» no cabe de lado en tres filas: la palabra común va en la nota. */
const ROTULOS_DE_BANDA: Record<string, string> = {
  'Normal alto': 'Normal alto',
  Normal: 'Normal',
  'Alteración leve-moderada': 'Leve-moderada',
  'Alteración severa': 'Severa',
}

const bandaDe = (nivel: number) =>
  DATOS.clasificacion_perfil.find(
    ({ min, max }) => nivel >= (min ?? -Infinity) && nivel <= (max ?? Infinity),
  )

/** `exacta`: ahí cae. `posible`: más allá de lo impreso, solo se sabe de qué lado. */
function marcaDe({ nivel }: FilaDePerfil, fila: number): 'exacta' | 'posible' | null {
  if (!nivel) return null
  if (nivel.tipo === 'celda') return fila >= nivel.desde && fila <= nivel.hasta ? 'exacta' : null
  // Más allá del 1 o del 19 no hay más filas: se raya la del extremo.
  const deEseLado =
    nivel.tipo === 'menor'
      ? fila < Math.max(nivel.limite, PEOR_NIVEL + 1)
      : fila > Math.min(nivel.limite, MEJOR_NIVEL - 1)
  return deEseLado ? 'posible' : null
}

function escribirNatural({ natural, estado }: FilaDePerfil): string {
  if (natural !== null) return `${natural}`
  if (estado === 'no-aplicada') return 'n. a.'
  return estado === 'pendiente' ? '?' : '–'
}

function describir({ variable, nivel }: FilaDePerfil): string {
  const donde = nivel ? `, nivel ${escribirNivelPerfil(nivel)}` : ''
  return `${nombrarPuntuacion(variable)}${donde}, natural`
}

function HojaDelPerfil({
  resultado,
  variables,
  identificacion,
}: {
  resultado: ResultadoConBaremo
  variables: readonly Variable[]
  identificacion: string
}) {
  const { grupo, perfil } = resultado
  const columnas = variables.flatMap((variable) => {
    const fila = perfil.find((candidata) => candidata.variable === variable)
    const impresas = grupo.perfil[variable]
    return fila && impresas ? [{ variable, fila, impresas }] : []
  })
  const secciones = [...new Set(variables.map((variable) => VARIABLES[variable].seccion))]
  /** La primera columna de cada sección lleva un filete grueso. */
  const abre = (variable: Variable, i: number) =>
    i > 0 && VARIABLES[variable].seccion !== VARIABLES[variables[i - 1] ?? variable].seccion

  const nombres = secciones.map((seccion) => NOMBRE_SECCION[seccion]).join(' y ')

  return (
    <div className="hoja-perfil" tabIndex={0} role="region" aria-label={`Perfil: ${nombres}`}>
      <p className="solo-impresion identificacion">{identificacion}</p>
      <table className="perfil" style={{ '--columnas': columnas.length } as CSSProperties}>
        <colgroup>
          <col className="col-banda" />
          <col className="col-nivel" />
          {columnas.map(({ variable }) => (
            <col key={variable} />
          ))}
          <col className="col-nivel" />
        </colgroup>
        <thead>
          <tr className="perfil-secciones">
            <td colSpan={2} />
            {secciones.map((seccion) => (
              <th
                key={seccion}
                scope="colgroup"
                colSpan={variables.filter((v) => VARIABLES[v].seccion === seccion).length}
              >
                {NOMBRE_SECCION[seccion]}
              </th>
            ))}
            <td />
          </tr>
          <tr className="perfil-nombres">
            <th colSpan={2}>
              <span className="vertical">Puntuación normalizada</span>
            </th>
            {columnas.map(({ variable }, i) => {
              const { subprueba, tarea, rotulo } = ubicar(variable)
              return (
                <th key={variable} scope="col" data-abre={abre(variable, i) || undefined}>
                  <span className="vertical">
                    <span>{subprueba.nombre}</span>
                    <b>{tarea.nombre ? `${tarea.nombre}. ${rotulo}` : rotulo}</b>
                  </span>
                </th>
              )
            })}
            <td />
          </tr>
          <tr className="perfil-naturales">
            <th scope="row" colSpan={2}>
              Natural
            </th>
            {columnas.map(({ variable, fila }, i) => (
              <td key={variable} data-abre={abre(variable, i) || undefined}>
                <Puntaje
                  vista="perfil"
                  puntuacion={variable}
                  nombre={describir(fila)}
                  clase="anotado"
                >
                  {escribirNatural(fila)}
                </Puntaje>
              </td>
            ))}
            <td />
          </tr>
        </thead>
        <tbody>
          {NIVELES.map((nivel) => {
            const banda = bandaDe(nivel)
            const abreBanda = banda && nivel === Math.min(banda.max ?? 19, 19)
            return (
              <tr key={nivel} data-nivel={banda?.nivel} data-abre-banda={abreBanda || undefined}>
                {abreBanda && (
                  <th scope="rowgroup" rowSpan={nivel - (banda.min ?? 1) + 1} className="perfil-banda">
                    <span className="vertical">{ROTULOS_DE_BANDA[banda.nivel]}</span>
                  </th>
                )}
                <th scope="row" className="perfil-nivel">
                  {nivel}
                </th>
                {columnas.map(({ variable, fila, impresas }, i) => {
                  const marca = marcaDe(fila, nivel)
                  const impreso = impresas[nivel]?.impreso ?? ''
                  return (
                    <td
                      key={variable}
                      data-abre={abre(variable, i) || undefined}
                      data-marca={marca ?? undefined}
                      data-largo={impreso.length > 6 || undefined}
                    >
                      {marca === 'exacta' ? (
                        <Puntaje
                          vista="perfil"
                          puntuacion={variable}
                          nombre={`Aquí cae ${nombrarPuntuacion(variable)}`}
                          repetido
                        >
                          {impreso || fila.natural}
                        </Puntaje>
                      ) : (
                        impreso
                      )}
                    </td>
                  )
                })}
                <td className="perfil-nivel" aria-hidden="true">
                  {nivel}
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** Las dos hojas del perfil impreso, con sus columnas en el mismo orden. */
export function Perfil({
  evaluacion,
  resultado,
}: {
  evaluacion: EvaluacionGuardada
  resultado: ResultadoConBaremo
}) {
  const enOrden = Object.keys(resultado.grupo.perfil).filter(esVariable)
  const hayMasAlla = resultado.perfil.some(({ nivel }) => nivel && nivel.tipo !== 'celda')
  return (
    <>
      <p className="menor">
        Usa la puntuación natural, no el código. Media 10, DE 3. El recuadro marca la celda
        donde cae cada puntuación.
        {hayMasAlla && ' Las rayadas indican que queda más allá de lo impreso, de ese lado.'}
      </p>
      {HOJAS_DEL_PERFIL.map(({ secciones }) => {
        const suyas: readonly string[] = secciones
        return (
          <HojaDelPerfil
            key={suyas.join()}
            resultado={resultado}
            variables={enOrden.filter((variable) => suyas.includes(VARIABLES[variable].seccion))}
            identificacion={identificar(evaluacion, resultado)}
          />
        )
      })}
      <p className="nota">
        Las celdas salen de tu documento «Perfiles de ejecución», que no se ha cotejado con un
        original impreso. «Leve-moderada» y «Severa» se refieren a la alteración (manual, cap. 4,
        «Perfil general de ejecución»).
      </p>
    </>
  )
}
