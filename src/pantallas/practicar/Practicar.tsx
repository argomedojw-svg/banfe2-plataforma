import { useState } from 'react'
import { Link } from 'react-router'
import { CON_FICHA, NUMERO_DE, subpruebaDe } from '../../contenido/fichas'
import { SUBPRUEBAS } from '../../contenido/subpruebas'
import { estudio, useEstudio } from '../../estudio'
import { NOMBRE_DE_NIVEL, nivelesHechos, porRepetir } from '../../estudio/progreso'
import { NIVELES } from '../../practica/tipos'
import { Confirmacion } from '../../ui/Confirmacion'
import { Marca } from '../../ui/Marca'
import { Pagina } from '../../ui/Pagina'
import { enumerar } from '../../ui/textos'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { casosDe } from '../estudio/montaje'
import { PorRepetir } from './PorRepetir'
import './practicar.css'

export function Practicar() {
  const estado = useEstudio()
  const [borrando, setBorrando] = useState(false)
  const pendientes = porRepetir(estado)
  const listas = new Set<number>(Object.values(NUMERO_DE))
  const porLlegar = SUBPRUEBAS.filter(({ numero }) => !listas.has(numero))
  const hayAlgo = estado.intentos.length > 0 || Object.keys(estado.vistas).length > 0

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
        <p className="menor secundario">
          En la fase 5, las otras {porLlegar.length}: {porLlegar.map(({ nombre }) => nombre).join(' · ')}.
        </p>
      </section>
      {hayAlgo && (
        <section className="seccion" aria-labelledby="titulo-borrar">
          <h2 id="titulo-borrar">Empezar de cero</h2>
          <p>Borra lo leído, lo practicado y las notas pedidas. No toca las evaluaciones.</p>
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
              Se borran las pantallas leídas, los intentos, los errores por repetir y las notas
              pedidas. No se puede deshacer.
            </p>
          </Confirmacion>
        </section>
      )}
    </Pagina>
  )
}
