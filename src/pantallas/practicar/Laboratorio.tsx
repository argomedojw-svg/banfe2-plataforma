import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { elegir } from '../../azar'
import { estudio, useEstudio } from '../../estudio'
import {
  protocolosDe,
  sumarMarcadores,
  type IntentoDeLaboratorio,
  type Marcador,
} from '../../estudio/laboratorio'
import { DATOS, NOMBRE_COLUMNA } from '../../motor'
import { buscarProtocolo, inventarProtocolo } from '../../practica/laboratorio/clave'
import {
  NOMBRE_DE_PASO,
  PASOS_DE_CALIFICAR,
  SIN_RESPONDER,
  type Alcance,
} from '../../practica/laboratorio/corregir'
import { buscarPersona } from '../../practica/personas'
import { Pagina } from '../../ui/Pagina'
import { enumerar, escribirMomento } from '../../ui/textos'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { NoEncontrada } from '../Fallo'
import { CalificarProtocolo } from './CalificarProtocolo'
import { CorreccionDeProtocolo } from './CorreccionDeProtocolo'
import { empezar } from './intento'
import './practicar.css'
import './laboratorio.css'

const NOMBRE_DE_ALCANCE: Record<Alcance, string> = {
  OM: NOMBRE_COLUMNA.OM,
  PFA: NOMBRE_COLUMNA.PFA,
  DL: NOMBRE_COLUMNA.DL,
  TODO: 'La batería entera',
}

/** Con un adulto. A los 6 y 7 años son menos. */
const CUANTAS: readonly [Alcance, number][] = [
  ['PFA', 5],
  ['OM', 10],
  ['DL', 30],
  ['TODO', 45],
]

/** Sin decir el grupo: elegirlo es el primer paso de la calificación. */
const EDADES = [
  { id: 'todas', rotulo: 'Cualquier edad', desde: 6, hasta: 80 },
  { id: 'menores', rotulo: 'De 6 a 15 años', desde: 6, hasta: 15 },
  { id: 'adultos', rotulo: 'De 16 a 55', desde: 16, hasta: 55 },
  { id: 'mayores', rotulo: 'De 56 a 80', desde: 56, hasta: 80 },
] as const

function Elegir<T extends string>({
  titulo,
  opciones,
  elegida,
  alElegir,
}: {
  titulo: string
  opciones: readonly { id: T; rotulo: string }[]
  elegida: T
  alElegir: (id: T) => void
}) {
  return (
    <fieldset className="elegir">
      <legend>{titulo}</legend>
      <div className="elegir-area">
        {opciones.map(({ id, rotulo }) => (
          <label key={id}>
            <input
              type="radio"
              className="solo-lector"
              name={titulo}
              checked={id === elegida}
              onChange={() => alElegir(id)}
            />
            {rotulo}
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function DondeFallas({ marcador }: { marcador: Marcador }) {
  const peor = PASOS_DE_CALIFICAR.map((paso) => ({ paso, ...marcador[paso] }))
    .filter(({ mal }) => mal > 0)
    .sort((a, b) => b.mal / (b.bien + b.mal) - a.mal / (a.bien + a.mal))[0]
  return (
    <section className="seccion" aria-labelledby="titulo-pasos">
      <h2 id="titulo-pasos">En qué paso fallas</h2>
      <table className="tabla-progreso">
        <thead>
          <tr>
            <th scope="col">Paso</th>
            <th scope="col">Bien</th>
            <th scope="col">Mal</th>
          </tr>
        </thead>
        <tbody>
          {PASOS_DE_CALIFICAR.map((paso) => (
            <tr key={paso}>
              <th scope="row">{NOMBRE_DE_PASO[paso]}</th>
              <td data-columna="Bien">{marcador[paso].bien}</td>
              <td data-columna="Mal">{marcador[paso].mal}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        {peor
          ? `Donde más se te escapa es en el paso «${NOMBRE_DE_PASO[peor.paso].toLowerCase()}».`
          : 'Hasta ahora, ningún error.'}
      </p>
    </section>
  )
}

/** Los errores de un protocolo corregido, en pocas palabras. */
function resumir({ laboratorio: { marcador } }: IntentoDeLaboratorio): string {
  if (!marcador) return 'Sin terminar'
  const mal = PASOS_DE_CALIFICAR.filter((paso) => marcador[paso].mal > 0)
  if (mal.length === 0) return 'Sin errores'
  return `Errores de ${enumerar(mal.map((paso) => NOMBRE_DE_PASO[paso].toLowerCase()))}`
}

function Protocolos({ titulo, intentos }: { titulo: string; intentos: readonly IntentoDeLaboratorio[] }) {
  if (intentos.length === 0) return null
  return (
    <section className="seccion" aria-label={titulo}>
      <h2>{titulo}</h2>
      <ul className="por-repetir">
        {intentos.map((intento) => {
          const persona = buscarPersona(intento.caso)?.persona
          return (
            persona && (
              <li key={intento.id}>
                <p>
                  {persona.nombre}, {persona.edad} años.{' '}
                  {NOMBRE_DE_ALCANCE[intento.laboratorio.alcance]}{' '}
                  <span className="nota">
                    {resumir(intento)}. {escribirMomento(intento.fecha)}
                  </span>
                </p>
                <Link className="boton boton-chico" to={`/practicar/laboratorio/${intento.id}`}>
                  {intento.terminado ? 'Ver' : 'Seguir'}
                </Link>
              </li>
            )
          )
        })}
      </ul>
    </section>
  )
}

/** Cuántos protocolos corregidos se listan. */
const A_LA_VISTA = 6

/** `/practicar/laboratorio` */
export function Laboratorio() {
  const { intentos, cargado } = useEstudio()
  const navegar = useNavigate()
  const [alcance, setAlcance] = useState<Alcance>('PFA')
  const [edad, setEdad] = useState<(typeof EDADES)[number]['id']>('todas')
  if (!cargado) return <p role="status">Cargando…</p>

  function abrir() {
    const { desde, hasta } = EDADES.find(({ id }) => id === edad)!
    const grupos = DATOS.grupos.filter((uno) => uno.edad[0] >= desde && uno.edad[1] <= hasta)
    const vistos = new Set(intentos.flatMap(({ caso }) => caso ?? []))
    const { id: caso } = inventarProtocolo(elegir(Math.random, grupos).id, vistos)
    const intento = {
      ...empezar({ subprueba: null, caso, nivel: 'laboratorio' }),
      laboratorio: { alcance, respuestas: SIN_RESPONDER },
    }
    estudio.anotar(intento)
    navegar(`/practicar/laboratorio/${intento.id}`)
  }

  const protocolos = protocolosDe(intentos)
  const marcador = sumarMarcadores(intentos)
  return (
    <Pagina titulo="Laboratorio de calificación" antetitulo={<Link to="/practicar">Practicar</Link>}>
      <AvisoDeEstudio />
      <p>
        Protocolos ya respondidos y sin calificar. Cuentas en cada hoja, buscas los códigos, sumas y
        clasificas. Al corregir ves en qué paso está el error y qué arrastra.
      </p>
      <Protocolos
        titulo="Sin terminar"
        intentos={protocolos.filter(({ terminado }) => !terminado)}
      />
      <section className="seccion nuevo-protocolo" aria-labelledby="titulo-nuevo">
        <h2 id="titulo-nuevo">Un protocolo nuevo</h2>
        <Elegir
          titulo="Qué calificas"
          opciones={CUANTAS.map(([id, cuantas]) => ({
            id,
            rotulo: `${NOMBRE_DE_ALCANCE[id]} · ${cuantas}`,
          }))}
          elegida={alcance}
          alElegir={setAlcance}
        />
        <p className="menor secundario">
          El número son las puntuaciones que tendrás que contar con una persona adulta. De 6 a 9 años
          son menos.
        </p>
        <Elegir titulo="De qué edad" opciones={EDADES} elegida={edad} alElegir={setEdad} />
        <div className="botones">
          <button type="button" className="boton boton-principal" onClick={abrir}>
            Recibir un protocolo
          </button>
        </div>
      </section>
      {marcador && <DondeFallas marcador={marcador} />}
      <Protocolos
        titulo="Corregidos"
        intentos={protocolos.filter(({ terminado }) => terminado).slice(0, A_LA_VISTA)}
      />
    </Pagina>
  )
}

/** `/practicar/laboratorio/:intento` */
export function ProtocoloDelLaboratorio() {
  const { intento: id } = useParams()
  const { intentos, cargado } = useEstudio()
  if (!cargado) return <p role="status">Cargando…</p>
  const intento = intentos.find((uno) => uno.id === id)
  const protocolo = intento?.caso ? buscarProtocolo(intento.caso) : null
  if (!intento?.laboratorio || !protocolo) return <NoEncontrada />
  const { nombre, edad, escolaridad, nota } = protocolo.persona
  const { alcance } = intento.laboratorio
  return (
    <Pagina
      titulo={`${nombre}, ${edad} años`}
      antetitulo={
        <>
          <Link to="/practicar/laboratorio">Laboratorio</Link> · {NOMBRE_DE_ALCANCE[alcance]}
        </>
      }
      acciones={
        <p className="menor persona-ficticia">
          <span className="etiqueta">Ejemplo simulado</span> {nota}
          {escolaridad !== null && ` Escolaridad: ${escolaridad} años.`}
        </p>
      }
      ancho="hoja"
      compacta
    >
      <AvisoDeEstudio />
      {intento.terminado ? (
        <CorreccionDeProtocolo protocolo={protocolo} laboratorio={intento.laboratorio} />
      ) : (
        <CalificarProtocolo
          key={intento.id}
          protocolo={protocolo}
          laboratorio={intento.laboratorio}
          alCambiar={(laboratorio) => estudio.anotar({ ...intento, laboratorio })}
          alCorregir={(laboratorio, reglas) =>
            estudio.anotar({ ...intento, laboratorio, reglas, terminado: true })
          }
        />
      )}
    </Pagina>
  )
}
