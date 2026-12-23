import { calificarMetamemoria, PALABRAS_DE_METAMEMORIA } from '../../../motor'
import { buscarCaso } from '../../../practica/casos'
import { METAMEMORIA } from '../../../practica/metamemoria'
import { leerEnsayos } from '../../../practica/metamemoria/casos'
import { HOJA_DE_METAMEMORIA } from '../../../practica/metamemoria/hoja'
import { escribirNumero } from '../../../ui/textos'
import { tablaDeMetamemoria } from '../../subpruebas/metamemoria'
import { TablasDeEnsayos } from '../../subpruebas/TablaDeEnsayos'
import { Simulado } from './Simulado'

const PRIMERO = leerEnsayos(buscarCaso(METAMEMORIA.casos, 'clara'))[0]!

const UN_ENSAYO = {
  ...HOJA_DE_METAMEMORIA,
  predicciones: { [PRIMERO.clave]: PRIMERO.prediccion },
  ensayos: { [PRIMERO.clave]: PRIMERO.dichas },
  totales: { 'total-1': PRIMERO.recordadas },
}

/** Una fila con tantos cuadros llenos como palabras. */
const Cuadros = ({ rotulo, cuantas }: { rotulo: string; cuantas: number }) => (
  <p>
    <span>{rotulo}</span>
    <span className="cuadros" aria-hidden="true">
      {PALABRAS_DE_METAMEMORIA.map((palabra, i) => (
        <span key={palabra} data-llena={i < cuantas || undefined} />
      ))}
    </span>
    <strong className="numero">{cuantas}</strong>
  </p>
)

function Diferencia({ prediccion, recordadas }: { prediccion: number; recordadas: number }) {
  const diferencia = calificarMetamemoria([{ prediccion, recordadas }]).diferencias[0]!
  return (
    <li>
      <Cuadros rotulo="Predijo" cuantas={prediccion} />
      <Cuadros rotulo="Recordó" cuantas={recordadas} />
      <p className="resta-de-prediccion">
        {prediccion} − {recordadas} = {escribirNumero(diferencia)}.{' '}
        <strong className="anotado">
          Error {diferencia > 0 ? 'positivo' : 'negativo'}: {Math.abs(diferencia)}
        </strong>
      </p>
    </li>
  )
}

export const FIGURAS_DE_METAMEMORIA = {
  'metamemoria-hoja': () => (
    <>
      <Simulado />
      <TablasDeEnsayos grupos={[tablaDeMetamemoria(UN_ENSAYO)]} hoja={UN_ENSAYO} ajeno="" />
    </>
  ),
  'metamemoria-errores': () => (
    <ul className="predicho-y-recordado">
      <Diferencia prediccion={8} recordadas={6} />
      <Diferencia prediccion={5} recordadas={8} />
    </ul>
  ),
}
