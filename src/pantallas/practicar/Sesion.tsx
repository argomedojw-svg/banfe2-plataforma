import { useMemo, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { esSubprueba, subpruebaDe } from '../../contenido/fichas'
import { REGLAS, type IdRegla } from '../../contenido/reglas'
import type { IdSubprueba } from '../../contenido/tipos'
import { estudio, useEstudio, type Intento } from '../../estudio'
import { NOMBRE_DE_NIVEL, pendienteDe, porRepetir } from '../../estudio/progreso'
import { nombrarGrupo } from '../../practica/codigos'
import { paradasDe, repartir, type Parada } from '../../practica/repaso'
import { NIVELES, type Modo, type Nivel } from '../../practica/tipos'
import { Pagina } from '../../ui/Pagina'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { montar, type Montaje } from '../estudio/montaje'
import { NoEncontrada } from '../Fallo'
import { Balance } from './Balance'
import { Demostracion } from './Demostracion'
import { Guia, type Resultado, type Tramo } from './Guia'
import { RetoDeCartas } from './RetoDeCartas'
import { RetoDeLaberintos } from './RetoDeLaberintos'
import './practicar.css'

type Datos = Pick<Intento, 'subprueba' | 'caso'> & { nivel: Modo }

const empezar = (datos: Datos): Intento => ({
  id: crypto.randomUUID(),
  fecha: new Date().toISOString(),
  terminado: false,
  reglas: {},
  ...datos,
})

/** Va guardando un intento a medida que se contesta. La copia al día es la de la tienda. */
function useIntento(crear: () => Intento) {
  const [inicial] = useState(crear)
  const suyo = (intentos: readonly Intento[]) =>
    intentos.find(({ id }) => id === inicial.id) ?? inicial
  const intento = suyo(useEstudio().intentos)

  const guardar = (cambio: (antes: Intento) => Partial<Intento>) => {
    const antes = suyo(estudio.leer().intentos)
    estudio.anotar({ ...antes, ...cambio(antes) })
  }

  return {
    intento,
    guardar,
    contestar({ bien, mal }: Resultado) {
      guardar((antes) => {
        const reglas = { ...antes.reglas }
        const sumar = (regla: IdRegla, bienes: number, males: number) => {
          const { bien: b, mal: m } = reglas[regla] ?? { bien: 0, mal: 0 }
          reglas[regla] = { bien: b + bienes, mal: m + males }
        }
        bien.forEach((regla) => sumar(regla, 1, 0))
        mal.forEach((regla) => sumar(regla, 0, 1))
        return { reglas }
      })
    },
  }
}

const AL_EMPEZAR = { paso: 0, elegidas: {} }

function PracticaGuiada(datos: { subprueba: IdSubprueba; caso: string }) {
  const [vez, setVez] = useState(1)
  return (
    <UnaPracticaGuiada
      key={vez}
      {...datos}
      // La primera vez sigue por donde se dejó; al pedirlo, empieza otra.
      retomar={vez === 1}
      alEmpezarOtra={() => setVez(vez + 1)}
    />
  )
}

function UnaPracticaGuiada({
  subprueba,
  caso,
  retomar,
  alEmpezarOtra,
}: {
  subprueba: IdSubprueba
  caso: string
  retomar: boolean
  alEmpezarOtra: () => void
}) {
  const datos = { subprueba, caso, nivel: 'guiada' } as const
  const { intento, guardar, contestar } = useIntento(
    () => (retomar ? pendienteDe(estudio.leer(), subprueba, caso) : null) ?? empezar(datos),
  )
  const { paso, elegidas } = intento.pausa ?? AL_EMPEZAR
  const [desde] = useState(paso)
  const tramos = useMemo(() => {
    const montaje = montar(subprueba, caso, elegidas)!
    return montaje.pasos.map(({ decisiones }, i): Tramo => ({ montaje, paso: i, decisiones }))
  }, [subprueba, caso, elegidas])

  return (
    <Guia
      tramos={tramos}
      desde={desde}
      alContestar={contestar}
      alPasar={(nuevo) => guardar(() => ({ pausa: { paso: nuevo, elegidas } }))}
      alElegirClase={(suyas) =>
        guardar(() => ({ pausa: { paso, elegidas: { ...elegidas, ...suyas } } }))
      }
      alTerminar={() => guardar(() => ({ terminado: true }))}
      alEmpezarOtra={alEmpezarOtra}
      final={
        <Balance reglas={intento.reglas}>
          <Link className="boton boton-principal" to={`/practicar/${subprueba}/${caso}/reto`}>
            Hacer el reto
          </Link>
          <button type="button" className="boton" onClick={alEmpezarOtra}>
            Repetir la práctica
          </button>
          <Link className="boton" to={`/practicar/${subprueba}`}>
            Ver los ejemplos
          </Link>
        </Balance>
      }
    />
  )
}

/** `/practicar/:subprueba/:caso/:nivel` */
export function Sesion() {
  const { subprueba, caso: id = '', nivel } = useParams()
  const { cargado } = useEstudio()
  if (!esSubprueba(subprueba) || !NIVELES.includes(nivel as Nivel)) return <NoEncontrada />
  const montaje = montar(subprueba, id)
  if (!montaje) return <NoEncontrada />
  if (!cargado) return <p role="status">Cargando…</p>
  return (
    <SesionDeCaso
      key={`${subprueba}/${id}/${nivel}`}
      montaje={montaje}
      nivel={nivel as Nivel}
    />
  )
}

function SesionDeCaso({ montaje, nivel }: { montaje: Montaje; nivel: Nivel }) {
  const { subprueba, caso } = montaje
  const { nombre, edad, nota } = caso.persona
  return (
    <Pagina
      titulo={`${nombre}, ${edad} años`}
      antetitulo={
        <>
          <Link to={`/practicar/${subprueba}`}>{subpruebaDe(subprueba).nombre}</Link> ·{' '}
          {NOMBRE_DE_NIVEL[nivel]}
        </>
      }
      acciones={
        <p className="menor persona-ficticia">
          <span className="etiqueta">Ejemplo simulado</span> {nota} Grupo de{' '}
          {nombrarGrupo(caso.persona)}.
        </p>
      }
      ancho="hoja"
      compacta
    >
      <AvisoDeEstudio />
      {nivel === 'demostracion' ? (
        <Demostracion montaje={montaje} />
      ) : nivel === 'guiada' ? (
        <PracticaGuiada subprueba={subprueba} caso={caso.id} />
      ) : subprueba === 'laberintos' ? (
        <RetoDeLaberintos id={caso.id} />
      ) : (
        <RetoDeCartas id={caso.id} />
      )}
    </Pagina>
  )
}

/** Hasta cuántos momentos se repasan de una sentada. */
const POR_REGLA = 5
const EN_TOTAL = 12

function RepasoDeReglas({ reglas }: { reglas: readonly IdRegla[] }) {
  const subpruebas = new Set(reglas.map((regla) => REGLAS[regla].subprueba))
  const [subprueba = null] = subpruebas.size === 1 ? subpruebas : []
  const { intento, guardar, contestar } = useIntento(() =>
    empezar({ subprueba, caso: null, nivel: 'repaso' }),
  )
  const [tramos] = useState(() => {
    const cuantas = Math.max(1, Math.min(POR_REGLA, Math.floor(EN_TOTAL / reglas.length)))
    const montajes = new Map<string, Montaje>()
    const montajeDe = ({ subprueba: cual, caso }: Parada) => {
      const clave = `${cual}/${caso}`
      const montaje = montajes.get(clave) ?? montar(cual, caso)!
      montajes.set(clave, montaje)
      return montaje
    }
    return reglas
      .flatMap((regla) => repartir(paradasDe(regla), cuantas))
      .slice(0, EN_TOTAL)
      .map((parada): Tramo => {
        const montaje = montajeDe(parada)
        const todas = montaje.pasos[parada.paso]!.decisiones
        return { montaje, paso: parada.paso, decisiones: parada.decisiones.map((i) => todas[i]!) }
      })
  })
  return (
    <Guia
      tramos={tramos}
      conPersona
      alContestar={contestar}
      alTerminar={() => guardar(() => ({ terminado: true }))}
      final={
        <Balance reglas={intento.reglas}>
          <Link className="boton boton-principal" to="/practicar">
            Volver a Practicar
          </Link>
        </Balance>
      }
    />
  )
}

/** `/practicar/repaso?regla=…`: solo los momentos en que aparece lo que falló. */
export function Repaso() {
  const [parametros] = useSearchParams()
  const regla = parametros.get('regla')
  const estado = useEstudio()
  if (!estado.cargado) return <p role="status">Cargando…</p>
  return <RepasoElegido key={regla} regla={regla} />
}

function NadaPorRepetir() {
  return (
    <Pagina titulo="Nada por repetir" antetitulo={<Link to="/practicar">Practicar</Link>}>
      <p>No hay fallos pendientes. Lo que falles al practicar aparecerá aquí.</p>
      <p className="botones enlaces">
        <Link className="boton" to="/practicar">
          Volver a Practicar
        </Link>
      </p>
    </Pagina>
  )
}

function RepasoElegido({ regla }: { regla: string | null }) {
  const estado = useEstudio()
  // Se fija al entrar: al acertar, la regla sale de la lista y no debe desaparecer de aquí.
  const [reglas] = useState(() =>
    (regla ? [regla as IdRegla] : porRepetir(estado).map((una) => una.regla)).filter(
      (una) => Object.hasOwn(REGLAS, una) && paradasDe(una).length > 0,
    ),
  )
  const [primera] = reglas
  if (!primera) return regla ? <NoEncontrada /> : <NadaPorRepetir />
  return (
    <Pagina
      titulo={reglas.length === 1 ? REGLAS[primera].nombre : 'Lo que falló'}
      antetitulo={
        <>
          <Link to="/practicar">Practicar</Link> · Repaso
        </>
      }
      acciones={
        <p className="menor persona-ficticia">
          <span className="etiqueta">Ejemplos simulados</span> Momentos sueltos de los tres casos.
        </p>
      }
      ancho="hoja"
      compacta
    >
      <AvisoDeEstudio />
      <RepasoDeReglas reglas={reglas} />
    </Pagina>
  )
}
