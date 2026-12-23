import { Link } from 'react-router'
import { subpruebaDe } from '../../contenido/fichas'
import { REGLAS, subpruebaDeRegla } from '../../contenido/reglas'
import { useEstudio } from '../../estudio'
import { NOMBRE_DE_NIVEL, siguientePaso, type SiguientePaso } from '../../estudio/progreso'
import { rutaDeRepaso } from './rutas'

function describir(paso: SiguientePaso): { donde: string; que: string; ruta: string } {
  switch (paso.tipo) {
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
  }
}

/** El paso que sigue: la ficha en orden, los tres niveles y la subprueba siguiente. */
export function RutaSugerida() {
  const estado = useEstudio()
  if (!estado.cargado) return <div className="ruta-sugerida" aria-hidden="true" />
  const paso = siguientePaso(estado)
  if (!paso) {
    return (
      <div className="ruta-sugerida">
        <p>
          <strong>Terminaste la ruta.</strong> Leíste las fichas, pasaste por los tres niveles y no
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
        {paso.tipo === 'leer' ? 'Leer' : 'Practicar'}
      </Link>
    </div>
  )
}
