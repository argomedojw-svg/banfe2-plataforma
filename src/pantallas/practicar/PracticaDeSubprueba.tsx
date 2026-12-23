import { Link, useParams } from 'react-router'
import { esSubprueba, FICHAS, subpruebaDe } from '../../contenido/fichas'
import { subpruebaDeRegla } from '../../contenido/reglas'
import { useEstudio } from '../../estudio'
import {
  NOMBRE_DE_NIVEL,
  nivelesHechos,
  pendienteDe,
  porRepetir,
  ultimoReto,
} from '../../estudio/progreso'
import { NIVELES, type Nivel } from '../../practica/tipos'
import { Marca } from '../../ui/Marca'
import { Pagina } from '../../ui/Pagina'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { NoEncontrada } from '../Fallo'
import { casosDe } from '../subpruebas'
import { PorRepetir } from './PorRepetir'
import './practicar.css'

const EN_QUE_CONSISTE: Record<Nivel, string> = {
  demostracion: 'Miras una aplicación completa, paso a paso y con el porqué.',
  guiada: 'Decides tú: qué decir, qué anotar, cuándo intervenir. Corrección en el acto.',
  reto: 'Aplicas de principio a fin, sin ayudas. Al final se compara error por error.',
}

export function PracticaDeSubprueba() {
  const { subprueba } = useParams()
  const estado = useEstudio()
  if (!esSubprueba(subprueba)) return <NoEncontrada />
  const { nombre } = subpruebaDe(subprueba)
  const pendientes = porRepetir(estado).filter(({ regla }) => subpruebaDeRegla(regla) === subprueba)
  const mesaLista = estado.intentos.some(
    (intento) => intento.nivel === 'mesa' && intento.subprueba === subprueba,
  )

  return (
    <Pagina
      titulo={nombre}
      antetitulo={<Link to="/practicar">Practicar</Link>}
      acciones={
        <Link className="boton" to={`/aprender/${subprueba}/${FICHAS[subprueba].pantallas[0]!.id}`}>
          Abrir la ficha
        </Link>
      }
    >
      <AvisoDeEstudio />
      <section className="mesa-primero" aria-labelledby="titulo-mesa">
        <div>
          <h2 id="titulo-mesa">
            <Marca signos={mesaLista ? ['diagonal'] : []}>Preparar la mesa</Marca>
          </h2>
          <p>Qué material se coloca y dónde, según lo que dice el manual.</p>
        </div>
        <Link className="boton" to={`/practicar/${subprueba}/mesa`}>
          Prepararla
        </Link>
      </section>
      <section className="seccion" aria-labelledby="titulo-ejemplos">
        <h2 id="titulo-ejemplos">Tres ejemplos, tres niveles</h2>
        <dl className="que-es-cada-nivel">
          {NIVELES.map((nivel) => (
            <div key={nivel}>
              <dt>{NOMBRE_DE_NIVEL[nivel]}</dt>
              <dd className="menor">{EN_QUE_CONSISTE[nivel]}</dd>
            </div>
          ))}
        </dl>
        <ul className="ejemplos">
          {casosDe(subprueba).map(({ id, dificultad, persona, situaciones }) => {
            const hechos = nivelesHechos(estado, subprueba, id)
            const aMedias = pendienteDe(estado, subprueba, id) !== null
            const reto = ultimoReto(estado, subprueba, id)
            return (
              <li key={id}>
                <div>
                  <h3>
                    {persona.nombre}, {persona.edad} años
                  </h3>
                  <p className="menor secundario">{dificultad}</p>
                </div>
                <ul className="situaciones menor">
                  {situaciones.map((situacion) => (
                    <li key={situacion}>{situacion}</li>
                  ))}
                </ul>
                <ul className="niveles-del-ejemplo">
                  {NIVELES.map((nivel) => {
                    const hecho = hechos.includes(nivel)
                    return (
                      <li key={nivel}>
                        <Link
                          className="boton boton-chico"
                          to={`/practicar/${subprueba}/${id}/${nivel}`}
                        >
                          <Marca signos={hecho ? ['diagonal'] : []}>{NOMBRE_DE_NIVEL[nivel]}</Marca>
                          <span className="solo-lector">
                            {' '}
                            con {persona.nombre}
                            {hecho && ', hecha'}
                          </span>
                        </Link>
                        {nivel === 'guiada' && aMedias && <p className="nota">Sin terminar</p>}
                        {nivel === 'reto' && reto && (
                          <p className="nota">
                            <Link to={`/practicar/${subprueba}/${id}/reto?intento=${reto.id}`}>
                              Ver el último
                            </Link>
                          </p>
                        )}
                      </li>
                    )
                  })}
                </ul>
              </li>
            )
          })}
        </ul>
        <p className="nota">
          Son ejemplos simulados: ni las personas ni sus respuestas existen.
        </p>
      </section>
      {pendientes.length > 0 && (
        <section className="seccion" aria-labelledby="titulo-repetir">
          <h2 id="titulo-repetir">Para repetir</h2>
          <PorRepetir pendientes={pendientes} />
        </section>
      )}
    </Pagina>
  )
}
