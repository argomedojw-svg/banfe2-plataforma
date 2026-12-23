import { useState } from 'react'
import { Link } from 'react-router'
import { CON_FICHA, subpruebaDe } from '../../contenido/fichas'
import { SILENCIOS } from '../../contenido/silencios'
import type { IdSilencio } from '../../contenido/tipos'
import { useEstudio } from '../../estudio'
import { Pagina } from '../../ui/Pagina'
import { contar } from '../../ui/textos'
import { AvisoDeEstudio } from '../estudio/AvisoDeEstudio'
import { Hueco } from '../estudio/Citas'
import './aprender.css'

const TODOS = Object.keys(SILENCIOS) as IdSilencio[]

/** La lista como texto, para pegarla en una conversación. */
function escribirPedido(pedidas: readonly IdSilencio[]): string {
  return [
    'Quiero una nota didáctica para estos huecos del manual:',
    ...TODOS.filter((id) => pedidas.includes(id)).map((id) => `- [${id}] ${SILENCIOS[id].situacion}`),
  ].join('\n')
}

export function Huecos() {
  const { pedidas } = useEstudio()
  const [copiado, setCopiado] = useState<'si' | 'no' | null>(null)

  async function copiar() {
    try {
      await navigator.clipboard.writeText(escribirPedido(pedidas))
      setCopiado('si')
    } catch {
      setCopiado('no')
    }
  }

  return (
    <Pagina
      titulo="Lo que el manual no indica"
      antetitulo={<Link to="/aprender">Aprender</Link>}
    >
      <AvisoDeEstudio />
      <p>
        En estas situaciones la respuesta correcta es «el manual no lo indica». Marca las que
        quieras resolver con una nota didáctica y copia la lista para pedirla.
      </p>
      <div className="pedido">
        <button
          type="button"
          className="boton boton-principal"
          disabled={pedidas.length === 0}
          onClick={() => void copiar()}
        >
          Copiar la lista
        </button>
        <p role="status">
          {copiado === 'si'
            ? 'Lista copiada.'
            : copiado === 'no'
              ? 'El navegador no deja copiar. Selecciona el texto de abajo.'
              : `${contar(pedidas.length, 'nota pedida', 'notas pedidas')}.`}
        </p>
        {copiado === 'no' && <pre className="pedido-texto">{escribirPedido(pedidas)}</pre>}
      </div>
      {CON_FICHA.map((id) => (
        <section key={id} className="seccion" aria-labelledby={`huecos-${id}`}>
          <h2 id={`huecos-${id}`}>{subpruebaDe(id).nombre}</h2>
          <div className="huecos">
            {TODOS.filter((silencio) => silencio.startsWith(`${id}.`)).map((silencio) => (
              <Hueco key={silencio} silencio={silencio} sinRotulo />
            ))}
          </div>
        </section>
      ))}
    </Pagina>
  )
}
