import { useState } from 'react'
import { Link } from 'react-router'
import { CON_FICHA, subpruebaDe } from '../../contenido/fichas'
import { estudio, useEstudio } from '../../estudio'
import { NOMBRE_DE_NIVEL, nivelesHechos, porRepetir } from '../../estudio/progreso'
import { NIVELES } from '../../practica/tipos'
import { Confirmacion } from '../../ui/Confirmacion'
import { Marca } from '../../ui/Marca'
import { Pagina } from '../../ui/Pagina'
import { enumerar } from '../../ui/textos'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { casosDe } from '../subpruebas'
import { PorRepetir } from './PorRepetir'
import './practicar.css'

export function Practicar() {
  const estado = useEstudio()
  const [borrando, setBorrando] = useState(false)
  const pendientes = porRepetir(estado)
  const hayAlgo = [estado.intentos, Object.keys(estado.vistas), Object.keys(estado.tarjetas)].some(
    ({ length }) => length > 0,
  )

  return (
    <Pagina titulo="Practicar">
      <AvisoDeEstudio />
      <p>
        Personas inventadas, consigna literal y respuestas calculadas con las reglas del manual. Se
        guarda aparte de las evaluaciones.
      </p>
      {pendientes.length > 0 && (
        <section className="seccion" aria-labelledby="titulo-repetir">
          <h2 id="titulo-repetir">Para repetir</h2>
          <PorRepetir pendientes={pendientes} />
          {pendientes.length > 1 && (
            <p className="botones enlaces">
              <Link className="boton" to="/practicar/repaso">
                Repasar todo junto
              </Link>
            </p>
          )}
        </section>
      )}
      <section className="seccion" aria-labelledby="titulo-bateria">
        <h2 id="titulo-bateria">Con todo el protocolo</h2>
        <ul className="formas-de-practicar">
          <li>
            <h3>
              <Link to="/practicar/laboratorio">Laboratorio de calificación</Link>
            </h3>
            <p className="menor">
              Hojas ya respondidas para que las califiques. Te dice en qué paso te equivocaste.
            </p>
          </li>
          <li>
            <h3>
              <Link to="/practicar/simulacro">Simulacro completo</Link>
            </h3>
            <p className="menor">
              Todas las subpruebas de un grupo de edad, en orden, hasta la hoja de resumen.
            </p>
          </li>
        </ul>
      </section>
      <section className="seccion" aria-labelledby="titulo-subpruebas">
        <h2 id="titulo-subpruebas">Subpruebas</h2>
        <ul className="subpruebas-con-practica">
          {CON_FICHA.map((id) => {
            const { numero, nombre } = subpruebaDe(id)
            const hechos = nivelesHechos(estado, id)
            return (
              <li key={id}>
                <h3>
                  <Link to={`/practicar/${id}`}>
                    {numero}. {nombre}
                  </Link>
                </h3>
                <p className="menor secundario">
                  Con {enumerar(casosDe(id).map(({ persona }) => persona.nombre))}
                </p>
                <ol className="niveles">
                  {NIVELES.map((nivel) => (
                    <li key={nivel}>
                      <Marca signos={hechos.includes(nivel) ? ['diagonal'] : []}>
                        {NOMBRE_DE_NIVEL[nivel]}
                      </Marca>
                      {hechos.includes(nivel) && <span className="solo-lector">, hecho</span>}
                    </li>
                  ))}
                </ol>
              </li>
            )
          })}
        </ul>
      </section>
      {hayAlgo && (
        <section className="seccion" aria-labelledby="titulo-borrar">
          <h2 id="titulo-borrar">Empezar de cero</h2>
          <p>Borra lo leído, lo practicado y lo repasado. No toca las evaluaciones.</p>
          <p className="botones enlaces">
            <button
              type="button"
              className="boton boton-peligro"
              onClick={() => setBorrando(true)}
            >
              Borrar mi progreso
            </button>
          </p>
          <Confirmacion
            abierta={borrando}
            titulo="¿Borrar tu progreso?"
            accion="Borrar mi progreso"
            alConfirmar={() => {
              estudio.vaciar()
              setBorrando(false)
            }}
            alCancelar={() => setBorrando(false)}
          >
            <p>
              Se borran las pantallas leídas, los intentos, los errores por repetir y el calendario de
              las tarjetas. No se puede deshacer.
            </p>
          </Confirmacion>
        </section>
      )}
    </Pagina>
  )
}
