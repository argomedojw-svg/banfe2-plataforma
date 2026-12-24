import { Link } from 'react-router'
import { subpruebaDe } from '../../contenido/fichas'
import { REGLAS, subpruebaDeRegla } from '../../contenido/reglas'
import { rutaDeLeccion } from '../../contenido/teoria'
import { useEstudio } from '../../estudio'
import { NOMBRE_DE_NIVEL } from '../../estudio/progreso'
import { siguientePaso, type SiguientePaso } from '../../estudio/ruta'
import { contar } from '../../ui/textos'
import { rutaDeRepaso } from './rutas'

function describir(paso: SiguientePaso): { donde: string; que: string; ruta: string } {
  switch (paso.tipo) {
    case 'leccion':
      return {
        donde: `Teoría · Capítulo ${paso.capitulo.numero}`,
        que: paso.leccion.titulo,
        ruta: rutaDeLeccion(paso.leccion.id),
      }
    case 'leer':
      return {
        donde: `${subpruebaDe(paso.subprueba).nombre} · ${paso.parte}`,
        que: paso.pantalla.titulo,
        ruta: `/aprender/${paso.subprueba}/${paso.pantalla.id}`,
      }
    case 'practicar':
      return {
        donde: `${subpruebaDe(paso.subprueba).nombre} · Práctica`,
        que: NOMBRE_DE_NIVEL[paso.nivel],
        ruta: `/practicar/${paso.subprueba}`,
      }
    case 'repetir': {
      const { regla } = paso.repetir
      return {
        donde: `${subpruebaDe(subpruebaDeRegla(regla)).nombre} · Para repetir`,
        que: REGLAS[regla].nombre,
        ruta: rutaDeRepaso(regla),
      }
    }
    case 'preguntas':
      return {
        donde: 'Toda la batería · Preguntas',
        que: contar(paso.quedan, 'pregunta sin contestar', 'preguntas sin contestar'),
        ruta: '/aprender/preguntas',
      }
    case 'laboratorio':
      return {
        donde: 'Toda la batería · Práctica',
        que: 'Laboratorio de calificación',
        ruta: '/practicar/laboratorio',
      }
    case 'simulacro':
      return {
        donde: 'Toda la batería · Práctica',
        que: 'Simulacro completo',
        ruta: '/practicar/simulacro',
      }
  }
}

/** El paso que sigue. El orden lo decide `siguientePaso`. */
export function RutaSugerida() {
  const estado = useEstudio()
  if (!estado.cargado) return <div className="ruta-sugerida" aria-hidden="true" />
  const paso = siguientePaso(estado)
  if (!paso) {
    return (
      <div className="ruta-sugerida">
        <p>
          <strong>Terminaste la ruta.</strong> Leíste la teoría y las fichas, pasaste por los tres
          niveles, contestaste las preguntas, calificaste un protocolo e hiciste un simulacro. No
          tienes errores por repetir.
        </p>
      </div>
    )
  }
  const { donde, que, ruta } = describir(paso)
  return (
    <div className="ruta-sugerida">
      <div>
        <p className="menor secundario">Sigue en la ruta: {donde}</p>
        <p className="ruta-paso">{que}</p>
      </div>
      <Link className="boton boton-principal" to={ruta}>
        {paso.tipo === 'leer' || paso.tipo === 'leccion' ? 'Leer' : 'Practicar'}
      </Link>
    </div>
  )
}
