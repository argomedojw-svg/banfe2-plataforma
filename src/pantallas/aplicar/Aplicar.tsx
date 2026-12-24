import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { simulacroDe, tiendaDePractica } from '../../almacen'
import type { EvaluacionGuardada } from '../../almacen/evaluacion'
import { useTienda } from '../../almacen/usar'
import { crearPractica } from '../../aplicar/practica'
import type { IdGrupo } from '../../motor'
import { subpruebasDe } from '../../practica/laboratorio/clave'
import { Carga } from '../../ui/Carga'
import { Confirmacion } from '../../ui/Confirmacion'
import { ElegirGrupo } from '../../ui/ElegirGrupo'
import { Pagina } from '../../ui/Pagina'
import { contar, escribirDia } from '../../ui/textos'
import { avanceDe } from './avance'

const recientes = (evaluaciones: readonly EvaluacionGuardada[]) =>
  evaluaciones
    .filter(({ cierre }) => cierre === null)
    .sort((a, b) => b.modificada.localeCompare(a.modificada))

function Fila({
  evaluacion,
  alBorrar,
}: {
  evaluacion: EvaluacionGuardada
  alBorrar?: () => void
}) {
  const { id, persona, fecha, edad, aplicacion } = evaluacion
  const { hechas, subpruebas, siguiente } = avanceDe(evaluacion)
  const sinEmpezar = aplicacion.sesiones.length === 0 && hechas === 0
  return (
    <li>
      <p>
        <strong>{persona}</strong>, {contar(edad, 'año', 'años')}.{' '}
        <span className="nota">
          {escribirDia(fecha, 'corto')}.{' '}
          {sinEmpezar
            ? 'Sin empezar'
            : `${hechas} de ${contar(subpruebas.length, 'subprueba', 'subpruebas')}`}
        </span>
      </p>
      <span className="botones">
        <Link className="boton boton-chico" to={`/aplicar/${id}`}>
          {sinEmpezar ? 'Aplicar' : siguiente ? 'Seguir' : 'Ver'}
          <span className="solo-lector"> la de {persona}</span>
        </Link>
        {alBorrar && (
          <button type="button" className="boton boton-discreto" onClick={alBorrar}>
            Borrar<span className="solo-lector"> la de {persona}</span>
          </button>
        )}
      </span>
    </li>
  )
}

/** Ensayar con el material y una persona inventada. Se guarda en otra base de datos. */
function ModoPractica() {
  const navegar = useNavigate()
  const { carga, evaluaciones } = useTienda(tiendaDePractica)
  const [grupo, setGrupo] = useState<IdGrupo>('16-30_esc10-24')
  const [porBorrar, setPorBorrar] = useState<EvaluacionGuardada | null>(null)
  const [fallo, setFallo] = useState<string | null>(null)

  function ensayar(): void {
    const evaluacion = crearPractica(grupo)
    tiendaDePractica.agregar(evaluacion)
    void navegar(`/aplicar/${evaluacion.id}`)
  }

  async function borrar({ id }: EvaluacionGuardada): Promise<void> {
    setPorBorrar(null)
    try {
      await tiendaDePractica.borrar(id)
      setFallo(null)
    } catch (causa) {
      setFallo(causa instanceof Error ? causa.message : String(causa))
    }
  }

  const suyas = evaluaciones
    .filter(({ id }) => simulacroDe(id) === null)
    .sort((a, b) => b.modificada.localeCompare(a.modificada))
  return (
    <section className="seccion modo-practica nuevo-protocolo" aria-labelledby="titulo-practica">
      <h2 id="titulo-practica">Modo práctica</h2>
      <p>
        Ensayas con el material en la mesa y con alguien que haga de persona evaluada. Sus datos son
        inventados, y lo que anotes se guarda aparte de tus evaluaciones.
      </p>
      {carga !== 'lista' ? (
        <Carga carga={carga} />
      ) : (
        <>
          {fallo && (
            <p className="aviso aviso-fuerte" role="alert">
              No se pudo borrar. El navegador respondió «{fallo}».
            </p>
          )}
          {suyas.length > 0 && (
            <ul className="por-repetir">
              {suyas.map((una) => (
                <Fila key={una.id} evaluacion={una} alBorrar={() => setPorBorrar(una)} />
              ))}
            </ul>
          )}
          <ElegirGrupo
            elegido={grupo}
            alElegir={setGrupo}
            nota={(id) => contar(subpruebasDe(id).length, 'subprueba', 'subpruebas')}
          />
          <div className="botones">
            <button type="button" className="boton" onClick={ensayar}>
              Ensayar con una persona ficticia
            </button>
          </div>
          <p className="menor">
            ¿Nadie con quien ensayar? En el{' '}
            <Link to="/practicar/simulacro">simulacro completo</Link> la persona responde en
            pantalla.
          </p>
        </>
      )}
      <Confirmacion
        abierta={porBorrar !== null}
        titulo={`Borrar la práctica con ${porBorrar?.persona ?? ''}`}
        accion="Borrar"
        alConfirmar={() => porBorrar && void borrar(porBorrar)}
        alCancelar={() => setPorBorrar(null)}
      >
        <p>Se borra lo que anotaste en ella. No se puede deshacer.</p>
      </Confirmacion>
    </section>
  )
}

/** `/aplicar` */
export function Aplicar() {
  const { carga, evaluaciones } = useTienda()
  if (carga !== 'lista') return <Carga carga={carga} />
  const abiertas = recientes(evaluaciones)
  return (
    <Pagina
      titulo="Aplicar"
      acciones={
        <Link className="boton boton-principal" to="/aplicar/nueva">
          Nueva evaluación
        </Link>
      }
    >
      <p>
        Consigna, cronómetro y registro de cada subprueba, en el orden del protocolo. Acompaña al
        material físico y no lo reemplaza: los baremos se obtuvieron con lápiz y papel. Por eso las
        láminas no se ven aquí.
      </p>
      <section className="seccion" aria-labelledby="titulo-evaluaciones">
        <h2 id="titulo-evaluaciones">Evaluaciones abiertas</h2>
        {abiertas.length === 0 ? (
          <p>No tienes ninguna a medias. Crea una para empezar a aplicar.</p>
        ) : (
          <ul className="por-repetir">
            {abiertas.map((una) => (
              <Fila key={una.id} evaluacion={una} />
            ))}
          </ul>
        )}
      </section>
      <ModoPractica />
    </Pagina>
  )
}
