import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router'
import { useEvaluacion, type Edicion } from '../../almacen/usar'
import { escribirFuente } from '../../contenido/tipos'
import { leerBloques } from '../../informe/bloques'
import {
  conservar,
  INTERPRETACION,
  MARCA_DE_BORRADOR,
  reescribir,
  siEstaVacio,
  TITULOS,
  volverALaPropuesta,
  type Borrador,
  type IdDeApartado,
} from '../../informe/borrador'
import { componerInforme, escribirInforme, type Informe as Compuesto } from '../../informe/informe'
import { Carga } from '../../ui/Carga'
import { Confirmacion } from '../../ui/Confirmacion'
import { Guardado } from '../../ui/Guardado'
import { Pagina } from '../../ui/Pagina'
import { AvisoDePractica } from '../../ui/Practica'
import { SinPartir } from '../../ui/SinPartir'

/** Los párrafos, las listas y la fuente de cada uno. */
function Texto({ texto }: { texto: string }) {
  return (
    <div className="texto-de-informe">
      {leerBloques(texto).map(({ partes, fuente }, i) => (
        <div key={i}>
          {partes.map((parte, j) =>
            'puntos' in parte ? (
              <ul key={j}>
                {parte.puntos.map((punto, k) => (
                  <li key={k}>{punto}</li>
                ))}
              </ul>
            ) : (
              <p key={j}>{parte.texto}</p>
            ),
          )}
          {fuente && (
            <p className="nota">
              <SinPartir>{fuente}</SinPartir>
            </p>
          )}
        </div>
      ))}
    </div>
  )
}

interface PropsDeApartado {
  id: IdDeApartado
  /** En la interpretación, su lugar de lo general a lo particular. */
  numero?: number
  propuesta: string
  borrador: Borrador
  alCambiar: (borrador: Borrador) => void
  /** Pide permiso antes de borrar lo escrito. */
  alDescartar: (id: IdDeApartado) => void
}

/** Una parte que se puede reescribir. En papel sale siempre el texto, aunque se esté editando. */
function Apartado({ id, numero, propuesta, borrador, alCambiar, alDescartar }: PropsDeApartado) {
  const [editando, setEditando] = useState(false)
  const escrito = borrador[id]
  const texto = escrito?.texto ?? propuesta
  const titulo = TITULOS[id]
  const Titulo = numero ? 'h3' : 'h2'
  return (
    <section className={numero ? 'apartado' : 'seccion apartado'} aria-labelledby={`titulo-${id}`}>
      <div className="apartado-cabeza">
        <Titulo id={`titulo-${id}`}>
          {numero && `${numero}. `}
          {titulo}
        </Titulo>
        <span className="botones no-imprimir">
          {escrito && propuesta && (
            <button type="button" className="boton boton-discreto" onClick={() => alDescartar(id)}>
              Volver a la propuesta<span className="solo-lector"> de {titulo}</span>
            </button>
          )}
          <button
            type="button"
            className="boton boton-chico"
            onClick={() => setEditando(!editando)}
          >
            {editando ? 'Listo' : 'Editar'}
            <span className="solo-lector">: {titulo}</span>
          </button>
        </span>
      </div>
      {escrito && escrito.propuesta !== propuesta && (
        <div className="aviso no-imprimir">
          <p>
            <strong>La propuesta cambió</strong> después de que reescribieras este apartado, porque
            cambió algún dato. Lo tuyo sigue como lo dejaste.
          </p>
          <details className="detalle">
            <summary>Ver la propuesta de hoy</summary>
            <Texto texto={propuesta || siEstaVacio(id)} />
          </details>
          <div className="botones">
            <button
              type="button"
              className="boton boton-chico"
              onClick={() => alCambiar(conservar(borrador, id, propuesta))}
            >
              Seguir con lo mío
            </button>
          </div>
        </div>
      )}
      {editando && (
        <div className="campo no-imprimir">
          <label className="solo-lector" htmlFor={`texto-${id}`}>
            Texto de «{titulo}»
          </label>
          <textarea
            id={`texto-${id}`}
            className="entrada area"
            autoFocus
            value={texto}
            aria-describedby={`ayuda-${id}`}
            onChange={({ target }) =>
              alCambiar(reescribir(borrador, id, target.value, propuesta))
            }
          />
          <p id={`ayuda-${id}`} className="nota">
            Una línea en blanco separa los párrafos. Una línea que empieza con «– » es un punto de
            la lista. La fuente va al final del párrafo, entre corchetes y en su propia línea.
          </p>
        </div>
      )}
      <div className={editando ? 'solo-impresion' : undefined}>
        {texto.trim() ? <Texto texto={texto} /> : <p className="secundario">{siEstaVacio(id)}</p>}
      </div>
    </section>
  )
}

function Resultados({ totales }: Pick<Compuesto, 'totales'>) {
  return (
    <section className="seccion" aria-labelledby="titulo-resultados">
      <h2 id="titulo-resultados">Resultados</h2>
      {totales.length === 0 ? (
        <p>Sin baremo: solo hay puntuaciones naturales, en el anexo.</p>
      ) : (
        <>
          <table className="tabla-de-informe">
            <thead>
              <tr>
                <th scope="col">Puntuación</th>
                <th scope="col">Natural</th>
                <th scope="col">Normalizada</th>
                <th scope="col">Nivel</th>
              </tr>
            </thead>
            <tbody>
              {totales.map(({ columna, rotulo, natural, normalizada, nivel }) => (
                <tr key={columna}>
                  <th scope="row">{rotulo}</th>
                  <td>{natural}</td>
                  <td>
                    <strong>{normalizada}</strong>
                  </td>
                  <td>{nivel}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="nota">Normalizada: media 100, DE 15.</p>
        </>
      )}
    </section>
  )
}

function Anexo({ puntuaciones }: Pick<Compuesto, 'puntuaciones'>) {
  const conBaremo = puntuaciones.some(({ baremo }) => baremo)
  return (
    <section className="seccion anexo" aria-labelledby="titulo-anexo">
      <h2 id="titulo-anexo">Anexo: puntuaciones por subprueba</h2>
      {puntuaciones.length === 0 ? (
        <p>Todavía no hay puntuaciones registradas.</p>
      ) : (
        <>
          <div className="tabla-ancha" tabIndex={0} role="region" aria-labelledby="titulo-anexo">
            <table className="tabla-de-informe">
              <thead>
                <tr>
                  <th scope="col">Subprueba</th>
                  <th scope="col">Puntuación</th>
                  <th scope="col">Natural</th>
                  {conBaremo && (
                    <>
                      <th scope="col">Código</th>
                      <th scope="col">Perfil</th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {puntuaciones.map(({ variable, tarea, rotulo, natural, baremo }, i) => (
                  <tr key={variable}>
                    <th scope="row">
                      <span
                        className={
                          puntuaciones[i - 1]?.tarea === tarea ? 'solo-lector' : undefined
                        }
                      >
                        {tarea}
                      </span>
                    </th>
                    <td>{rotulo}</td>
                    <td>{natural}</td>
                    {baremo && (
                      <>
                        <td>{baremo.codigo}</td>
                        <td>{baremo.perfil}</td>
                      </>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {conBaremo && (
            <p className="nota">
              «Directa»: la natural se suma sin codificar. El perfil va de 1 a 19, con media 10 y DE
              3.
            </p>
          )}
        </>
      )}
    </section>
  )
}

/** Para revisar el razonamiento: qué regla habló, cuándo lo hace y de dónde sale. */
function Reglas({ aplicadas }: Pick<Compuesto, 'aplicadas'>) {
  return (
    <details className="detalle reglas no-imprimir">
      <summary>Qué reglas escribieron la propuesta</summary>
      <p className="menor">
        Están todas en un solo archivo, <code>src/interpretacion/reglas.ts</code>. Cada una dice
        cuándo habla y de dónde sale.
      </p>
      <ul>
        {aplicadas.map(({ id, apartado, cuando, fuente }) => (
          <li key={id}>
            <strong>{TITULOS[apartado]}.</strong> {cuando}{' '}
            <span className="nota">
              <SinPartir>{typeof fuente === 'string' ? fuente : escribirFuente(fuente)}</SinPartir>
            </span>
          </li>
        ))}
      </ul>
    </details>
  )
}

const TRAS_COPIAR = {
  si: 'Copiado. Pégalo en tu procesador de textos.',
  no: 'El navegador no dejó copiar. Puedes imprimirlo o guardarlo en PDF.',
}

function HojaDeInforme(edicion: Edicion) {
  const { evaluacion, clase, cambiar } = edicion
  const { id, persona, informe: borrador, cierre } = evaluacion
  const compuesto = useMemo(() => componerInforme(evaluacion), [evaluacion])
  const { datos, totales, puntuaciones, propuestas, advertencias, aplicadas } = compuesto
  const [porDescartar, setPorDescartar] = useState<IdDeApartado | null>(null)
  const [copiado, setCopiado] = useState<keyof typeof TRAS_COPIAR | null>(null)

  function guardar(informe: Borrador): void {
    setCopiado(null)
    cambiar({ informe })
  }

  async function copiar(): Promise<void> {
    try {
      await navigator.clipboard.writeText(escribirInforme(evaluacion))
      setCopiado('si')
    } catch {
      setCopiado('no')
    }
  }

  const apartado = (cual: IdDeApartado, numero?: number) => (
    <Apartado
      key={cual}
      id={cual}
      {...(numero && { numero })}
      propuesta={propuestas[cual]}
      borrador={borrador}
      alCambiar={guardar}
      alDescartar={setPorDescartar}
    />
  )

  return (
    <Pagina
      titulo={`Informe: ${persona}`}
      antetitulo={<Link to={`/resultados/${id}`}>Resultados</Link>}
      acciones={
        <>
          <button type="button" className="boton" onClick={() => void copiar()}>
            Copiar como texto
          </button>
          <button type="button" className="boton" onClick={() => window.print()}>
            Imprimir
          </button>
        </>
      }
    >
      <p className="marca-de-borrador">{MARCA_DE_BORRADOR}</p>
      <AvisoDePractica id={id} />
      <div className="no-imprimir">
        <p role="status">{copiado && TRAS_COPIAR[copiado]}</p>
        <Guardado {...edicion} />
        {clase === 'ejemplo' && (
          <p className="menor">
            Es el caso de estudio del capítulo 4 del manual. Lo que escribas aquí no se guarda.
          </p>
        )}
        <p>
          La propuesta la escriben unas reglas fijas, no una inteligencia artificial. Es un punto de
          partida: léela con ojo crítico y reescribe lo que haga falta.
          {cierre && ' La evaluación está cerrada, pero el informe se puede seguir escribiendo.'}
        </p>
      </div>

      <section className="seccion" aria-labelledby="titulo-datos">
        <h2 id="titulo-datos">Datos</h2>
        <dl className="ficha">
          {datos.map(([rotulo, valor]) => (
            <div key={rotulo}>
              <dt>{rotulo}</dt>
              <dd>{valor}</dd>
            </div>
          ))}
        </dl>
      </section>
      {apartado('motivo')}
      {apartado('pruebas')}
      <Resultados totales={totales} />
      <section className="seccion" aria-labelledby="titulo-interpretacion">
        <h2 id="titulo-interpretacion">Interpretación</h2>
        {INTERPRETACION.map((cual, i) => apartado(cual, i + 1))}
      </section>
      {apartado('observaciones')}
      {apartado('cuestionario')}
      <section className="seccion" aria-labelledby="titulo-advertencias">
        <h2 id="titulo-advertencias">{TITULOS.advertencias}</h2>
        <Texto texto={advertencias} />
      </section>
      <Anexo puntuaciones={puntuaciones} />
      <Reglas aplicadas={aplicadas} />

      <Confirmacion
        abierta={porDescartar !== null}
        titulo="Volver a la propuesta"
        accion="Borrar lo que escribí"
        alConfirmar={() => {
          if (porDescartar) guardar(volverALaPropuesta(borrador, porDescartar))
          setPorDescartar(null)
        }}
        alCancelar={() => setPorDescartar(null)}
      >
        <p>
          Se borra lo que escribiste en «{porDescartar && TITULOS[porDescartar]}». No se puede
          deshacer.
        </p>
      </Confirmacion>
    </Pagina>
  )
}

/** `/resultados/:id/informe` */
export function Informe() {
  const { id = '' } = useParams()
  const edicion = useEvaluacion(id)
  if (typeof edicion === 'string' || 'fallo' in edicion) return <Carga carga={edicion} />
  return <HojaDeInforme key={id} {...edicion} />
}
