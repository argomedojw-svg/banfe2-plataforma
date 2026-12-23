import { REFRANES, type OpcionDeRefran, type Refran } from '../../../motor'
import { HOJA_DE_REFRANES } from '../../../practica/refranes/hoja'
import { HojaDeRefranes } from '../../subpruebas/refranes'

const Opciones = ({ refran, letras }: { refran: Refran; letras: readonly OpcionDeRefran[] }) =>
  letras.length === 0 ? (
    <span className="secundario">No tiene</span>
  ) : (
    letras.map((letra) => (
      <span key={letra} className="opcion-que-vale">
        <b>{letra}</b> {refran.opciones[letra]}
      </span>
    ))
  )

export const FIGURAS_DE_REFRANES = {
  'refranes-hoja': () => <HojaDeRefranes hoja={HOJA_DE_REFRANES} />,
  'refranes-puntos': () => (
    <table className="puntos-por-letra">
      <thead>
        <tr>
          <th scope="col">Refrán</th>
          <th scope="col">Correcta: 1 punto</th>
          <th scope="col">Cercana: 0.5 puntos</th>
        </tr>
      </thead>
      <tbody>
        {REFRANES.map((refran, i) => (
          <tr key={refran.texto}>
            <th scope="row">
              {i + 1}. {refran.texto}
            </th>
            <td>
              <Opciones refran={refran} letras={refran.correctas} />
            </td>
            <td>
              <Opciones refran={refran} letras={refran.cercana ? [refran.cercana] : []} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  ),
}
