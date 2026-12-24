import { useState, type FormEvent, type ReactNode } from 'react'
import { esLaMisma, queSigueEnVisoespacial } from '../../../detalle/calcular'
import { queSigueEnMetamemoria, queSigueEnOrdenamiento } from '../../../detalle/cambios'
import { claveDe, ensayosDe, leerClave, type Ensayos } from '../../../detalle/ensayos'
import { conCasilla } from '../../../detalle/casillas'
import {
  calificarLista,
  calificarRecuerdo,
  calificarVisoespacial,
  ENSAYOS_DE_METAMEMORIA,
  LAMINA_1,
  LISTAS,
  SECUENCIAS_VISOESPACIALES,
  type Figura,
  type NivelVisoespacial,
  type NumeroDeLista,
} from '../../../motor'
import { QuitarElUltimo } from '../../subpruebas/Lamina1'
import { tablaDeMetamemoria } from '../../subpruebas/metamemoria'
import { listaDelProtocolo } from '../../subpruebas/ordenamiento'
import { PieDeHoja } from '../../subpruebas/PieDeHoja'
import { Tabla, type GrupoDeEnsayos } from '../../subpruebas/TablaDeEnsayos'
import { nivelDelProtocolo } from '../../subpruebas/visoespacial'
import { ParaAnotar, type PropsDeHoja } from './piezas'

/** Algo que dijo y no está impreso: se escribe o se elige, y se anota en el ensayo abierto. */
function Otra({
  rotulo,
  conocidas,
  opciones,
  alAnotar,
}: {
  rotulo: string
  /** Las que ya tienen su fila: escrita con otra tilde, va a la misma. */
  conocidas: readonly string[]
  /** Si solo puede ser una de estas. */
  opciones?: readonly string[]
  alAnotar: (nombre: string) => void
}) {
  const [texto, setTexto] = useState('')
  function anotar(evento: FormEvent): void {
    evento.preventDefault()
    const nombre = texto.trim()
    if (nombre === '') return
    alAnotar(conocidas.find((una) => esLaMisma(una, nombre)) ?? nombre)
    setTexto('')
  }
  const comunes = {
    className: 'entrada',
    value: texto,
    onChange: ({ target }: { target: { value: string } }) => setTexto(target.value),
  }
  return (
    <form className="otra" onSubmit={anotar}>
      <label>
        <span>{rotulo}</span>
        {opciones ? (
          <select {...comunes}>
            <option value="" />
            {opciones.map((una) => (
              <option key={una}>{una}</option>
            ))}
          </select>
        ) : (
          <input {...comunes} autoComplete="off" maxLength={40} />
        )}
      </label>
      <button type="submit" className="boton boton-chico" disabled={texto.trim() === ''}>
        Anotar
      </button>
    </form>
  )
}

/** Las tablas del protocolo con todos sus ensayos y, debajo, lo necesario para escribir en uno. */
function ConEnsayos<T extends string>({
  grupos,
  ensayos,
  sigue,
  nombrar,
  otra,
  vacio,
  cerrada,
  alAnotar,
  children,
}: {
  /** `abierto` es el ensayo en el que se escribe. */
  grupos: (abierto: string | null) => readonly GrupoDeEnsayos[]
  ensayos: Ensayos<T>
  /** El ensayo que toca. `null` si no falta ninguno. */
  sigue: string | null
  /** «lista 2, ensayo 1» */
  nombrar: (clave: string) => string
  otra: { rotulo: string; opciones?: (grupo: number) => readonly T[] }
  /** Cómo se dice que un ensayo quedó sin nada. */
  vacio: string
  cerrada: boolean
  alAnotar: (ensayos: Ensayos<T>) => void
  children: ReactNode
}) {
  const [marcado, setMarcado] = useState(sigue)
  const abierto = cerrada ? null : marcado
  const tablas = grupos(abierto)
  const dicho = abierto === null ? [] : (ensayos[abierto] ?? [])
  const escribir = (nuevo: readonly T[] | null) => {
    if (abierto !== null) alAnotar(conCasilla(ensayos, abierto, nuevo))
  }
  const suyo = abierto === null ? null : leerClave(abierto)[0]
  const conocidas = [
    ...(tablas.find(({ numero }) => numero === suyo)?.filas.map(({ nombre }) => nombre) ?? []),
    ...Object.values(ensayos).flat(),
  ]
  const opciones = suyo === null ? undefined : otra.opciones?.(suyo)
  return (
    <>
      <div className="tablas-de-ensayos" data-todas>
        {tablas.map((grupo) => (
          <Tabla
            key={grupo.numero}
            grupo={grupo}
            hoja={{ ensayos, abierto }}
            alAnotar={abierto === null ? undefined : (nombre) => escribir([...dicho, nombre as T])}
            alAbrir={cerrada ? undefined : setMarcado}
          />
        ))}
      </div>
      {children}
      <ParaAnotar>
        {abierto !== null && (
          <>
            <p className="menor">
              <strong>Escribes en: {nombrar(abierto)}.</strong> Pulsa cada una en el orden en que la
              dio; si la repite, púlsala otra vez. Para pasar a otro ensayo, pulsa su número.
            </p>
            <Otra
              key={abierto}
              rotulo={otra.rotulo}
              conocidas={conocidas}
              {...(opciones && { opciones })}
              alAnotar={(nombre) => escribir([...dicho, nombre as T])}
            />
            <div className="botones">
              <QuitarElUltimo
                queda={dicho.length > 0}
                alQuitar={() => escribir(dicho.length > 1 ? dicho.slice(0, -1) : null)}
              />
              <button
                type="button"
                className="boton boton-chico"
                aria-pressed={ensayos[abierto]?.length === 0}
                disabled={dicho.length > 0}
                onClick={() => escribir(ensayos[abierto] ? null : [])}
              >
                {vacio}
              </button>
            </div>
          </>
        )}
        {sigue === null ? (
          <p className="menor">No falta ningún ensayo.</p>
        ) : (
          sigue !== abierto && (
            <button type="button" className="boton" onClick={() => setMarcado(sigue)}>
              Pasar a: {nombrar(sigue)}
            </button>
          )
        )}
      </ParaAnotar>
    </>
  )
}

const siONo = (loEs: boolean) => (loEs ? 'sí' : 'no')

export function Ordenamiento({ hoja, alAnotar, cerrada, pide }: PropsDeHoja<'ordenamiento'>) {
  const pedidas = ([1, 2, 3] as const).filter((lista) => pide(`ordenamiento_${lista}`))
  const tabla = (lista: NumeroDeLista): GrupoDeEnsayos => {
    const suyos = ensayosDe(hoja, lista)
    const { ensayos, erroresDeOrden, perseveraciones, intrusiones } = calificarLista(
      LISTAS[lista],
      suyos,
    )
    const lograda = ensayos.map((ensayo, i) => {
      const clave = claveDe(lista, i + 1)
      return [clave, hoja.ensayos[clave] ? siONo(ensayo.lograda) : null]
    })
    return {
      ...listaDelProtocolo(lista),
      abajo: [{ nombre: 'Lograda', cifras: Object.fromEntries(lograda) }],
      pie: (
        <PieDeHoja
          rotulo={`Lista ${lista}`}
          casillas={[
            ['orden', 'Errores de orden'],
            ['perseveraciones', 'Perseveraciones'],
            ['intrusiones', 'Intrusiones'],
          ]}
          totales={suyos.length === 0 ? {} : { orden: erroresDeOrden, perseveraciones, intrusiones }}
        />
      ),
    }
  }
  return (
    <ConEnsayos
      grupos={() => pedidas.map(tabla)}
      ensayos={hoja.ensayos}
      sigue={queSigueEnOrdenamiento(hoja, pedidas)}
      nombrar={(clave) => {
        const [lista, ensayo] = leerClave(clave)
        return `lista ${lista}, ensayo ${ensayo}`
      }}
      otra={{ rotulo: 'Palabra que no está en la lista' }}
      vacio="Dejarlo en blanco"
      cerrada={cerrada}
      alAnotar={(ensayos) => alAnotar({ ensayos })}
    >
      <p className="nota">
        Se deja en blanco si pidió que le repitieras las palabras: ese ensayo también cuenta.
      </p>
    </ConEnsayos>
  )
}

export function Metamemoria({ hoja, alAnotar, cerrada }: PropsDeHoja<'metamemoria'>) {
  const { predicciones } = hoja
  const recuerdos = calificarRecuerdo(ensayosDe(hoja, 1))
  const claves = Array.from({ length: ENSAYOS_DE_METAMEMORIA }, (_, i) => claveDe(1, i + 1))
  const totales = claves.flatMap((clave, i) => {
    if (hoja.ensayos[clave] === undefined) return []
    const { recordadas } = recuerdos[i]!
    const predicha = predicciones[clave]
    return [
      [`total-${i + 1}`, recordadas],
      ...(predicha === undefined ? [] : [[`error-${i + 1}`, predicha - recordadas]]),
    ]
  })
  const cuantas = (tipo: 'intrusión' | 'perseveración') =>
    recuerdos.flatMap(({ tipos }) => tipos).filter((uno) => uno === tipo).length
  return (
    <ConEnsayos
      grupos={(abierto) => [
        tablaDeMetamemoria(
          { ...hoja, abierto, totales: Object.fromEntries(totales) },
          (clave, cifra) =>
            alAnotar({ ...hoja, predicciones: conCasilla(predicciones, clave, cifra) }),
        ),
      ]}
      ensayos={hoja.ensayos}
      sigue={queSigueEnMetamemoria(hoja)}
      nombrar={(clave) => `ensayo ${leerClave(clave)[1]}`}
      otra={{ rotulo: 'Palabra que no está en la lista' }}
      vacio="No recordó ninguna"
      cerrada={cerrada}
      alAnotar={(ensayos) => alAnotar({ ...hoja, ensayos })}
    >
      <PieDeHoja
        casillas={[
          ['intrusiones', 'Intrusiones'],
          ['perseveraciones', 'Perseveraciones'],
        ]}
        totales={
          recuerdos.length === 0
            ? {}
            : { intrusiones: cuantas('intrusión'), perseveraciones: cuantas('perseveración') }
        }
      />
    </ConEnsayos>
  )
}

const NIVELES: readonly NivelVisoespacial[] = [1, 2, 3, 4]

export function Visoespacial({ hoja, alAnotar, cerrada }: PropsDeHoja<'visoespacial'>) {
  const anotados = NIVELES.flatMap((nivel) =>
    [1, 2].flatMap((ensayo) => {
      const clave = claveDe(nivel, ensayo)
      const senaladas = hoja.ensayos[clave]
      return senaladas ? [{ clave, nivel, senaladas }] : []
    }),
  )
  const { ensayos, sustituciones } = calificarVisoespacial(anotados)
  const correctos = Object.fromEntries(
    anotados.map(({ clave }, i) => [clave, siONo(ensayos[i]!.correcto)]),
  )
  const sigue = queSigueEnVisoespacial(hoja)
  return (
    <div className="hoja-visoespacial">
      <ConEnsayos<Figura>
        grupos={() =>
          NIVELES.map((nivel) => ({
            ...nivelDelProtocolo(nivel),
            abajo: [{ nombre: 'Correcto', cifras: correctos }],
          }))
        }
        ensayos={hoja.ensayos}
        sigue={sigue && claveDe(sigue.nivel, sigue.ensayo)}
        nombrar={(clave) => {
          const [nivel, ensayo] = leerClave(clave)
          return `nivel ${nivel}, ensayo ${ensayo}`
        }}
        otra={{
          rotulo: 'Figura que no está en la lista',
          opciones: (nivel) =>
            LAMINA_1.flat().filter(
              (figura) => !SECUENCIAS_VISOESPACIALES[nivel as NivelVisoespacial].includes(figura),
            ),
        }}
        vacio="No señaló ninguna"
        cerrada={cerrada}
        alAnotar={(nuevos) => alAnotar({ ensayos: nuevos })}
      >
        <PieDeHoja
          casillas={[['sustituciones', 'Sustituciones']]}
          totales={anotados.length === 0 ? {} : { sustituciones }}
        />
      </ConEnsayos>
    </div>
  )
}
