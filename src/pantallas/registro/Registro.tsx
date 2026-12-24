import { useMemo, useRef, useState } from 'react'
import { Link, useParams } from 'react-router'
import { EJEMPLO } from '../../almacen'
import { useEvaluacion, type Edicion } from '../../almacen/usar'
import { SUBPRUEBAS, type Subprueba } from '../../contenido/subpruebas'
import { escribirNaturales, SIN_DETALLE } from '../../detalle/registro'
import { tablaA, type Naturales, type Resultado, type Variable } from '../../motor'
import { Avisos } from '../../ui/Avisos'
import { Carga } from '../../ui/Carga'
import { Cierre } from '../../ui/Cierre'
import { Ficha } from '../../ui/Ficha'
import { Guardado } from '../../ui/Guardado'
import { Marca, type Signo } from '../../ui/Marca'
import { Pagina } from '../../ui/Pagina'
import { AvisoDePractica } from '../../ui/Practica'
import { resumir } from '../../ui/resumen'
import { enumerar } from '../../ui/textos'
import { Panel } from './Panel'
import { filtrar, repartir, variablesDe } from './repartir'
import { moverseEntreCasillas, SeccionDeRegistro } from './Seccion'
import './registro.css'

function nombrarAusentes(visibles: readonly Subprueba[]): string[] {
  return SUBPRUEBAS.flatMap(({ numero, nombre, tareas }) => {
    const visible = visibles.find((candidata) => candidata.numero === numero)
    if (!visible) return [nombre]
    const ausentes = tareas.filter(
      ({ nombre: suyo }) => !visible.tareas.some((tarea) => tarea.nombre === suyo),
    )
    return ausentes.map((tarea) => `${nombre}, ${tarea.nombre}`)
  })
}

function signosDe(
  { subprueba, actual }: { subprueba: Subprueba; actual: boolean },
  resultado: Resultado,
  naturales: Naturales,
): { signos: Signo[]; texto: string } {
  const variables = variablesDe(subprueba)
  const tocan = (puntuaciones: readonly string[]) =>
    variables.some((variable) => puntuaciones.includes(variable))
  const avisos = resultado.avisos.filter(({ puntuaciones }) => tocan(puntuaciones))
  const imposible = avisos.some(({ clase }) => clase === 'imposible')
  const porDecidir =
    resultado.tipo === 'con-baremo' &&
    resultado.pendientes.some(({ puntuaciones }) => tocan(puntuaciones))
  const completa = variables.every((variable) => variable in naturales)
  const signos: Signo[] = [
    ...(actual ? (['circulo'] as const) : []),
    ...(imposible ? (['equis'] as const) : completa ? (['diagonal'] as const) : []),
    ...(porDecidir || (avisos.length > 0 && !imposible) ? (['subrayado'] as const) : []),
  ]
  const texto = imposible
    ? 'hay un valor que no puede ser'
    : [completa ? 'registrada' : 'sin terminar', porDecidir ? 'falta una decisión' : '']
        .filter(Boolean)
        .join(', ')
  return { signos, texto }
}

function Hoja(edicion: Edicion) {
  const { evaluacion, clase, cambiar } = edicion
  const { naturales, cierre } = evaluacion
  const cerrada = cierre !== null
  const { resultado, pedidas, registradas } = useMemo(() => resumir(evaluacion), [evaluacion])
  const [enFoco, setEnFoco] = useState<Variable | null>(null)
  const hoja = useRef<HTMLDivElement>(null)
  /** Cambia al restablecer el caso, para que las hojas empiecen de cero también por dentro. */
  const [vuelta, setVuelta] = useState(0)

  const visibles = useMemo(() => filtrar(new Set(pedidas)), [pedidas])
  const orden = useMemo(() => visibles.flatMap(variablesDe), [visibles])
  const datosDe = useMemo(
    () => repartir(resultado, orden, evaluacion),
    [resultado, orden, evaluacion],
  )
  const ausentes = nombrarAusentes(visibles)
  const sobrantes = resultado.avisos.filter((aviso) => aviso.clase === 'no-corresponde')

  function borrarSobrantes(): void {
    const vacias = sobrantes.flatMap(({ puntuaciones }) => puntuaciones.map((una) => [una, null]))
    cambiar(escribirNaturales(evaluacion, Object.fromEntries(vacias)))
  }

  function restablecer(): void {
    cambiar({ naturales: EJEMPLO.naturales, elecciones: {}, ...SIN_DETALLE })
    setVuelta(vuelta + 1)
  }

  const casillas = () => [
    ...(hoja.current?.querySelectorAll<HTMLInputElement>('input[data-variable]') ?? []),
  ]

  function irA(subprueba: Subprueba): void {
    const [primera] = variablesDe(subprueba)
    const casilla = casillas().find(({ dataset }) => dataset.variable === primera)
    casilla?.focus({ preventScroll: true })
    casilla?.closest('section')?.scrollIntoView({ block: 'start' })
  }

  const actual = enFoco && visibles.find((subprueba) => variablesDe(subprueba).includes(enFoco))
  const conBaremo = resultado.tipo === 'con-baremo'

  return (
    <Pagina
      titulo={evaluacion.persona}
      antetitulo="Registro"
      ancho="hoja"
      acciones={
        <>
          {clase === 'ejemplo' ? (
            <button type="button" className="boton" onClick={restablecer}>
              Restablecer el caso
            </button>
          ) : (
            !cerrada &&
            clase === 'real' && (
              <Link className="boton" to="datos">
                Cambiar datos
              </Link>
            )
          )}
          {clase !== 'ejemplo' && (
            <Link className="boton" to={`/aplicar/${evaluacion.id}`}>
              Aplicar
            </Link>
          )}
          <Link className="boton boton-principal" to={`/resultados/${evaluacion.id}`}>
            Ver resultados
          </Link>
        </>
      }
    >
      <AvisoDePractica id={evaluacion.id} />
      <Ficha evaluacion={evaluacion} resultado={resultado} />
      <Guardado {...edicion} />
      {clase === 'ejemplo' && (
        <p className="menor">
          Es el caso de estudio del capítulo 4. Cambia cualquier puntuación para ver qué mueve; no se
          guarda nada.
        </p>
      )}
      {!conBaremo && (
        <div className="aviso aviso-fuerte sin-baremo">
          <p>
            <strong>Sin baremo.</strong> {resultado.motivo}. Puedes registrar las puntuaciones, pero
            no se codifican ni se normalizan, y no se usa el grupo más cercano.
          </p>
        </div>
      )}
      {sobrantes.length > 0 && (
        <div className="aviso">
          <Avisos avisos={sobrantes} />
          {!cerrada && (
            <div className="botones">
              <button type="button" className="boton boton-chico" onClick={borrarSobrantes}>
                Borrar esas puntuaciones
              </button>
            </div>
          )}
        </div>
      )}
      <Cierre edicion={edicion} resultado={resultado} />

      <div className="registro">
        <nav className="indice" aria-label="Subpruebas">
          <ol>
            {visibles.map((subprueba) => {
              const { signos, texto } = signosDe(
                { subprueba, actual: subprueba === actual },
                resultado,
                naturales,
              )
              return (
                <li key={subprueba.numero}>
                  <button type="button" onClick={() => irA(subprueba)}>
                    <span className="indice-numero">
                      <Marca signos={signos}>{subprueba.numero}</Marca>
                    </span>
                    <span className="indice-nombre">{subprueba.nombre}</span>
                    <span className="solo-lector">: {texto}</span>
                  </button>
                </li>
              )
            })}
          </ol>
        </nav>

        <div
          className="hoja-de-registro"
          ref={hoja}
          data-con-baremo={conBaremo}
          onKeyDown={moverseEntreCasillas}
        >
          <div className="fila encabezados" data-con-baremo={conBaremo} aria-hidden="true">
            <span>Subprueba</span>
            <span>Natural</span>
            {conBaremo && (
              <>
                <span>Código</span>
                <span>Celda de la tabla {tablaA(resultado.grupo.id)}</span>
              </>
            )}
          </div>
          {visibles.map((subprueba) => (
            <SeccionDeRegistro
              key={`${subprueba.numero}-${vuelta}`}
              subprueba={subprueba}
              titulo={
                <>
                  <span className="numero-subprueba">{subprueba.numero}</span> {subprueba.nombre}
                </>
              }
              evaluacion={evaluacion}
              datosDe={datosDe}
              cambiar={cambiar}
              alEnfocar={setEnFoco}
            />
          ))}
          {conBaremo && ausentes.length > 0 && (
            <p className="nota ausentes">
              No se piden en este grupo: {enumerar(ausentes)}. Manda la lista de sumandos de los
              datos.
            </p>
          )}
        </div>

        <Panel
          resultado={resultado}
          variable={enFoco}
          registradas={registradas}
          pedidas={pedidas.length}
        />
      </div>
    </Pagina>
  )
}

export function Registro() {
  const { id = '' } = useParams()
  const edicion = useEvaluacion(id)
  if (typeof edicion === 'string' || 'fallo' in edicion) return <Carga carga={edicion} />
  return <Hoja key={id} {...edicion} />
}

