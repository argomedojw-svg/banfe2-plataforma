import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { subpruebaDe } from '../../contenido/fichas'
import { REGLAS } from '../../contenido/reglas'
import type { Intento } from '../../estudio'
import type { Laboratorio } from '../../estudio/laboratorio'
import {
  DATOS,
  describirGrupo,
  escribirRango,
  filaDeTablaA,
  NOMBRE_COLUMNA,
  tablaA,
  tablaB,
  VARIABLES,
  type Columna,
  type GrupoNormativo,
  type IdGrupo,
  type Nivel,
  type Variable,
} from '../../motor'
import type { HojaRespondida, PorContar, Protocolo } from '../../practica/laboratorio/clave'
import {
  columnasDe,
  corregirProtocolo,
  escribirEscalon,
  hojasDe,
  PASOS_DE_CALIFICAR,
  type Respuestas,
} from '../../practica/laboratorio/corregir'
import { Marca } from '../../ui/Marca'
import { contar, escribirReloj } from '../../ui/textos'
import { TALLERES } from '../subpruebas'
import { leerNumero } from './numeros'

const NIVELES: readonly Nivel[] = DATOS.clasificacion_totales.map(({ nivel }) => nivel)

/** Cambia una respuesta, o la quita si quedó en blanco. */
function poner<K extends string, T>(
  todas: Readonly<Partial<Record<K, T>>>,
  clave: K,
  valor: T | null,
): Partial<Record<K, T>> {
  const nuevas: Partial<Record<K, T>> = { ...todas }
  if (valor === null) delete nuevas[clave]
  else nuevas[clave] = valor
  return nuevas
}

function Casilla({
  rotulo,
  pista,
  valor,
  alCambiar,
}: {
  rotulo: string
  pista?: ReactNode
  valor: number | undefined
  alCambiar: (valor: number | null) => void
}) {
  const [texto, setTexto] = useState(valor === undefined ? '' : `${valor}`)
  const aviso = useId()
  const leido = leerNumero(texto)
  const conDecimales = leido !== null && !Number.isInteger(leido)
  return (
    <div className="campo">
      <label className="campo">
        <span>{rotulo}</span>
        {pista && <span className="pista-de-casilla">{pista}</span>}
        <input
          className="entrada"
          inputMode="decimal"
          autoComplete="off"
          value={texto}
          aria-describedby={conDecimales ? aviso : undefined}
          onChange={({ target }) => {
            setTexto(target.value)
            const nuevo = leerNumero(target.value)
            alCambiar(nuevo !== null && Number.isInteger(nuevo) ? nuevo : null)
          }}
        />
      </label>
      {conDecimales && (
        <small id={aviso} role="status">
          Aquí va redondeado a entero. Con 0.5 exacto el manual no dice hacia dónde: valen los dos.
        </small>
      )}
    </div>
  )
}

interface Comun {
  protocolo: Protocolo
  respuestas: Respuestas
  responder: (cambio: Partial<Respuestas>) => void
}

/** El primer paso: de qué tablas se lee todo lo demás. Se corrige en el momento. */
function ElegirGrupo({ protocolo, respuestas, responder }: Comun) {
  const { grupo, persona } = protocolo
  const [marcado, setMarcado] = useState<IdGrupo | null>(null)
  const elegido = respuestas.grupo
  const suyas = `Sus tablas son la ${tablaA(grupo.id)} y la ${tablaB(grupo.id, 'OM')}`
  return (
    <>
      <p>
        De su edad y su escolaridad salen las tablas de todo lo demás. {persona.nombre} tiene{' '}
        {persona.edad} años
        {persona.escolaridad !== null && ` y ${persona.escolaridad} de escolaridad`}.
      </p>
      <fieldset className="grupos-normativos" disabled={elegido !== undefined}>
        <legend className="solo-lector">Grupo normativo</legend>
        {DATOS.grupos.map((uno) => (
          <label key={uno.id}>
            <input
              type="radio"
              name="grupo"
              checked={uno.id === (elegido ?? marcado)}
              onChange={() => setMarcado(uno.id)}
            />
            {describirGrupo(uno)}
          </label>
        ))}
      </fieldset>
      {elegido ? (
        <p role="status">
          {elegido === grupo.id ? (
            <>
              <strong>Correcto.</strong> {suyas}.
            </>
          ) : (
            <>
              <strong className="rotulo-errata">No es ese.</strong> Le toca el de{' '}
              {describirGrupo(grupo)}. {suyas}. Desde aquí se califica con ellas.
            </>
          )}
        </p>
      ) : (
        <div className="botones">
          <button
            type="button"
            className="boton boton-principal"
            disabled={!marcado}
            onClick={() => marcado && responder({ grupo: marcado })}
          >
            Comprobar
          </button>
        </div>
      )}
    </>
  )
}

/** Una hoja ya respondida: de ella salen las naturales. */
function ContarEnLaHoja({
  protocolo,
  respuestas,
  responder,
  hoja: { subprueba, porContar },
}: Comun & { hoja: HojaRespondida }) {
  const { Protocolo } = TALLERES[subprueba]
  const { naturales } = respuestas
  const { pantalla } = REGLAS[porContar[0]!.cuenta.regla]
  return (
    <div className="hoja-y-cuentas">
      <section className="protocolo" aria-label="El protocolo">
        <Protocolo id={protocolo.id} />
      </section>
      <div className="cuentas-de-la-hoja">
        <h3>Pasa a la hoja de resumen</h3>
        {porContar.map(({ variable, rotulo, cuenta: { reloj } }) => (
          <Casilla
            key={variable}
            rotulo={rotulo}
            {...(reloj !== undefined && {
              pista: `En segundos. El cronómetro marcó ${escribirReloj(reloj)}`,
            })}
            valor={naturales[variable]}
            alCambiar={(valor) => responder({ naturales: poner(naturales, variable, valor) })}
          />
        ))}
        <p className="menor">
          <Link to={`/aprender/${subprueba}/${pantalla}`}>Cómo se califica</Link>
        </p>
      </div>
    </div>
  )
}

/** Un 0 en Ordenamiento no está en la tabla A: su código también es 0. */
const puedeSerCero = (variable: Variable) => variable.startsWith('ordenamiento')

function FilaPorCodificar({
  grupo,
  una: { variable, via },
  respuestas: { naturales, codigos },
  responder,
  irALaHoja,
}: Pick<Comun, 'respuestas' | 'responder'> & {
  grupo: GrupoNormativo
  una: PorContar
  irALaHoja: () => void
}) {
  const { rotulo } = VARIABLES[variable]
  const natural = naturales[variable]
  const elegir = (codigo: number, dicho: string, visto: ReactNode) => (
    <label>
      <input
        type="radio"
        className="solo-lector"
        name={variable}
        aria-label={`${rotulo}, código ${codigo}: ${dicho}`}
        checked={codigos[variable] === codigo}
        onChange={() => responder({ codigos: poner(codigos, variable, codigo) })}
      />
      <span>{visto}</span>
    </label>
  )
  return (
    <tr>
      <th scope="row">
        {rotulo}
        {puedeSerCero(variable) && elegir(0, 'no la logró', 'No la logró: 0')}
      </th>
      <td className="anotado">
        {natural ?? (
          <button type="button" className="boton boton-chico" onClick={irALaHoja}>
            Falta
          </button>
        )}
      </td>
      {via === 'directa' ? (
        <td colSpan={5} className="gris">
          Se suma tal cual
        </td>
      ) : (
        filaDeTablaA(grupo, variable)!.map(({ codigo, rango }) => (
          <td key={codigo} data-codigo={codigo}>
            {rango ? (
              elegir(codigo, escribirRango(rango), escribirRango(rango))
            ) : (
              <span className="secundario">
                <span aria-hidden="true">x</span>
                <span className="solo-lector">Sin código {codigo}</span>
              </span>
            )}
          </td>
        ))
      )}
    </tr>
  )
}

/** La suma, su normalizada y el nivel de una columna de la tabla B. */
function CerrarColumna({
  grupo,
  columna,
  respuestas: { sumas, normalizadas, niveles },
  responder,
}: Pick<Comun, 'respuestas' | 'responder'> & { grupo: GrupoNormativo; columna: Columna }) {
  const tabla = `Tabla ${tablaB(grupo.id, columna)}`
  return (
    <>
      <div className="cerrar-columna">
        <Casilla
          rotulo={columna === 'TOTAL' ? 'Suma de las tres áreas' : 'Suma del área'}
          valor={sumas[columna]}
          alCambiar={(valor) => responder({ sumas: poner(sumas, columna, valor) })}
        />
        <Casilla
          rotulo="Normalizada"
          valor={normalizadas[columna]}
          alCambiar={(valor) => responder({ normalizadas: poner(normalizadas, columna, valor) })}
        />
        <label className="campo">
          <span>Clasificación</span>
          <select
            className="entrada"
            value={niveles[columna] ?? ''}
            onChange={({ target }) => {
              const nivel = NIVELES.find((uno) => uno === target.value) ?? null
              responder({ niveles: poner(niveles, columna, nivel) })
            }}
          >
            <option value="">Elegir</option>
            {NIVELES.map((nivel) => (
              <option key={nivel}>{nivel}</option>
            ))}
          </select>
        </label>
      </div>
      <details className="detalle">
        <summary>
          {tabla}, columna {NOMBRE_COLUMNA[columna]}
        </summary>
        <table className="columna-b">
          <thead>
            <tr>
              <th scope="col">Natural</th>
              <th scope="col">Normalizada</th>
            </tr>
          </thead>
          <tbody>
            {grupo.tablaB[columna].map(([natural, normalizada], i) => (
              <tr key={i}>
                <th scope="row">{natural}</th>
                <td>{normalizada ?? 'En blanco'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}

/** Lo que falta por escribir en la hoja de resumen. */
function contarBlancos(protocolo: Protocolo, { alcance, respuestas }: Laboratorio): number {
  const { naturales, codigos, sumas, normalizadas, niveles } = respuestas
  const porContar = hojasDe(protocolo, alcance).flatMap((hoja) => hoja.porContar)
  const columnas = columnasDe(alcance)
  return [
    ...porContar.map(({ variable }) => naturales[variable]),
    ...porContar.flatMap(({ variable, via }) => (via === 'codigo' ? [codigos[variable]] : [])),
    ...columnas.flatMap((una) => [sumas[una], normalizadas[una], niveles[una]]),
  ].filter((uno) => uno === undefined).length
}

function LlenarElResumen({
  protocolo,
  laboratorio,
  responder,
  irALaHoja,
  alCorregir,
}: Omit<Comun, 'respuestas'> & {
  laboratorio: Laboratorio
  irALaHoja: (variable: Variable) => void
  alCorregir: () => void
}) {
  const { grupo } = protocolo
  const { alcance, respuestas } = laboratorio
  const porContar = hojasDe(protocolo, alcance).flatMap((hoja) => hoja.porContar)
  const blancos = contarBlancos(protocolo, laboratorio)
  return (
    <>
      <p>
        Marca la celda de la tabla {tablaA(grupo.id)} donde cae cada natural: su columna es el
        código. Después suma y busca la normalizada en la tabla {tablaB(grupo.id, 'OM')}.
      </p>
      {columnasDe(alcance).map((columna) => (
        <section key={columna} className="area-por-llenar" aria-labelledby={`titulo-${columna}`}>
          <h3 id={`titulo-${columna}`}>{NOMBRE_COLUMNA[columna]}</h3>
          {columna !== 'TOTAL' && (
            <table className="por-codificar">
              <thead>
                <tr>
                  <th scope="col">Puntuación</th>
                  <th scope="col">Natural</th>
                  {[1, 2, 3, 4, 5].map((codigo) => (
                    <th key={codigo} scope="col">
                      <span className="solo-lector">Código </span>
                      {codigo}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {porContar
                  .filter(({ area }) => area === columna)
                  .map((una) => (
                    <FilaPorCodificar
                      key={una.variable}
                      grupo={grupo}
                      una={una}
                      respuestas={respuestas}
                      responder={responder}
                      irALaHoja={() => irALaHoja(una.variable)}
                    />
                  ))}
              </tbody>
            </table>
          )}
          <CerrarColumna
            grupo={grupo}
            columna={columna}
            respuestas={respuestas}
            responder={responder}
          />
        </section>
      ))}
      <details className="detalle">
        <summary>Los tramos de la clasificación</summary>
        <ul>
          {NIVELES.map((nivel) => (
            <li key={nivel}>
              {nivel}: {escribirEscalon(nivel)}
            </li>
          ))}
        </ul>
      </details>
      <div className="botones botones-con-nota">
        <button type="button" className="boton boton-principal" onClick={alCorregir}>
          Corregir
        </button>
        {blancos > 0 && (
          <p className="menor" role="status">
            {blancos === 1 ? 'Queda' : 'Quedan'} {contar(blancos, 'casilla', 'casillas')} en blanco.
            Contarán como errores.
          </p>
        )}
      </div>
    </>
  )
}

/** Un protocolo respondido: el grupo, cada hoja y la hoja de resumen. */
export function CalificarProtocolo({
  protocolo,
  laboratorio,
  alCambiar,
  alCorregir,
}: {
  protocolo: Protocolo
  laboratorio: Laboratorio
  alCambiar: (laboratorio: Laboratorio) => void
  alCorregir: (laboratorio: Laboratorio, reglas: Intento['reglas']) => void
}) {
  const { alcance, respuestas } = laboratorio
  const hojas = hojasDe(protocolo, alcance)
  const estaLista = ({ porContar }: HojaRespondida) =>
    porContar.every(({ variable }) => respuestas.naturales[variable] !== undefined)
  const pasos = [
    { rotulo: 'Grupo', listo: respuestas.grupo !== undefined },
    ...hojas.map((hoja) => {
      const { numero, nombre } = subpruebaDe(hoja.subprueba)
      return { rotulo: `${numero}. ${nombre}`, listo: estaLista(hoja) }
    }),
    { rotulo: 'Hoja de resumen', listo: false },
  ]
  // Se retoma por lo primero que falte.
  const [paso, setPaso] = useState(() => pasos.findIndex(({ listo }) => !listo))
  const encabezado = useRef<HTMLHeadingElement>(null)
  const seMovio = useRef(false)
  useEffect(() => {
    if (seMovio.current) encabezado.current?.focus()
  }, [paso])

  function ir(nuevo: number) {
    seMovio.current = true
    setPaso(nuevo)
  }
  const responder = (cambio: Partial<Respuestas>) =>
    alCambiar({ ...laboratorio, respuestas: { ...respuestas, ...cambio } })

  function corregir() {
    const { pasos: corregidos, reglas } = corregirProtocolo(protocolo, alcance, respuestas)
    const marcador = Object.fromEntries(
      PASOS_DE_CALIFICAR.map((uno) => {
        const { bien, hallazgos } = corregidos[uno]
        return [uno, { bien, mal: hallazgos.length }]
      }),
    ) as unknown as NonNullable<Laboratorio['marcador']>
    alCorregir({ ...laboratorio, marcador }, reglas)
  }

  const hoja = hojas[paso - 1]
  const ultimo = pasos.length - 1
  const comun = { protocolo, respuestas, responder }
  return (
    <div className="laboratorio">
      <nav className="pasos-del-laboratorio" aria-label="Pasos">
        <ol>
          {pasos.map(({ rotulo, listo }, i) => (
            <li key={rotulo}>
              <button
                type="button"
                aria-current={i === paso ? 'step' : undefined}
                disabled={i > 0 && !respuestas.grupo}
                onClick={() => ir(i)}
              >
                <Marca signos={listo ? ['diagonal'] : []}>
                  <span className="hueco-de-signo" />
                </Marca>
                {rotulo}
                {listo && <span className="solo-lector">, hecho</span>}
              </button>
            </li>
          ))}
        </ol>
      </nav>
      <h2 ref={encabezado} tabIndex={-1}>
        {paso === 0 ? '¿Qué grupo normativo le toca?' : pasos[paso]!.rotulo}
      </h2>
      {paso === 0 && <ElegirGrupo {...comun} />}
      {hoja && <ContarEnLaHoja key={hoja.subprueba} {...comun} hoja={hoja} />}
      {paso === ultimo && (
        <LlenarElResumen
          {...comun}
          laboratorio={laboratorio}
          irALaHoja={(variable) =>
            ir(1 + hojas.findIndex((una) => una.porContar.some((otra) => otra.variable === variable)))
          }
          alCorregir={corregir}
        />
      )}
      {paso < ultimo && (paso > 0 || respuestas.grupo) && (
        <div className="botones">
          <button type="button" className="boton boton-principal" onClick={() => ir(paso + 1)}>
            {paso === ultimo - 1 ? 'A la hoja de resumen' : 'Siguiente hoja'}
          </button>
        </div>
      )}
    </div>
  )
}
