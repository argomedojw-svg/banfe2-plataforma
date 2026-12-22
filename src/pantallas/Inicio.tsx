import { Link } from 'react-router'
import { ID_EJEMPLO } from '../almacen'
import { useTienda } from '../almacen/usar'
import { Carga } from '../ui/Carga'
import { Pagina } from '../ui/Pagina'
import { RecordatorioDeCopia } from '../ui/Recordatorio'
import { resumir } from '../ui/resumen'
import { escribirDia } from '../ui/textos'
import './inicio.css'

const CUANTAS = 5

export function Inicio() {
  const { carga, evaluaciones } = useTienda()
  if (carga !== 'lista') return <Carga carga={carga} />
  const abiertas = evaluaciones
    .filter(({ cierre }) => cierre === null)
    .sort((a, b) => b.modificada.localeCompare(a.modificada))
    .slice(0, CUANTAS)

  return (
    <Pagina
      titulo="Inicio"
      acciones={
        <Link className="boton boton-principal" to="/evaluaciones/nueva">
          Nueva evaluación
        </Link>
      }
    >
      <RecordatorioDeCopia />
      <section aria-labelledby="titulo-abiertas">
        <h2 id="titulo-abiertas">Evaluaciones abiertas</h2>
        {abiertas.length === 0 ? (
          <p>No tienes ninguna a medias.</p>
        ) : (
          <ul className="abiertas">
            {abiertas.map((evaluacion) => (
              <li key={evaluacion.id}>
                <Link to={`/evaluaciones/${evaluacion.id}`}>{evaluacion.persona}</Link>
                <span className="secundario">{escribirDia(evaluacion.fecha)}</span>
                <span>{resumir(evaluacion).situacion}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
      <section className="seccion" aria-labelledby="titulo-caso">
        <h2 id="titulo-caso">El caso del manual</h2>
        <p>
          La persona de 55 años del capítulo 4, ya registrada. Sirve para ver cómo se llega a cada
          número y dónde se equivoca la figura 4-1.
        </p>
        <p className="botones enlaces">
          <Link className="boton" to={`/resultados/${ID_EJEMPLO}`}>
            Ver sus resultados
          </Link>
          <Link className="boton" to={`/evaluaciones/${ID_EJEMPLO}`}>
            Abrir su registro
          </Link>
        </p>
      </section>
    </Pagina>
  )
}
