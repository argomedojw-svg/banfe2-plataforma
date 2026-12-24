import { useMemo } from 'react'
import { Link, useNavigate, useParams } from 'react-router'
import { useEvaluacion, type Edicion } from '../../almacen/usar'
import { empezar, marcarTerminada, observar, pausar } from '../../aplicar/aplicacion'
import { cronometrosDe, SIN_LIMITE } from '../../aplicar/cronometros'
import { guionDe } from '../../aplicar/guion'
import { esSubprueba, FICHAS, subpruebaDe } from '../../contenido/fichas'
import { RECORTES } from '../../contenido/teoria/edades'
import type { IdSubprueba } from '../../contenido/tipos'
import type { Variable } from '../../motor'
import { Carga } from '../../ui/Carga'
import { Guardado } from '../../ui/Guardado'
import { Pagina } from '../../ui/Pagina'
import { AvisoDePractica } from '../../ui/Practica'
import { contar } from '../../ui/textos'
import { VistaDeBloque } from '../aprender/Bloques'
import { CitaPlegada, Literal } from '../estudio/Citas'
import { NoEncontrada } from '../Fallo'
import { repartir, variablesDe, type Reparto } from '../registro/repartir'
import { moverseEntreCasillas, SeccionDeRegistro } from '../registro/Seccion'
import { avanceDe } from './avance'
import { Cronometros } from './Cronometros'
import { BotonDePausa, EnPausa } from './Sesion'

function Guion({ id }: { id: IdSubprueba }) {
  const { consignas, durante, dudas } = useMemo(() => guionDe(id), [id])
  return (
    <div className="bloques guion-de-aplicacion">
      {consignas.map((bloque) => (
        <VistaDeBloque key={bloque.cita} bloque={bloque} subprueba={id} />
      ))}
      {durante.length > 0 && (
        <details className="detalle" open>
          <summary>Mientras la aplicas</summary>
          <div className="bloques">
            {durante.map((bloque, i) => (
              <VistaDeBloque key={i} bloque={bloque} subprueba={id} />
            ))}
          </div>
        </details>
      )}
      {dudas.length > 0 && (
        <details className="detalle">
          <summary>
            Lo que el manual no resuelve ({contar(dudas.length, 'situación', 'situaciones')})
          </summary>
          <div className="bloques">
            {dudas.map((bloque, i) => (
              <VistaDeBloque key={i} bloque={bloque} subprueba={id} />
            ))}
          </div>
        </details>
      )}
    </div>
  )
}

function Aplicando({ id, edicion }: { id: IdSubprueba; edicion: Edicion }) {
  const { evaluacion, cambiar } = edicion
  const { aplicacion, persona, cierre } = evaluacion
  const navegar = useNavigate()
  const {
    resultado,
    pedidas,
    subpruebas,
    hechas,
    siguiente: queda,
  } = useMemo(() => avanceDe(evaluacion), [evaluacion])
  const lugar = subpruebas.findIndex((una) => una.id === id)
  const subprueba = subpruebas[lugar]
  const datosDe = useMemo((): Reparto => {
    const suyos = repartir(resultado, subprueba ? variablesDe(subprueba) : [], evaluacion)
    // Con la persona delante se anota y nada más: los códigos y las decisiones van después.
    return (variable, rotulo) => ({ ...suyos(variable, rotulo), sumando: null, decisiones: [] })
  }, [resultado, subprueba, evaluacion])
  const deVuelta = `/aplicar/${evaluacion.id}`

  if (!subprueba) {
    return (
      <Pagina titulo={subpruebaDe(id).nombre} antetitulo={persona}>
        <AvisoDePractica id={evaluacion.id} />
        <p>No se aplica en su grupo normativo: ni se pide ni se suma.</p>
        <p className="botones enlaces">
          <Link className="boton" to={deVuelta}>
            Ver las que sí
          </Link>
        </p>
      </Pagina>
    )
  }

  const { nombre } = subprueba
  const anterior = subpruebas[lugar - 1]
  const siguiente = subpruebas[lugar + 1]
  const terminada = aplicacion.terminadas.includes(id)
  const recorte =
    resultado.tipo === 'con-baremo' ? RECORTES[resultado.grupo.id]?.[id] : undefined
  const seAplica = (variable: Variable) => pedidas.includes(variable)
  const cronometros = cronometrosDe(id, seAplica)
  const sinLimite = SIN_LIMITE[id]
  const { mesa } = guionDe(id)

  function terminar(): void {
    const ahora = Date.now()
    const enCurso = aplicacion.sesiones.length === 0 ? empezar(aplicacion, ahora) : aplicacion
    const terminada = marcarTerminada(enCurso, id, true)
    // Con la última se cierra también la sesión: si no, seguiría sumando minutos.
    const eraLaUltima = hechas === subpruebas.length - 1
    cambiar({ aplicacion: eraLaUltima ? pausar(terminada, ahora) : terminada })
    void navegar(siguiente ? `${deVuelta}/${siguiente.id}` : deVuelta)
  }

  return (
    <Pagina
      titulo={nombre}
      antetitulo={`${persona} · ${lugar + 1} de ${subpruebas.length}`}
      ancho="hoja"
      compacta
      acciones={
        <>
          <BotonDePausa {...edicion} />
          <Link className="boton" to={deVuelta}>
            Todas las subpruebas
          </Link>
        </>
      }
    >
      <AvisoDePractica id={evaluacion.id} />
      <Guardado {...edicion} />
      {queda && !cierre && <EnPausa edicion={edicion} />}
      {recorte && (
        <p className="aviso">
          <strong>En su grupo: {recorte.toLowerCase()}.</strong>
        </p>
      )}
      <div className="aplicando">
        <div>
          <Guion id={id} />
          <div
            className="hoja-de-registro"
            data-con-baremo={false}
            onKeyDown={moverseEntreCasillas}
          >
            <SeccionDeRegistro
              subprueba={subprueba}
              titulo="Registro"
              evaluacion={evaluacion}
              datosDe={datosDe}
              cambiar={cambiar}
              // Cada laberinto lleva su tiempo, y el promedio lo saca la hoja.
              detalladaDeEntrada={id === 'laberintos'}
            />
          </div>
          <section className="seccion" aria-labelledby="titulo-observaciones">
            <h2 id="titulo-observaciones">Observaciones</h2>
            <div className="campo">
              <label htmlFor="observaciones">Qué hizo y cómo, en esta subprueba</label>
              <textarea
                id="observaciones"
                className="entrada area"
                rows={4}
                aria-describedby="ayuda-observaciones"
                value={aplicacion.observaciones[id] ?? ''}
                readOnly={cierre !== null}
                onChange={({ target }) =>
                  cambiar({ aplicacion: observar(aplicacion, id, target.value) })
                }
              />
              <p className="nota" id="ayuda-observaciones">
                Describe, no interpretes: «se detuvo a los dos minutos y pidió repetir la
                instrucción». Sin nombres ni datos que identifiquen a nadie.
              </p>
            </div>
          </section>
        </div>
        <aside className="instrumentos-de-aplicacion" aria-label="Cronómetro y material">
          {cierre ? null : cronometros.length > 0 ? (
            <Cronometros cronometros={cronometros} edicion={edicion} />
          ) : (
            sinLimite && (
              <div className="medidor">
                <p>
                  <strong>Sin cronómetro.</strong> No tiene límite de tiempo.
                </p>
                <CitaPlegada cita={sinLimite} />
              </div>
            )
          )}
          <section aria-labelledby="titulo-material">
            <h2 id="titulo-material">Tu material</h2>
            <ul className="material">
              {mesa.map(({ cita }) => (
                <li key={cita}>
                  <Literal cita={cita} />
                </li>
              ))}
            </ul>
            <p className="menor">
              <Link to={`/aprender/${id}/${FICHAS[id].pantallas[0]!.id}`}>Abrir su ficha</Link>
            </p>
          </section>
        </aside>
      </div>

      <nav className="botones pasar-subprueba" aria-label="Pasar de subprueba">
        {anterior && (
          <Link className="boton" to={`${deVuelta}/${anterior.id}`}>
            Anterior: {anterior.nombre}
          </Link>
        )}
        {terminada && !cierre && (
          <button
            type="button"
            className="boton"
            onClick={() => cambiar({ aplicacion: marcarTerminada(aplicacion, id, false) })}
          >
            No está terminada
          </button>
        )}
        {terminada || cierre ? (
          <Link
            className="boton boton-principal"
            to={siguiente ? `${deVuelta}/${siguiente.id}` : deVuelta}
          >
            {siguiente ? `Siguiente: ${siguiente.nombre}` : 'Todas las subpruebas'}
          </Link>
        ) : (
          <button type="button" className="boton boton-principal" onClick={terminar}>
            {siguiente ? `Terminada. Seguir con ${siguiente.nombre}` : 'Terminada: era la última'}
          </button>
        )}
      </nav>
    </Pagina>
  )
}

export function AplicarSubprueba() {
  const { id = '', subprueba } = useParams()
  const edicion = useEvaluacion(id)
  if (typeof edicion === 'string' || 'fallo' in edicion) return <Carga carga={edicion} />
  if (!esSubprueba(subprueba)) return <NoEncontrada />
  return <Aplicando key={`${id}/${subprueba}`} id={subprueba} edicion={edicion} />
}
