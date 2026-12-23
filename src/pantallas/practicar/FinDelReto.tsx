import type { ReactNode } from 'react'
import { Link, useSearchParams } from 'react-router'
import { REGLAS, type IdRegla } from '../../contenido/reglas'
import type { IdSubprueba } from '../../contenido/tipos'
import { estudio, useEstudio, type RetoHecho } from '../../estudio'
import { reglasDeComparacion } from '../../estudio/progreso'
import { describirGrupo, tablaA, type Variable } from '../../motor'
import { codigoDe, grupoDe, seSumaTalCual } from '../../practica/codigos'
import type { Comparacion, DatosDelCaso, Diferencia } from '../../practica/tipos'
import { Marca } from '../../ui/Marca'
import { contar } from '../../ui/textos'
import { CitaPlegada } from '../estudio/Citas'
import { rutaDeRepaso } from '../estudio/rutas'

/**
 * El reto terminado va en la dirección: al volver de una ficha o de un repaso, la comparación
 * sigue ahí.
 */
export function useReto<S extends IdSubprueba>(subprueba: S, caso: string) {
  const [parametros, setParametros] = useSearchParams()
  const { intentos } = useEstudio()
  const buscado = parametros.get('intento')
  const intento = intentos.find(({ id }) => id === buscado)
  const reto = intento?.caso === caso ? intento.reto : undefined
  return {
    hecho: reto?.subprueba === subprueba ? (reto as Extract<RetoHecho, { subprueba: S }>) : null,
    terminar(nuevo: Extract<RetoHecho, { subprueba: S }>, comparacion: Comparacion) {
      const id = crypto.randomUUID()
      estudio.anotar({
        id,
        subprueba,
        caso,
        nivel: 'reto',
        fecha: new Date().toISOString(),
        terminado: true,
        reglas: reglasDeComparacion(comparacion),
        reto: nuevo,
      })
      setParametros({ intento: id }, { replace: true })
    },
    repetir: () => setParametros({}, { replace: true }),
  }
}

/** Una puntuación de la hoja de resumen: la tuya y la correcta. */
export interface FilaDeConsecuencia {
  variable: Variable
  rotulo: string
  /** Vacío si no la escribiste; dos valores si el manual no dice hacia dónde redondear. */
  tuyas: readonly number[]
  correctas: readonly number[]
}

function agrupar(diferencias: readonly Diferencia[]): [IdRegla, Diferencia[]][] {
  const grupos = new Map<IdRegla, Diferencia[]>()
  for (const diferencia of diferencias) {
    grupos.set(diferencia.regla, [...(grupos.get(diferencia.regla) ?? []), diferencia])
  }
  return [...grupos]
}

function Consecuencias({
  caso,
  filas,
}: {
  caso: DatosDelCaso
  filas: readonly FilaDeConsecuencia[]
}) {
  const grupo = grupoDe(caso.persona)
  const escribir = (variable: Variable, valores: readonly number[]) => {
    if (valores.length === 0) return 'en blanco'
    if (seSumaTalCual(grupo, variable)) return `${valores.join(' o ')}, se suma tal cual`
    const codigos = valores.map((valor) => codigoDe(grupo, variable, valor) ?? 'ninguno')
    return `${valores.join(' o ')} → código ${codigos.join(' o ')}`
  }
  return (
    <table className="consecuencias">
      <caption className="nota">
        Tabla {tablaA(grupo.id)}, {describirGrupo(grupo)}
      </caption>
      <thead>
        <tr>
          <th scope="col">Puntuación</th>
          <th scope="col">La tuya</th>
          <th scope="col">La correcta</th>
        </tr>
      </thead>
      <tbody>
        {filas.map(({ variable, rotulo, tuyas, correctas }) => {
          const [tuya, correcta] = [escribir(variable, tuyas), escribir(variable, correctas)]
          const igual = tuya === correcta
          return (
            <tr key={variable}>
              <th scope="row">{rotulo}</th>
              <td className="anotado">
                {tuya}
                {!igual && <span className="rotulo-errata"> distinta</span>}
              </td>
              <td>{correcta}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

/** De una misma regla: más de estos quedan plegados. */
const A_LA_VISTA = 4

function Errores({ lista }: { lista: readonly Diferencia[] }) {
  return (
    <ul>
      {lista.map(({ donde, tuyo, correcto, porque }) => (
        <li key={`${donde}${tuyo}`}>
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
          <p className="menor">{porque}</p>
        </li>
      ))}
    </ul>
  )
}

/** Mi registro frente al correcto, error por error y con la regla de cada uno. */
export function FinDelReto({
  subprueba,
  caso,
  comparacion,
  consecuencias,
  alRepetir,
  children,
}: {
  subprueba: IdSubprueba
  caso: DatosDelCaso
  comparacion: Comparacion
  consecuencias: readonly FilaDeConsecuencia[]
  alRepetir: () => void
  children?: ReactNode
}) {
  const { diferencias, aciertos } = comparacion
  const grupos = agrupar(diferencias)
  const bien = (Object.keys(aciertos) as IdRegla[]).filter(
    (una) => !diferencias.some(({ regla, tambien }) => regla === una || tambien?.includes(una)),
  )
  return (
    <div className="fin-del-reto">
      <h2>
        {diferencias.length === 0
          ? 'Tu registro coincide con el correcto'
          : `${contar(diferencias.length, 'diferencia', 'diferencias')} con el registro correcto`}
      </h2>
      {children}
      {grupos.length > 0 && (
        <ol className="diferencias">
          {grupos.map(([regla, suyas]) => {
            const { nombre, hacer, cita, pantalla } = REGLAS[regla]
            return (
              <li key={regla}>
                <div>
                  <h3>{nombre}</h3>
                  <p className="menor">{hacer}</p>
                  <CitaPlegada cita={cita} />
                  <p className="menor">
                    <Link to={`/aprender/${subprueba}/${pantalla}`}>Ver en la ficha</Link> ·{' '}
                    <Link to={rutaDeRepaso(regla)}>Repasar esta regla</Link>
                  </p>
                </div>
                <div>
                  <Errores lista={suyas.slice(0, A_LA_VISTA)} />
                  {suyas.length > A_LA_VISTA && (
                    <details>
                      <summary>
                        Ver {contar(suyas.length - A_LA_VISTA, 'error más', 'errores más')}
                      </summary>
                      <Errores lista={suyas.slice(A_LA_VISTA)} />
                    </details>
                  )}
                </div>
              </li>
            )
          })}
        </ol>
      )}
      <section aria-labelledby="titulo-codigos">
        <h2 id="titulo-codigos">Qué cambia en la hoja de resumen</h2>
        <Consecuencias caso={caso} filas={consecuencias} />
      </section>
      {bien.length > 0 && (
        <p>
          <strong>Lo que salió bien:</strong>{' '}
          {bien.map((regla) => REGLAS[regla].nombre.toLowerCase()).join(', ')}.
        </p>
      )}
      <div className="botones">
        <button type="button" className="boton boton-principal" onClick={alRepetir}>
          Repetir el reto
        </button>
        <Link className="boton" to={`/practicar/${subprueba}`}>
          Ver los ejemplos
        </Link>
      </div>
    </div>
  )
}
