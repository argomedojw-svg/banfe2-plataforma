import { useEffect, useMemo, useRef } from 'react'
import { Link, useNavigate } from 'react-router'
import { subpruebaDe } from '../../contenido/fichas'
import { REGLAS, subpruebaDeRegla } from '../../contenido/reglas'
import { estudio } from '../../estudio'
import type { Laboratorio } from '../../estudio/laboratorio'
import { describirGrupo, tablaA, tablaB } from '../../motor'
import type { Protocolo } from '../../practica/laboratorio/clave'
import {
  corregirProtocolo,
  hojasDe,
  NOMBRE_DE_PASO,
  PASOS_DE_CALIFICAR,
  SIN_RESPONDER,
  type Hallazgo,
  type PasoDeCalificar,
} from '../../practica/laboratorio/corregir'
import { Marca } from '../../ui/Marca'
import { contar, enumerar, escribirNumero } from '../../ui/textos'
import { CitaPlegada } from '../estudio/Citas'
import { rutaDeRepaso } from '../estudio/rutas'
import { empezar } from './intento'
import { Llegada } from './Llegada'

/** Qué se hace en cada paso, para situar el error. */
const QUE_ES: Record<PasoDeCalificar, string> = {
  conteo: 'De la hoja de registro a la puntuación natural.',
  codigo: 'De la natural a su código, en la tabla A.',
  suma: 'Los códigos de un área y sus naturales directas.',
  tabla: 'El grupo normativo, y de la suma a la normalizada en la tabla B.',
  clasificacion: 'De la normalizada a su nivel.',
}

function UnHallazgo({ hallazgo }: { hallazgo: Hallazgo }) {
  const { donde, tuyo, correcto, porque, arrastra, regla } = hallazgo
  return (
    <li>
      <p className="menor secundario">{donde}</p>
      <dl>
        <div>
          <dt>
            <Marca signos={['equis']}>
              <span className="hueco-de-signo" />
            </Marca>
            Anotaste
          </dt>
          <dd className="anotado">{tuyo}</dd>
        </div>
        <div>
          <dt>Correcto</dt>
          <dd>
            <strong>{correcto}</strong>
          </dd>
        </div>
      </dl>
      <div className="menor">
        <p>{porque}</p>
        {arrastra && <p className="secundario">{arrastra}</p>}
        {regla && (
          <>
            <CitaPlegada cita={REGLAS[regla].cita} />
            <p>
              <Link to={`/aprender/${subpruebaDeRegla(regla)}/${REGLAS[regla].pantalla}`}>
                Ver en la ficha
              </Link>{' '}
              · <Link to={rutaDeRepaso(regla)}>Repasar esta regla</Link>
            </p>
          </>
        )}
      </div>
    </li>
  )
}

/** Dónde está el primer error y a dónde llevó. */
export function CorreccionDeProtocolo({
  protocolo,
  laboratorio,
}: {
  protocolo: Protocolo
  laboratorio: Laboratorio
}) {
  const { alcance, respuestas } = laboratorio
  const { grupo, persona } = protocolo
  const navegar = useNavigate()
  const { pasos, columnas } = useMemo(
    () => corregirProtocolo(protocolo, alcance, respuestas),
    [protocolo, alcance, respuestas],
  )
  const titulo = useRef<HTMLHeadingElement>(null)
  useEffect(() => titulo.current?.focus(), [])
  const conErrores = PASOS_DE_CALIFICAR.filter((paso) => pasos[paso].hallazgos.length > 0)
  const [primero] = conErrores

  function repetir() {
    const intento = {
      ...empezar({ subprueba: null, caso: protocolo.id, nivel: 'laboratorio' }),
      laboratorio: { alcance, respuestas: SIN_RESPONDER },
    }
    estudio.anotar(intento)
    navegar(`/practicar/laboratorio/${intento.id}`)
  }

  return (
    <div className="fin-del-reto">
      <h2 ref={titulo} tabIndex={-1}>
        {primero
          ? `Fallaste en ${conErrores.length === 1 ? 'un paso' : `${conErrores.length} de los 5 pasos`}: ${enumerar(conErrores.map((paso) => NOMBRE_DE_PASO[paso].toLowerCase()))}`
          : 'Tu calificación coincide con la clave'}
      </h2>
      <table className="tabla-progreso">
        <thead>
          <tr>
            <th scope="col">Paso</th>
            <th scope="col">Bien</th>
            <th scope="col">Errores</th>
          </tr>
        </thead>
        <tbody>
          {PASOS_DE_CALIFICAR.map((paso) => {
            const { bien, hallazgos } = pasos[paso]
            return (
              <tr key={paso}>
                <th scope="row">
                  {NOMBRE_DE_PASO[paso]} <span className="nota">{QUE_ES[paso]}</span>
                </th>
                <td data-columna="Bien">
                  {bien} de {bien + hallazgos.length}
                </td>
                <td data-columna="Errores">{hallazgos.length || '–'}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {primero && (
        <p>
          Cada paso se corrige con los números que tú llevabas: un error de conteo no se cobra otra
          vez en el código ni en la suma.
        </p>
      )}
      <section aria-labelledby="titulo-llegada">
        <h2 id="titulo-llegada">A dónde llegaste</h2>
        <Llegada columnas={columnas} />
        <p className="nota">
          {describirGrupo(grupo)}. Tablas {tablaA(grupo.id)} y {tablaB(grupo.id, 'OM')}.
        </p>
      </section>
      {conErrores.length > 0 && (
        <ol className="diferencias">
          {conErrores.map((paso) => (
            <li key={paso}>
              <div>
                <h3>{NOMBRE_DE_PASO[paso]}</h3>
                <p className="menor">
                  {contar(pasos[paso].hallazgos.length, 'error', 'errores')}. {QUE_ES[paso]}
                </p>
              </div>
              <div>
                <ul>
                  {pasos[paso].hallazgos.map((hallazgo) => (
                    <UnHallazgo key={hallazgo.donde} hallazgo={hallazgo} />
                  ))}
                </ul>
              </div>
            </li>
          ))}
        </ol>
      )}
      <details className="detalle todas-las-cuentas">
        <summary>Todas las cuentas, hoja por hoja</summary>
        {hojasDe(protocolo, alcance).map(({ subprueba, cuentas }) => (
          <section key={subprueba}>
            <h3>{subpruebaDe(subprueba).nombre}</h3>
            <ul>
              {cuentas.map(({ clave, rotulo, valor, porque }) => (
                <li key={clave}>
                  {rotulo}: <strong>{escribirNumero(valor)}</strong>. {porque}
                </li>
              ))}
            </ul>
            <p className="menor">
              <Link to={`/practicar/${subprueba}/${protocolo.id}/demostracion`}>
                Ver cómo se aplicó y se llenó
              </Link>
            </p>
          </section>
        ))}
      </details>
      <div className="botones">
        <Link className="boton boton-principal" to="/practicar/laboratorio">
          Volver al laboratorio
        </Link>
        <button type="button" className="boton" onClick={repetir}>
          Calificar otra vez a {persona.nombre}
        </button>
      </div>
    </div>
  )
}
