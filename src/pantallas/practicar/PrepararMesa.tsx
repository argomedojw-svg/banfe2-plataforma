import { useState } from 'react'
import { Link, useParams } from 'react-router'
import { esSubprueba, subpruebaDe } from '../../contenido/fichas'
import { REGLAS } from '../../contenido/reglas'
import type { IdSubprueba } from '../../contenido/tipos'
import { estudio } from '../../estudio'
import { PRACTICAS } from '../../practica'
import { Marca } from '../../ui/Marca'
import { Pagina } from '../../ui/Pagina'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { CitaPlegada, Hueco } from '../estudio/Citas'
import { NoEncontrada } from '../Fallo'
import './practicar.css'

/** Qué se coloca y dónde, hasta donde lo dice el manual. */
function Ejercicio({ subprueba }: { subprueba: IdSubprueba }) {
  const { objetos, lugar, regla, silencio } = PRACTICAS[subprueba].mesa
  const [puestos, setPuestos] = useState<readonly string[]>([])
  const [donde, setDonde] = useState<string | null>(null)
  const [corregido, setCorregido] = useState(false)

  const bienPuesto = ({ nombre, va }: (typeof objetos)[number]) => puestos.includes(nombre) === va
  const elegido = lugar.opciones.find(({ texto }) => texto === donde)
  const fallos = objetos.filter((objeto) => !bienPuesto(objeto)).length + (elegido?.correcta ? 0 : 1)

  function comprobar() {
    setCorregido(true)
    estudio.anotar({
      id: crypto.randomUUID(),
      subprueba,
      caso: null,
      nivel: 'mesa',
      fecha: new Date().toISOString(),
      terminado: true,
      reglas: { [regla]: { bien: fallos === 0 ? 1 : 0, mal: fallos === 0 ? 0 : 1 } },
    })
  }

  return (
    <form
      className="preparar-mesa"
      onSubmit={(evento) => {
        evento.preventDefault()
        if (corregido) {
          setPuestos([])
          setDonde(null)
          setCorregido(false)
        } else comprobar()
      }}
    >
      <fieldset>
        <legend>1. Elige lo que va a la mesa</legend>
        <ul>
          {objetos.map((objeto) => {
            const { nombre, va, porque } = objeto
            const bien = bienPuesto(objeto)
            return (
              <li key={nombre}>
                <label className="casilla-de-verificar">
                  {/* El signo va sobre la casilla: encima del texto no dejaría leerlo. */}
                  <Marca signos={corregido ? [bien ? 'diagonal' : 'equis'] : []}>
                    <input
                      type="checkbox"
                      checked={puestos.includes(nombre)}
                      disabled={corregido}
                      onChange={(evento) =>
                        setPuestos(
                          evento.target.checked
                            ? [...puestos, nombre]
                            : puestos.filter((uno) => uno !== nombre),
                        )
                      }
                    />
                  </Marca>
                  {nombre}
                </label>
                {corregido && (
                  <p className="menor">
                    <strong className={bien ? undefined : 'rotulo-errata'}>
                      {va ? 'Sí va.' : 'No va.'}
                    </strong>{' '}
                    {porque}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      </fieldset>
      <fieldset>
        <legend>2. {lugar.pregunta}</legend>
        <ul>
          {lugar.opciones.map(({ texto, correcta, porque }) => (
            <li key={texto}>
              <label className="casilla-de-verificar">
                <Marca
                  signos={
                    corregido && (correcta || donde === texto)
                      ? [correcta ? 'diagonal' : 'equis']
                      : []
                  }
                >
                  <input
                    type="radio"
                    name="lugar"
                    checked={donde === texto}
                    disabled={corregido}
                    onChange={() => setDonde(texto)}
                  />
                </Marca>
                {texto}
              </label>
              {corregido && (correcta || donde === texto) && <p className="menor">{porque}</p>}
            </li>
          ))}
        </ul>
      </fieldset>
      <div role="status">
        {corregido && (
          <>
            <p>
              <strong>
                {fallos === 0 ? 'La mesa está lista.' : 'Revisa lo marcado con una X.'}
              </strong>
            </p>
            <CitaPlegada cita={REGLAS[regla].cita} />
          </>
        )}
      </div>
      <div className="botones">
        <button
          type="submit"
          className={`boton ${corregido ? '' : 'boton-principal'}`}
          disabled={!corregido && (puestos.length === 0 || donde === null)}
        >
          {corregido ? 'Hacerlo otra vez' : 'Comprobar'}
        </button>
        {corregido && (
          <Link className="boton boton-principal" to={`/practicar/${subprueba}`}>
            Elegir un ejemplo
          </Link>
        )}
      </div>
      {corregido && <Hueco silencio={silencio} />}
    </form>
  )
}

export function PrepararMesa() {
  const { subprueba } = useParams()
  if (!esSubprueba(subprueba)) return <NoEncontrada />
  return (
    <Pagina
      titulo="Preparar la mesa"
      antetitulo={
        <Link to={`/practicar/${subprueba}`}>{subpruebaDe(subprueba).nombre}</Link>
      }
    >
      <AvisoDeEstudio />
      <Ejercicio key={subprueba} subprueba={subprueba} />
    </Pagina>
  )
}
