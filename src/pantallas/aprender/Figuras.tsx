import { nombrarCarta } from '../../contenido/laminas/cartas'
import lamina2 from '../../contenido/laminas/lamina-2.svg'
import { NUMEROS_DE_LABERINTO } from '../../contenido/laminas/laberintos'
import type { IdFigura } from '../../contenido/tipos'
import { calificarCartas, CARTAS_BASE, LETRAS, TARJETAS, type Letra } from '../../motor'
import { CASOS_DE_LABERINTOS } from '../../practica/laberintos/casos'
import { NOMBRE_DE_CLASE } from '../../practica/cartas/guion'
import { marcasDe } from '../../practica/cartas/marcas'
import { Marca, type Signo } from '../../ui/Marca'
import { enumerar } from '../../ui/textos'
import { Carta } from '../estudio/Carta'
import { LetraMarcada } from '../estudio/HojaDeCartas'
import { Laberinto } from '../estudio/Laberinto'

const SIGNOS: readonly { signo: Signo; nombre: string; registro: string; aqui: string }[] = [
  {
    signo: 'circulo',
    nombre: 'Círculo',
    registro: 'criterio con el que empieza la serie',
    aqui: 'el paso en el que estás',
  },
  {
    signo: 'diagonal',
    nombre: 'Diagonal',
    registro: 'criterio correcto',
    aqui: 'hecho',
  },
  {
    signo: 'subrayado',
    nombre: 'Subrayado',
    registro: 'coincide además con otro criterio',
    aqui: 'algo más que mirar',
  },
  { signo: 'equis', nombre: 'X', registro: 'criterio incorrecto', aqui: 'incorrecto' },
]

function TablaDeSignos() {
  return (
    <table className="tabla-signos">
      <thead>
        <tr>
          <th scope="col">Signo</th>
          <th scope="col">En el registro de cartas</th>
          <th scope="col">En esta aplicación</th>
        </tr>
      </thead>
      <tbody>
        {SIGNOS.map(({ signo, nombre, registro, aqui }) => (
          <tr key={signo}>
            <th scope="row">
              <Marca signos={[signo]}>C</Marca>
              <span>{nombre}</span>
            </th>
            <td>{registro}</td>
            <td>{aqui}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/** Filas de registro con su clase escrita entera: la calcula el motor. */
function Ensayos({ letras }: { letras: readonly (readonly Letra[])[] }) {
  const ensayos = calificarCartas(letras)
  return (
    <ol className="ensayos">
      {ensayos.map((ensayo) => (
        <li key={ensayo.numero}>
          <span className="ensayo-letras">
            {LETRAS.map((letra) => (
              <span key={letra}>
                <LetraMarcada
                  letra={letra}
                  marcas={marcasDe(ensayo.letras, ensayo.criterio, ensayo.abreSerie).marcas}
                />
              </span>
            ))}
          </span>
          <span>
            {ensayo.acierto === null
              ? ensayo.clases.map(({ clase }) => NOMBRE_DE_CLASE[clase]).join(' o ').toLowerCase()
              : 'acierto'}
          </span>
        </li>
      ))}
    </ol>
  )
}

/** Los tres registros de Mateo que ilustran las tres columnas. */
function RegistroDeLaberintos() {
  const mateo = CASOS_DE_LABERINTOS.find(({ id }) => id === 'mateo')
  if (!mateo) return null
  const leyendas = {
    1: 'Atraviesa: la línea cruza la pared.',
    2: 'Toca: roza la pared, sin cruzarla.',
    3: 'Sin salida: pasa de la mitad del camino cerrado.',
  }
  const claseDe = { 1: 'atraviesa', 2: 'toca', 3: 'callejon' }
  return (
    <ul className="tres-laberintos">
      {([1, 2, 3] as const).map((numero) => {
        const recorrido = mateo.recorridos[numero - 1]!
        const avance = recorrido.momentos.find(({ clase }) => clase === claseDe[numero])?.avance ?? 0
        return (
          <li key={numero}>
            <Laberinto
              numero={numero}
              trazo={{ puntos: recorrido.puntos, largo: recorrido.largo, avance }}
              senalar
            />
            <p className="menor">{leyendas[numero]}</p>
          </li>
        )
      })}
    </ul>
  )
}

const FIGURAS: Record<IdFigura, () => React.JSX.Element | null> = {
  laberintos: () => (
    <ul className="cinco-laberintos">
      {NUMEROS_DE_LABERINTO.map((numero) => (
        <li key={numero}>
          <Laberinto numero={numero} />
        </li>
      ))}
    </ul>
  ),
  'laberintos-registro': RegistroDeLaberintos,
  'lamina-2': () => (
    <img
      className="lamina"
      src={lamina2}
      width={2700}
      height={960}
      alt={`Lámina 2: ${enumerar(CARTAS_BASE.map(nombrarCarta))}.`}
    />
  ),
  tarjetas: () => (
    <ol className="tarjetas">
      {TARJETAS.map((tarjeta, i) => (
        <li key={i}>
          <Carta carta={tarjeta} />
          <span className="nota">{i + 1}</span>
        </li>
      ))}
    </ol>
  ),
  signos: TablaDeSignos,
  'cartas-acierto': () => <Ensayos letras={[['C']]} />,
  'cartas-subrayado': () => <Ensayos letras={[['C', 'F']]} />,
  'cartas-equis': () => <Ensayos letras={[['F', 'N']]} />,
  'cartas-perseveracion': () => <Ensayos letras={[['F'], ['F'], ['F']]} />,
  'cartas-diferida': () => <Ensayos letras={[['F'], ['N'], ['O'], ['F']]} />,
  'cartas-mantenimiento': () => <Ensayos letras={[['C'], ['C'], ['C'], ['C'], ['F']]} />,
  'cartas-doble': () => <Ensayos letras={[['F'], ['C'], ['C'], ['C'], ['F']]} />,
}

export function Figura({ figura }: { figura: IdFigura }) {
  const Dibujo = FIGURAS[figura]
  return <Dibujo />
}
