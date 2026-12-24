import { useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { idDelSimulacro, tiendaDePractica } from '../../almacen'
import { crearEvaluacion } from '../../almacen/evaluacion'
import { useTienda } from '../../almacen/usar'
import { subpruebaDe } from '../../contenido/fichas'
import { nombrarPuntuacion } from '../../contenido/subpruebas'
import { useEstudio, type Intento } from '../../estudio'
import {
  naturalesDelSimulacro,
  siguienteDe,
  simulacrosDe,
  tramosDe,
} from '../../estudio/simulacro'
import {
  describirGrupo,
  escribirNormalizada,
  ID_REDONDEO,
  type Columna,
  type Elecciones,
  type IdGrupo,
  type Naturales,
  type ResultadoConBaremo,
} from '../../motor'
import { valoresDeResumen } from '../../practica/codigos'
import {
  buscarProtocolo,
  inventarProtocolo,
  naturalesDe,
  resultadoDe,
  subpruebasDe,
  type Protocolo,
} from '../../practica/laboratorio/clave'
import { columnasDe } from '../../practica/laboratorio/corregir'
import type { PersonaCompleta } from '../../practica/personas'
import { Avisos } from '../../ui/Avisos'
import { ElegirGrupo } from '../../ui/ElegirGrupo'
import { Marca } from '../../ui/Marca'
import { Pagina } from '../../ui/Pagina'
import { resumir } from '../../ui/resumen'
import { contar, hoy } from '../../ui/textos'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { NoEncontrada } from '../Fallo'
import { ConOrigen } from '../resultados/ConOrigen'
import { Decisiones } from '../resultados/Decisiones'
import { HojaDeResumen } from '../resultados/HojaDeResumen'
import { Perfil } from '../resultados/Perfil'
import { Totales } from '../resultados/Totales'
import { Consecuencias, type FilaDeConsecuencia } from './FinDelReto'
import { Llegada, type Recorrido } from './Llegada'
import './practicar.css'
import './laboratorio.css'

function Lista({
  titulo,
  personas,
  intentos,
}: {
  titulo: string
  personas: readonly PersonaCompleta[]
  intentos: readonly Intento[]
}) {
  if (personas.length === 0) return null
  return (
    <section className="seccion">
      <h2>{titulo}</h2>
      <ul className="por-repetir">
        {personas.map((una) => {
          const { nombre, edad } = una.persona
          const tramos = tramosDe(intentos, una)
          const hechas = tramos.filter(({ intento }) => intento).length
          return (
            <li key={una.id}>
              <p>
                {nombre}, {edad} años.{' '}
                <span className="nota">
                  {hechas} de {tramos.length} subpruebas. Grupo de {describirGrupo(una.grupo)}
                </span>
              </p>
              <Link className="boton boton-chico" to={`/practicar/simulacro/${una.id}`}>
                {hechas < tramos.length ? 'Seguir' : 'Ver'}
                <span className="solo-lector"> el de {nombre}</span>
              </Link>
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** `/practicar/simulacro` */
export function Simulacro() {
  const { intentos, cargado } = useEstudio()
  const navegar = useNavigate()
  const [grupo, setGrupo] = useState<IdGrupo>('16-30_esc10-24')
  if (!cargado) return <p role="status">Cargando…</p>
  const suyos = simulacrosDe(intentos)
  const aMedias = suyos.filter((uno) => siguienteDe(intentos, uno) !== null)

  function empezar() {
    const vistos = new Set(intentos.flatMap(({ caso }) => caso ?? []))
    navegar(`/practicar/simulacro/${inventarProtocolo(grupo, vistos).id}`)
  }

  return (
    <Pagina titulo="Simulacro completo" antetitulo={<Link to="/practicar">Practicar</Link>}>
      <AvisoDeEstudio />
      <p>
        Todas las subpruebas de un grupo, en el orden del protocolo y con la misma persona. Aplicas
        en vivo y sin ayudas. Al final ves tu hoja de resumen y en qué se aparta de la correcta.
        Puedes dejarlo entre una subprueba y otra.
      </p>
      <Lista titulo="Sin terminar" personas={aMedias} intentos={intentos} />
      <section className="seccion nuevo-protocolo" aria-labelledby="titulo-nuevo">
        <h2 id="titulo-nuevo">Un simulacro nuevo</h2>
        <ElegirGrupo
          elegido={grupo}
          alElegir={setGrupo}
          nota={(id) => contar(subpruebasDe(id).length, 'subprueba', 'subpruebas')}
        />
        <div className="botones">
          <button type="button" className="boton boton-principal" onClick={empezar}>
            Recibir a una persona
          </button>
        </div>
      </section>
      <Lista
        titulo="Terminados"
        personas={suyos.filter((uno) => !aMedias.includes(uno))}
        intentos={intentos}
      />
    </Pagina>
  )
}

/** Las subpruebas en orden: solo se puede aplicar la que sigue. */
function Tramos({ protocolo, intentos }: { protocolo: Protocolo; intentos: readonly Intento[] }) {
  const siguiente = siguienteDe(intentos, protocolo)
  return (
    <ol className="tramos">
      {tramosDe(intentos, protocolo).map(({ subprueba, intento }) => {
        const { numero, nombre } = subpruebaDe(subprueba)
        const ruta = `/practicar/${subprueba}/${protocolo.id}/reto`
        const esLaQueSigue = subprueba === siguiente
        const conErrores = Object.values(intento?.reglas ?? {}).some(({ mal }) => mal > 0)
        return (
          <li key={subprueba} aria-current={esLaQueSigue ? 'step' : undefined}>
            <span className="numero">
              <Marca signos={intento ? ['diagonal'] : esLaQueSigue ? ['circulo'] : []}>
                {numero}
              </Marca>
            </span>
            <span>
              {nombre}{' '}
              <span className="nota">
                {intento ? (conErrores ? 'Con diferencias' : 'Sin diferencias') : ''}
              </span>
            </span>
            {intento ? (
              <Link to={`${ruta}?intento=${intento.id}`}>
                Ver la comparación<span className="solo-lector"> de {nombre}</span>
              </Link>
            ) : (
              esLaQueSigue && (
                <Link className="boton boton-principal" to={ruta}>
                  Aplicar<span className="solo-lector"> {nombre}</span>
                </Link>
              )
            )}
          </li>
        )
      })}
    </ol>
  )
}

function recorridoDe({ areas, total }: ResultadoConBaremo, columna: Columna): Recorrido {
  const suya = columna === 'TOTAL' ? total : areas[columna]
  const { estado, natural, normalizada, niveles } = suya
  return {
    suma: natural,
    normalizada: normalizada && escribirNormalizada(normalizada),
    nivel: niveles.join(' o ') || null,
    falta: estado === 'pendiente' ? 'Falta tu decisión' : 'Incompleta',
  }
}

/** Las puntuaciones que llegarían distintas a la hoja de resumen. */
const distintasDe = ({ hojas }: Protocolo, naturales: Naturales): FilaDeConsecuencia[] =>
  hojas
    .flatMap(({ porContar }) => porContar)
    .map(({ variable, cuenta }) => {
      const tuya = naturales[variable]
      return {
        variable,
        rotulo: nombrarPuntuacion(variable),
        tuyas: typeof tuya === 'number' ? valoresDeResumen(tuya) : [],
        correctas: valoresDeResumen(cuenta.valor),
      }
    })
    .filter(({ tuyas, correctas }) => tuyas.join() !== correctas.join())

const SIN_ELEGIR: Elecciones = {}

/** De tus registros a la hoja de resumen, junto a la que correspondía. */
function ResultadoDelSimulacro({
  protocolo,
  intentos,
}: {
  protocolo: Protocolo
  intentos: readonly Intento[]
}) {
  const { persona } = protocolo
  const navegar = useNavigate()
  // Se guarda al empezar el informe, con las prácticas y nunca con las evaluaciones.
  const id = idDelSimulacro(protocolo.id)
  const { carga, evaluaciones } = useTienda(tiendaDePractica)
  const guardada = evaluaciones.find((una) => una.id === id)
  const [recientes, setElecciones] = useState<Elecciones | null>(null)
  const elecciones = recientes ?? guardada?.elecciones ?? SIN_ELEGIR
  const evaluacion = useMemo(() => {
    const { nombre, edad, escolaridad } = persona
    const datos = { persona: `${nombre}, simulacro`, fecha: hoy(), nacimiento: null }
    const naturales = naturalesDelSimulacro(intentos, protocolo)
    return { ...crearEvaluacion({ ...datos, edad, escolaridad }), naturales, elecciones }
  }, [persona, intentos, protocolo, elecciones])
  const { resultado } = resumir(evaluacion)

  function escribirElInforme(): void {
    const { naturales } = evaluacion
    if (guardada) tiendaDePractica.cambiar(id, { naturales, elecciones })
    else tiendaDePractica.agregar({ ...evaluacion, id })
    void navegar(`/resultados/${id}/informe`)
  }

  const medio = elecciones[ID_REDONDEO] === 'sube' ? 'sube' : 'baja'
  const correcto = resultadoDe(protocolo, naturalesDe(protocolo, medio))
  if (resultado.tipo !== 'con-baremo' || correcto.tipo !== 'con-baremo') return null

  const distintas = distintasDe(protocolo, evaluacion.naturales)
  const decisiones = [...resultado.pendientes, ...resultado.tomadas].sort((a, b) =>
    a.id.localeCompare(b.id),
  )
  return (
    <ConOrigen evaluacion={evaluacion} resultado={resultado}>
      {decisiones.length > 0 && (
        <Decisiones
          decisiones={decisiones}
          pendientes={resultado.pendientes.length}
          alElegir={(id, eleccion) => {
            const { [id]: _, ...resto } = elecciones
            setElecciones(eleccion === null ? resto : { ...resto, [id]: eleccion })
          }}
        />
      )}
      <section className="seccion" aria-labelledby="titulo-llegada">
        <h2 id="titulo-llegada">A dónde llegaste</h2>
        <Llegada
          columnas={columnasDe('TODO').map((columna) => ({
            columna,
            tuyo: recorridoDe(resultado, columna),
            correcto: recorridoDe(correcto, columna),
          }))}
        />
      </section>
      <section className="seccion" aria-labelledby="titulo-distintas">
        <h2 id="titulo-distintas">Qué puntuaciones cambiaron</h2>
        {distintas.length > 0 ? (
          <Consecuencias caso={protocolo} filas={distintas} />
        ) : (
          <p>Ninguna: tus naturales son las correctas.</p>
        )}
      </section>
      {resultado.avisos.length > 0 && (
        <section className="seccion" aria-labelledby="titulo-avisos">
          <h2 id="titulo-avisos">Avisos</h2>
          <Avisos avisos={resultado.avisos} />
        </section>
      )}
      <section className="seccion" aria-labelledby="titulo-totales">
        <h2 id="titulo-totales">Tus puntuaciones totales</h2>
        <Totales resultado={resultado} />
      </section>
      <section className="seccion seccion-resumen" aria-labelledby="titulo-resumen">
        <h2 id="titulo-resumen">Tu hoja de resumen</h2>
        <HojaDeResumen resultado={resultado} />
      </section>
      <section className="seccion seccion-perfil" aria-labelledby="titulo-perfil">
        <h2 id="titulo-perfil">Tu perfil por subprueba</h2>
        <Perfil evaluacion={evaluacion} resultado={resultado} />
      </section>
      <section className="seccion" aria-labelledby="titulo-informe">
        <h2 id="titulo-informe">El informe</h2>
        <p>
          Unas reglas proponen el borrador con tus puntuaciones. Lo reescribes y queda guardado con
          este simulacro, aparte de tus evaluaciones.
        </p>
        <div className="botones enlaces">
          <button
            type="button"
            className="boton boton-principal"
            disabled={carga === 'cargando'}
            onClick={escribirElInforme}
          >
            {guardada ? 'Seguir con el informe' : 'Escribir el informe'}
          </button>
        </div>
      </section>
    </ConOrigen>
  )
}

/** `/practicar/simulacro/:persona` */
export function UnSimulacro() {
  const { persona: id = '' } = useParams()
  const { intentos, cargado } = useEstudio()
  const protocolo = buscarProtocolo(id)
  if (!protocolo) return <NoEncontrada />
  if (!cargado) return <p role="status">Cargando…</p>
  const { nombre, edad, escolaridad, nota } = protocolo.persona
  const faltan = tramosDe(intentos, protocolo).filter(({ intento }) => !intento).length
  const terminado = faltan === 0
  return (
    <Pagina
      titulo={`${nombre}, ${edad} años`}
      antetitulo={<Link to="/practicar/simulacro">Simulacro completo</Link>}
      acciones={
        <p className="menor persona-ficticia">
          <span className="etiqueta">Ejemplo simulado</span> {nota}
          {escolaridad !== null && ` Escolaridad: ${escolaridad} años.`} Grupo de{' '}
          {describirGrupo(protocolo.grupo)}.
        </p>
      }
      ancho={terminado ? 'tabla' : 'lectura'}
    >
      <AvisoDeEstudio />
      {terminado && <ResultadoDelSimulacro protocolo={protocolo} intentos={intentos} />}
      <section className="seccion" aria-labelledby="titulo-tramos">
        <h2 id="titulo-tramos">
          {terminado
            ? 'Subprueba por subprueba'
            : `${faltan === 1 ? 'Falta' : 'Faltan'} ${contar(faltan, 'subprueba', 'subpruebas')}`}
        </h2>
        <Tramos protocolo={protocolo} intentos={intentos} />
      </section>
    </Pagina>
  )
}
