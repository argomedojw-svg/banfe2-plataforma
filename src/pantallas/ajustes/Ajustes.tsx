import { useState } from 'react'
import { useTienda } from '../../almacen/usar'
import { ENTORNO, NOMBRE_ENTORNO } from '../../entorno'
import { FalloDeCarga } from '../../ui/Carga'
import { Pagina } from '../../ui/Pagina'
import { guardarTema, leerTema, type Tema } from '../../ui/tema'
import { HacerCopia, RestaurarCopia } from './Copia'
import './ajustes.css'

const TEMAS: readonly { tema: Tema; rotulo: string }[] = [
  { tema: 'sistema', rotulo: 'Como el equipo' },
  { tema: 'claro', rotulo: 'Claro' },
  { tema: 'oscuro', rotulo: 'Oscuro' },
]

function Apariencia() {
  const [elegido, setElegido] = useState(leerTema)
  return (
    <fieldset className="alternativas">
      <legend className="solo-lector">Apariencia</legend>
      {TEMAS.map(({ tema, rotulo }) => (
        <label key={tema}>
          <input
            type="radio"
            name="tema"
            checked={elegido === tema}
            onChange={() => {
              guardarTema(tema)
              setElegido(tema)
            }}
          />
          {rotulo}
        </label>
      ))}
    </fieldset>
  )
}

const DONDE: Record<typeof ENTORNO, string> = {
  produccion: 'Esta es la dirección donde van las evaluaciones reales.',
  'vista-previa': 'Esta es la vista previa: usa solo datos inventados.',
  local: 'Esta es la copia local: guarda en su propio almacén, aparte del sitio publicado.',
}

export function Ajustes() {
  const { carga } = useTienda()
  return (
    <Pagina titulo="Ajustes">
      <section aria-labelledby="titulo-copia">
        <h2 id="titulo-copia">Copia de seguridad</h2>
        {typeof carga === 'object' ? (
          <FalloDeCarga fallo={carga.fallo} />
        ) : (
          <div className="copias">
            <HacerCopia />
            <RestaurarCopia />
          </div>
        )}
      </section>
      <section className="seccion" aria-labelledby="titulo-apariencia">
        <h2 id="titulo-apariencia">Apariencia</h2>
        <Apariencia />
      </section>
      <section className="seccion" aria-labelledby="titulo-donde">
        <h2 id="titulo-donde">Dónde están tus datos</h2>
        <div className="parrafos">
          <p>
            Las evaluaciones se guardan solo en este navegador. El sitio entrega la aplicación, pero
            nunca recibe datos de nadie: no hay base de datos ni analítica.
          </p>
          <p>
            No se sincronizan entre equipos, entre navegadores ni entre direcciones web distintas. La
            copia de seguridad es la única forma de llevarlas de un sitio a otro.
          </p>
          <p>
            Tu progreso en Aprender y Practicar también se queda en este navegador, en otro almacén.
            No entra en la copia de seguridad.
          </p>
          <p>{DONDE[ENTORNO]}</p>
          <p className="nota">
            {NOMBRE_ENTORNO[ENTORNO]} · versión {__VERSION_COMPILADA__}
          </p>
        </div>
      </section>
    </Pagina>
  )
}
