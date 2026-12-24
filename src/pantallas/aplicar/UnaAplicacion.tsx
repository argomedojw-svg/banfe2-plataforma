import { useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { useEvaluacion, type Edicion } from '../../almacen/usar'
import { empezar, estaAbierta, minutosDe } from '../../aplicar/aplicacion'
import { Carga } from '../../ui/Carga'
import { Cierre } from '../../ui/Cierre'
import { Ficha } from '../../ui/Ficha'
import { Guardado } from '../../ui/Guardado'
import { Marca } from '../../ui/Marca'
import { Pagina } from '../../ui/Pagina'
import { AvisoDePractica } from '../../ui/Practica'
import { contar, escribirMomento } from '../../ui/textos'
import { Hueco } from '../estudio/Citas'
import { variablesDe } from '../registro/repartir'
import { avanceDe } from './avance'
import { BotonDePausa, EnPausa } from './Sesion'

/** Cuándo empezó y cuánto va, sin contar las pausas. */
function Duracion({ aplicacion }: Pick<Edicion['evaluacion'], 'aplicacion'>) {
  const [primera] = aplicacion.sesiones
  if (!primera) return null
  const minutos = Math.round(minutosDe(aplicacion, Date.now()))
  return (
    <p className="nota">
      Empezó el {escribirMomento(primera.desde)}.{' '}
      {contar(minutos, 'minuto', 'minutos')} de aplicación en{' '}
      {contar(aplicacion.sesiones.length, 'sesión', 'sesiones')}, sin contar las pausas.
    </p>
  )
}

function Hoja(edicion: Edicion) {
  const { evaluacion, cambiar } = edicion
  const { id, persona, aplicacion, naturales, cierre } = evaluacion
  const { resultado, subpruebas, hechas, siguiente, situacion } = useMemo(
    () => avanceDe(evaluacion),
    [evaluacion],
  )

  /** Entrar en la subprueba que sigue abre la sesión, si no lo estaba. */
  const alAplicar = () => {
    if (!estaAbierta(aplicacion)) cambiar({ aplicacion: empezar(aplicacion, Date.now()) })
  }

  return (
    <Pagina
      titulo={persona}
      antetitulo={<Link to="/aplicar">Aplicar</Link>}
      acciones={
        <>
          <BotonDePausa {...edicion} />
          <Link className="boton" to={`/evaluaciones/${id}`}>
            Registro completo
          </Link>
          <Link className="boton" to={`/resultados/${id}`}>
            Resultados
          </Link>
        </>
      }
    >
      <AvisoDePractica id={id} />
      <Ficha evaluacion={evaluacion} resultado={resultado} />
      <Guardado {...edicion} />
      {siguiente && !cierre && <EnPausa edicion={edicion} />}
      {resultado.tipo !== 'con-baremo' && (
        <div className="aviso aviso-fuerte sin-baremo">
          <p>
            <strong>Sin baremo.</strong> {resultado.motivo}. Puedes aplicar y registrar, pero no se
            normaliza.
          </p>
        </div>
      )}
      {cierre && <Cierre edicion={edicion} resultado={resultado} />}
      {!cierre && !siguiente && (
        <div className="aviso aviso-fuerte" role="status">
          <p>
            <strong>Aplicación terminada.</strong> {situacion}. Los códigos y las decisiones
            pendientes están en Resultados.
          </p>
          <div className="botones">
            <Link className="boton boton-principal" to={`/resultados/${id}`}>
              Ver los resultados
            </Link>
          </div>
        </div>
      )}

      <section className="seccion" aria-labelledby="titulo-orden">
        <h2 id="titulo-orden">
          {hechas} de {contar(subpruebas.length, 'subprueba terminada', 'subpruebas terminadas')}
        </h2>
        <ol className="tramos">
          {subpruebas.map((subprueba) => {
            const { id: cual, numero, nombre } = subprueba
            const suyas = variablesDe(subprueba)
            const registradas = suyas.filter((variable) => variable in naturales).length
            const terminada = aplicacion.terminadas.includes(cual)
            const esLaQueSigue = subprueba === siguiente && !cierre
            const nota = [
              terminada ? 'Terminada' : null,
              registradas < suyas.length && (terminada || registradas > 0)
                ? `faltan ${suyas.length - registradas} de ${suyas.length} puntuaciones`
                : null,
              aplicacion.observaciones[cual] ? 'con observaciones' : null,
            ].filter((parte) => parte !== null)
            return (
              <li key={cual} aria-current={esLaQueSigue ? 'step' : undefined}>
                <span className="numero">
                  <Marca signos={terminada ? ['diagonal'] : esLaQueSigue ? ['circulo'] : []}>
                    {numero}
                  </Marca>
                </span>
                <span>
                  {nombre} <span className="nota">{nota.join(', ')}</span>
                </span>
                <Link
                  className={`boton ${esLaQueSigue ? 'boton-principal' : 'boton-chico'}`}
                  to={cual}
                  onClick={esLaQueSigue ? alAplicar : undefined}
                >
                  {esLaQueSigue ? 'Aplicar' : 'Abrir'}
                  <span className="solo-lector"> {nombre}</span>
                </Link>
              </li>
            )
          })}
          <li className="espacio-reservado">
            <span className="numero">–</span>
            <span>
              Cuestionario de daño frontal (MP100-3){' '}
              <span className="nota">No está incluido: su espacio queda reservado</span>
            </span>
          </li>
        </ol>
        <Duracion aplicacion={aplicacion} />
      </section>

      <section className="seccion" aria-labelledby="titulo-incidencias">
        <h2 id="titulo-incidencias">Incidencias</h2>
        <div className="campo">
          <label htmlFor="incidencias">Lo que afectó a toda la aplicación</label>
          <textarea
            id="incidencias"
            className="entrada area"
            rows={4}
            aria-describedby="ayuda-incidencias"
            value={aplicacion.incidencias}
            readOnly={cierre !== null}
            onChange={({ target }) =>
              cambiar({ aplicacion: { ...aplicacion, incidencias: target.value } })
            }
          />
          <p className="nota" id="ayuda-incidencias">
            Ruido, interrupciones, sueño, lentes que faltaban. Pasa al informe, en la validez de la
            aplicación. Sin nombres ni datos que identifiquen a nadie.
          </p>
        </div>
      </section>

      <section className="seccion">
        <Hueco silencio="general.sesiones" />
      </section>
    </Pagina>
  )
}

/** `/aplicar/:id` */
export function UnaAplicacion() {
  const { id = '' } = useParams()
  const edicion = useEvaluacion(id)
  if (typeof edicion === 'string' || 'fallo' in edicion) return <Carga carga={edicion} />
  return <Hoja key={id} {...edicion} />
}
