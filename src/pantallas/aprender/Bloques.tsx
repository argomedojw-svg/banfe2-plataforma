import { Link } from 'react-router'
import { CITAS } from '../../contenido/citas'
import { subpruebaDe } from '../../contenido/fichas'
import { REGLAS } from '../../contenido/reglas'
import type { Bloque, IdSubprueba } from '../../contenido/tipos'
import {
  DATOS,
  describirGrupo,
  escribirRango,
  filaDeTablaA,
  NOMBRE_SECCION,
  tablaA,
  VARIABLES,
  type Seccion,
  type Variable,
} from '../../motor'
import { useEstudio } from '../../estudio'
import { historialDe } from '../../estudio/progreso'
import { conMinuscula, contar } from '../../ui/textos'
import { CitaPlegada, DeDonde, Hueco, Literal } from '../estudio/Citas'
import { EjemploResuelto } from './EjemploResuelto'
import { Figura } from './figuras'

/** Con el nombre de su tarea, si la subprueba tiene varias: «Lista 1: n.º de ensayo». */
const puntuacionesDe = (subprueba: IdSubprueba) =>
  subpruebaDe(subprueba).tareas.flatMap(({ nombre, puntuaciones }) =>
    puntuaciones.map(({ variable, rotulo }) => ({
      variable,
      rotulo: nombre ? `${nombre}: ${conMinuscula(rotulo)}` : rotulo,
    })),
  )

/** Qué puntuación de la subprueba va a cada área de la hoja de resumen. */
function Areas({ subprueba }: { subprueba: IdSubprueba }) {
  const puntuaciones = puntuacionesDe(subprueba)
  const areas: { nombre: string; secciones: readonly Seccion[] }[] = [
    { nombre: 'Orbitomedial', secciones: ['OM'] },
    { nombre: 'Prefrontal anterior', secciones: ['PFA'] },
    { nombre: 'Dorsolateral', secciones: ['MT', 'FE'] },
  ]
  return (
    <figure>
      <div className="areas">
        {areas.map(({ nombre, secciones }) => {
          const suyas = puntuaciones.filter(({ variable }) =>
            secciones.includes(VARIABLES[variable].seccion),
          )
          const partes = [...new Set(suyas.map(({ variable }) => VARIABLES[variable].seccion))]
          return (
            <div key={nombre} data-vacia={suyas.length === 0 || undefined}>
              <h2>{nombre}</h2>
              {suyas.length === 0 ? (
                <p className="secundario">No aporta</p>
              ) : (
                <ul>
                  {suyas.map(({ variable, rotulo }) => (
                    <li key={variable}>{rotulo}</li>
                  ))}
                </ul>
              )}
              {partes.some((parte) => parte === 'MT' || parte === 'FE') && (
                <p className="nota">{partes.map((parte) => NOMBRE_SECCION[parte]).join(', ')}</p>
              )}
            </div>
          )
        })}
      </div>
      <figcaption className="nota">
        A qué área suma cada puntuación. Protocolo, hoja de resumen.
      </figcaption>
    </figure>
  )
}

const rotuloDe = (subprueba: IdSubprueba, variable: Variable): string =>
  puntuacionesDe(subprueba).find((una) => una.variable === variable)?.rotulo ?? variable

/** Los rangos de la tabla A en los once grupos, para ver cuánto pesa la edad. */
function Codigos({
  subprueba,
  variables,
}: {
  subprueba: IdSubprueba
  variables: readonly Variable[]
}) {
  return (
    <>
      {variables.map((variable) => (
        <div
          key={variable}
          className="tabla-ancha"
          tabIndex={0}
          role="region"
          aria-label={`Códigos. ${rotuloDe(subprueba, variable)}`}
        >
          <table className="tabla-codigos">
            <caption>
              {rotuloDe(subprueba, variable)}, del natural al código
            </caption>
            <thead>
              <tr>
                <th scope="col">Grupo</th>
                {[1, 2, 3, 4, 5].map((codigo) => (
                  <th key={codigo} scope="col">
                    {codigo}
                  </th>
                ))}
                <th scope="col">Tabla</th>
              </tr>
            </thead>
            <tbody>
              {DATOS.grupos.map((grupo) => (
                <tr key={grupo.id}>
                  <th scope="row">{describirGrupo(grupo)}</th>
                  {filaDeTablaA(grupo, variable)?.map(({ codigo, rango }) => (
                    <td key={codigo}>{rango ? escribirRango(rango) : '–'}</td>
                  ))}
                  <td>{tablaA(grupo.id)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ))}
    </>
  )
}

/** Dónde es fácil fallar: la regla, el fallo habitual y cómo te ha ido a ti. */
function Reglas({ bloque }: { bloque: Extract<Bloque, { tipo: 'reglas' }> }) {
  const estado = useEstudio()
  return (
    <ul className="reglas">
      {bloque.reglas.map((id) => {
        const { nombre, hacer, fallo, cita } = REGLAS[id]
        const { fallos, aciertos } = historialDe(estado, id)
        return (
          <li key={id}>
            <h2>{nombre}</h2>
            <p>{hacer}</p>
            <p className="menor">
              <strong className="rotulo-de-bloque">Nota didáctica</strong> Se falla así:{' '}
              {conMinuscula(fallo)}
            </p>
            <CitaPlegada cita={cita} />
            {fallos + aciertos > 0 && (
              <p className="menor anotado">
                {fallos === 0
                  ? `Practicada: ${contar(aciertos, 'vez', 'veces')}, siempre bien.`
                  : `La fallaste ${contar(fallos, 'vez', 'veces')} de ${fallos + aciertos}.`}
              </p>
            )}
          </li>
        )
      })}
    </ul>
  )
}

export function VistaDeBloque({ bloque, subprueba }: { bloque: Bloque; subprueba: IdSubprueba }) {
  switch (bloque.tipo) {
    case 'cita':
      return (
        <figure className="cita">
          <blockquote>
            <Literal cita={bloque.cita} />
          </blockquote>
          <figcaption>
            <DeDonde fuente={CITAS[bloque.cita].fuente} />
          </figcaption>
        </figure>
      )
    case 'consigna':
      return (
        <figure className="consigna">
          <p className="rotulo-de-bloque">{bloque.cuando}, di:</p>
          <blockquote>
            <Literal cita={bloque.cita} enVozAlta />
          </blockquote>
          <figcaption>
            <DeDonde fuente={CITAS[bloque.cita].fuente} />
          </figcaption>
        </figure>
      )
    case 'resumen':
      return (
        <div>
          <p>{bloque.texto}</p>
          <DeDonde fuente={bloque.fuente} />
        </div>
      )
    case 'datos':
      return (
        <div>
          <dl className="pares">
            {bloque.filas.map(([nombre, dato]) => (
              <div key={nombre}>
                <dt>{nombre}</dt>
                <dd>{dato}</dd>
              </div>
            ))}
          </dl>
          <DeDonde fuente={bloque.fuente} />
        </div>
      )
    case 'nota':
      return (
        <div className="nota-didactica">
          <p className="rotulo-de-bloque">Nota didáctica</p>
          <p>{bloque.texto}</p>
        </div>
      )
    case 'analogia':
      return (
        <div className="nota-didactica">
          <p className="rotulo-de-bloque">Nota didáctica: una comparación</p>
          <p>{bloque.texto}</p>
          <p className="limite">
            <strong>En qué falla esta comparación.</strong> {bloque.limite}
          </p>
        </div>
      )
    case 'silencio':
      return <Hueco silencio={bloque.silencio} />
    case 'contradiccion':
      return (
        <div className="contradiccion">
          <p className="rotulo-de-bloque">El material se contradice</p>
          <ul>
            {bloque.lecturas.map(({ texto, fuente }) => (
              <li key={texto}>
                <p>{texto}</p>
                <DeDonde fuente={fuente} />
              </li>
            ))}
          </ul>
          <p>
            <strong>Aquí se usa:</strong> {bloque.manda}
          </p>
        </div>
      )
    case 'figura':
      return (
        <figure>
          <Figura figura={bloque.figura} />
          <figcaption>
            <p className="menor">{bloque.pie}</p>
            <DeDonde fuente={bloque.fuente} />
          </figcaption>
        </figure>
      )
    case 'reglas':
      return <Reglas bloque={bloque} />
    case 'areas':
      return <Areas subprueba={subprueba} />
    case 'codigos':
      return <Codigos subprueba={subprueba} variables={bloque.variables} />
    case 'ejemplo':
      return (
        <>
          <EjemploResuelto subprueba={subprueba} caso={bloque.caso} />
          <p className="botones">
            <Link
              className="boton"
              to={`/practicar/${subprueba}/${bloque.caso}/demostracion`}
            >
              Ver la aplicación paso a paso
            </Link>
          </p>
        </>
      )
  }
}
