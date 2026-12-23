import type { ReactNode } from 'react'
import { anotarEnsayo, claveDe, leerClave, type HojaDeEnsayos } from '../../practica/ensayos'
import { QuitarElUltimo } from './Lamina1'

/** Una fila con un dato por ensayo: «Predicción», «Total», «Lograda». */
export interface FilaDeCifras {
  nombre: string
  cifras: Readonly<Record<string, number | string | null | undefined>>
  /** Si en el ensayo abierto la escribe quien evalúa. */
  alEscribir?: ((clave: string, cifra: number | null) => void) | undefined
}

/** Lo impreso en el protocolo para una lista o un nivel. */
export interface GrupoDeEnsayos {
  numero: number
  titulo: ReactNode
  /** `impreso`, el número que el protocolo trae junto al nombre. */
  filas: readonly { nombre: string; impreso?: number }[]
  ensayos: number
  /** Encima y debajo de los nombres. */
  arriba?: readonly FilaDeCifras[]
  abajo?: readonly FilaDeCifras[]
  pie?: ReactNode
}

/** Los lugares en que dijo algo en un ensayo: «2», o «2, 5» si lo repitió. */
const lugaresDe = (dicho: readonly string[], nombre: string) =>
  dicho.flatMap((uno, i) => (uno === nombre ? [i + 1] : [])).join(', ')

/** Se escribe mientras la persona contesta: solo cifras, sin nada que comprobar después. */
function CasillaDeCifra({
  rotulo,
  cifra,
  alEscribir,
}: {
  rotulo: string
  cifra: number | string | null | undefined
  alEscribir: (cifra: number | null) => void
}) {
  return (
    <input
      aria-label={rotulo}
      inputMode="numeric"
      autoComplete="off"
      value={cifra ?? ''}
      onChange={(evento) => {
        const cifras = evento.target.value.replace(/\D/g, '').slice(0, 2)
        alEscribir(cifras === '' ? null : Number(cifras))
      }}
    />
  )
}

/** Una lista del protocolo: sus palabras, el número impreso y una columna por ensayo. */
export function Tabla({
  grupo: { numero, titulo, filas, ensayos, arriba = [], abajo = [], pie },
  hoja,
  alAnotar,
  alAbrir,
}: {
  grupo: GrupoDeEnsayos
  hoja: Pick<HojaDeEnsayos, 'ensayos' | 'abierto'>
  /** Añade algo al ensayo abierto. */
  alAnotar?: ((nombre: string) => void) | undefined
  /** Si se puede pasar a otra columna pulsando su número. */
  alAbrir?: ((clave: string) => void) | undefined
}) {
  const columnas = Array.from({ length: ensayos }, (_, i) => claveDe(numero, i + 1))
  const impresas = filas.map(({ nombre }) => nombre)
  const ajenas = new Set(
    columnas.flatMap((clave) => hoja.ensayos[clave] ?? []).filter((una) => !impresas.includes(una)),
  )
  const deCifras = ({ nombre, cifras, alEscribir }: FilaDeCifras) => (
    <tr key={nombre} data-cifras>
      <th scope="row">{nombre}</th>
      {columnas.map((clave, i) => {
        const abierta = clave === hoja.abierto
        return (
          <td key={clave} className="anotado" data-abierta={abierta || undefined}>
            {abierta && alEscribir ? (
              <CasillaDeCifra
                rotulo={`${nombre}, ensayo ${i + 1}`}
                cifra={cifras[clave]}
                alEscribir={(cifra) => alEscribir(clave, cifra)}
              />
            ) : (
              cifras[clave]
            )}
          </td>
        )
      })}
    </tr>
  )
  const fila = (nombre: string, impreso?: number, ajena = false) => (
    <tr key={nombre}>
      <th scope="row" className={ajena ? 'anotado' : undefined}>
        <span>
          {nombre} {impreso !== undefined && <small>({impreso})</small>}
        </span>
      </th>
      {columnas.map((clave) => {
        const abierta = clave === hoja.abierto
        const lugares = lugaresDe(hoja.ensayos[clave] ?? [], nombre)
        return (
          <td key={clave} className="anotado" data-abierta={abierta || undefined}>
            {abierta && alAnotar ? (
              <button type="button" onClick={() => alAnotar(nombre)}>
                <span className="solo-lector">Anotar {nombre}. </span>
                {lugares}
              </button>
            ) : (
              lugares
            )}
          </td>
        )
      })}
    </tr>
  )
  return (
    <div className="grupo-de-ensayos">
      <table className="tabla-de-ensayos">
        <caption>{titulo}</caption>
        <thead>
          <tr>
            <td>{ensayos > 0 && 'Ensayo'}</td>
            {columnas.map((clave, i) => (
              <th
                key={clave}
                scope="col"
                aria-current={clave === hoja.abierto ? 'step' : undefined}
              >
                {alAbrir ? (
                  <button type="button" onClick={() => alAbrir(clave)}>
                    <span className="solo-lector">Anotar el ensayo </span>
                    {i + 1}
                  </button>
                ) : (
                  i + 1
                )}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {arriba.map(deCifras)}
          {filas.map(({ nombre, impreso }) => fila(nombre, impreso))}
          {[...ajenas].map((nombre) => fila(nombre, undefined, true))}
          {abajo.map(deCifras)}
        </tbody>
      </table>
      {pie}
    </div>
  )
}

/**
 * La hoja de una prueba con varios ensayos. Mientras se aplica solo se ve la lista abierta, como
 * quien dobla el papel; al calificar, todas.
 */
export function TablasDeEnsayos<H extends HojaDeEnsayos>({
  grupos,
  hoja,
  alAnotar,
  oido = [],
  ajeno,
}: {
  grupos: readonly GrupoDeEnsayos[]
  hoja: H
  alAnotar?: ((hoja: H) => void) | undefined
  /** Lo dicho o señalado hasta ahora: de ahí sale lo que no está impreso. */
  oido?: readonly string[]
  /** «Palabra que no está en la lista» */
  ajeno: string
}) {
  const { abierto } = hoja
  const elAbierto = abierto === null ? null : leerClave(abierto)[0]
  const visibles = grupos.filter(({ numero }) => elAbierto === null || numero === elAbierto)
  const dicho = abierto === null ? [] : (hoja.ensayos[abierto] ?? [])
  const escribir = (nuevo: readonly string[]) =>
    abierto !== null && alAnotar?.(anotarEnsayo(hoja, abierto, nuevo))

  function anotarAjeno() {
    const impresas = visibles[0]?.filas.map(({ nombre }) => nombre) ?? []
    const ajenos = oido.filter((uno) => !impresas.includes(uno))
    // El primero que falte por escribir: si se llega tarde, ya habrá dicho otra cosa.
    const pendiente = ajenos[dicho.filter((uno) => !impresas.includes(uno)).length]
    const cual = pendiente ?? oido.at(-1)
    if (cual !== undefined) escribir([...dicho, cual])
  }

  return (
    <div className="tablas-de-ensayos" data-todas={elAbierto === null || undefined}>
      {visibles.map((grupo) =>
        hoja.tachadas?.includes(grupo.numero) ? (
          <div key={grupo.numero}>
            <p className="titulo-de-lista">{grupo.titulo}</p>
            <p className="lista-tachada">No le corresponde</p>
          </div>
        ) : (
          <Tabla
            key={grupo.numero}
            grupo={grupo}
            hoja={hoja}
            alAnotar={alAnotar && ((nombre) => escribir([...dicho, nombre]))}
          />
        ),
      )}
      {alAnotar && abierto !== null && (
        <div className="botones">
          <button
            type="button"
            className="boton boton-chico"
            disabled={oido.length === 0}
            onClick={anotarAjeno}
          >
            {ajeno}
          </button>
          <QuitarElUltimo queda={dicho.length > 0} alQuitar={() => escribir(dicho.slice(0, -1))} />
        </div>
      )}
    </div>
  )
}
