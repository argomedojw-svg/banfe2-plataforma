import {
  calificar,
  DATOS,
  describirGrupo,
  escribirRango,
  NOMBRE_COLUMNA,
  sensibilidad,
  tablaA,
  tablaB,
  VARIABLES,
  type Columna,
  type ResultadoConBaremo,
  type Variable,
} from '../../../motor'
import { SinPartir } from '../../../ui/SinPartir'
import { conMayuscula, escribirNumero } from '../../../ui/textos'

const COLUMNAS: readonly Columna[] = ['OM', 'PFA', 'DL', 'TOTAL']

/** El caso de estudio del capítulo 4, calificado con las tablas del propio manual. */
function casoDelManual(): ResultadoConBaremo {
  const { edad, escolaridad, naturales } = DATOS.caso_manual
  const resultado = calificar({ edad, escolaridad, naturales })
  if (resultado.tipo !== 'con-baremo') throw new Error('El caso del manual tiene baremo')
  return resultado
}

/* ---------- De la natural al nivel ---------- */

const EJEMPLO: Variable = 'laberintos_atravesar'

function CaminoDelNumero() {
  const { grupo, areas } = casoDelManual()
  const { sumandos, natural, normalizada, niveles } = areas.OM
  const [nivel] = niveles
  const suyo = sumandos.find(({ variable }) => variable === EJEMPLO)
  const suma = (via: 'codigo' | 'directa') =>
    sumandos.filter((uno) => uno.via === via).reduce((total, { aporta }) => total + (aporta ?? 0), 0)
  if (!suyo?.rango || normalizada?.tipo !== 'exacta' || !nivel) {
    throw new Error('El área orbitomedial del caso del manual se puede calificar entera')
  }
  const banda = DATOS.clasificacion_totales.find((una) => una.nivel === nivel)!
  const codigos = sumandos.filter(({ via }) => via === 'codigo').length
  const pasos: { hacer: string; valor: string; clase: string; explica: string }[] = [
    {
      hacer: 'Anotas',
      valor: `${suyo.natural}`,
      clase: 'cifra-anotada',
      explica: `${VARIABLES[EJEMPLO].rotulo}: la puntuación natural, tal como salió.`,
    },
    {
      hacer: 'Codificas',
      valor: `${suyo.codigo}`,
      clase: 'recuadro',
      explica: `En la tabla ${tablaA(grupo.id)}, «${escribirRango(suyo.rango)}» es código ${suyo.codigo}.`,
    },
    {
      hacer: 'Sumas el área',
      valor: `${natural}`,
      clase: 'recuadro',
      explica: `${codigos} códigos que suman ${suma('codigo')}, más ${suma('directa')} aciertos de Stroop.`,
    },
    {
      hacer: 'Normalizas',
      valor: `${normalizada.valor}`,
      clase: 'recuadro',
      explica: `En la tabla ${tablaB(grupo.id, 'OM')}, a ${natural} le corresponde ${normalizada.valor}.`,
    },
    {
      hacer: 'Clasificas',
      valor: nivel,
      clase: 'recuadro',
      explica: `De ${banda.min} a ${banda.max} es ${nivel.toLowerCase()}.`,
    },
  ]
  return (
    <ol className="cinco-pasos">
      {pasos.map(({ hacer, valor, clase, explica }) => (
        <li key={hacer}>
          <h2>{hacer}</h2>
          <p>
            <span className={clase}>{valor}</span>
          </p>
          <p className="nota">
            <SinPartir>{explica}</SinPartir>
          </p>
        </li>
      ))}
    </ol>
  )
}

/* ---------- La misma distancia en dos escalas ---------- */

/** Desviaciones estándar que caben a cada lado de la media. */
const ALCANCE = 3.4
const DESVIACIONES = [-3, -2, -1, 0, 1, 2, 3] as const

const enRegla = (z: number) => `${((z + ALCANCE) / (2 * ALCANCE)) * 100}%`

const REGLAS = [
  {
    nombre: 'Totales: media 100, desviación 15',
    media: 100,
    de: 15,
    bandas: DATOS.clasificacion_totales,
  },
  { nombre: 'Perfil: media 10, desviación 3', media: 10, de: 3, bandas: DATOS.clasificacion_perfil },
]

/** Donde acaba cada nivel, a medio punto entre un valor y el siguiente. */
function tramos({ media, de, bandas }: (typeof REGLAS)[number]) {
  const enZ = (valor: number) => (valor - media) / de
  return [...bandas].reverse().map(({ nivel, min, max }, i, todas) => ({
    nivel,
    desde: i === 0 ? -ALCANCE : enZ(min! - 0.5),
    hasta: i === todas.length - 1 ? ALCANCE : enZ(max! + 0.5),
  }))
}

function DosReglas() {
  return (
    <div className="dos-reglas">
      {REGLAS.map((regla) => (
        <div key={regla.nombre}>
          <p className="menor">
            <strong>{regla.nombre}</strong>
          </p>
          <div className="regla" aria-hidden="true">
            {tramos(regla).map(({ nivel, desde, hasta }) => (
              <span
                key={nivel}
                className="tramo-de-nivel"
                data-nivel={nivel}
                style={{ left: enRegla(desde), width: `calc(${enRegla(hasta)} - ${enRegla(desde)})` }}
              >
                {conMayuscula(nivel.replace('Alteración ', ''))}
              </span>
            ))}
            {DESVIACIONES.map((z) => (
              <span key={z} className="cifra-de-regla" style={{ left: enRegla(z) }}>
                {regla.media + z * regla.de}
              </span>
            ))}
          </div>
        </div>
      ))}
      <div className="regla regla-de-distancia" aria-hidden="true">
        {DESVIACIONES.map((z) => (
          <span key={z} className="cifra-de-regla" style={{ left: enRegla(z) }}>
            {z === 0 ? 'media' : `${z > 0 ? '+' : '−'}${Math.abs(z)}`}
          </span>
        ))}
      </div>
      <p className="nota">Abajo, desviaciones estándar por debajo y por encima de la media.</p>
      <table className="solo-lector">
        <caption>La misma distancia en las dos escalas</caption>
        <thead>
          <tr>
            <th scope="col">Desviaciones estándar</th>
            <th scope="col">Totales</th>
            <th scope="col">Perfil</th>
          </tr>
        </thead>
        <tbody>
          {DESVIACIONES.map((z) => (
            <tr key={z}>
              <th scope="row">{escribirNumero(z)}</th>
              {REGLAS.map(({ nombre, media, de }) => (
                <td key={nombre}>{media + z * de}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

/* ---------- Cuánto mueve un punto natural ---------- */

const SENSIBILIDADES = DATOS.grupos.map((grupo) => ({
  grupo,
  valores: COLUMNAS.map((columna) => ({ columna, valor: sensibilidad(grupo, columna) })),
}))

const LA_MAYOR = Math.max(...SENSIBILIDADES.flatMap(({ valores }) => valores.map(({ valor }) => valor)))

function Sensibilidad() {
  return (
    <table className="tabla-sensibilidad">
      <thead>
        <tr>
          <th scope="col">Grupo</th>
          {COLUMNAS.map((columna) => (
            <th key={columna} scope="col">
              {columna === 'TOTAL' ? 'Total' : NOMBRE_COLUMNA[columna]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {SENSIBILIDADES.map(({ grupo, valores }) => (
          <tr key={grupo.id}>
            <th scope="row">{describirGrupo(grupo)}</th>
            {valores.map(({ columna, valor }) => (
              <td key={columna}>
                <span className="cifra-con-barra">
                  {valor.toFixed(1)}
                  <i aria-hidden="true" style={{ width: `${(valor / LA_MAYOR) * 100}%` }} />
                </span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

/* ---------- Lo impreso y lo correcto ---------- */

function CasoDelManual() {
  const { impreso_en_manual: impreso } = DATOS.caso_manual
  const { areas, total } = casoDelManual()
  const correcto = { ...areas, TOTAL: total }
  return (
    <table className="tabla-del-caso">
      <thead>
        <tr>
          <th scope="col">Área</th>
          <th scope="col">Impreso</th>
          <th scope="col">Con sus tablas</th>
          <th scope="col">Nivel</th>
        </tr>
      </thead>
      <tbody>
        {COLUMNAS.map((columna) => {
          const { natural, normalizada, niveles } = correcto[columna]
          const valor = normalizada?.tipo === 'exacta' ? normalizada.valor : null
          const cambia =
            impreso.natural[columna] !== natural || impreso.normalizada[columna] !== valor
          return (
            <tr key={columna}>
              <th scope="row">{NOMBRE_COLUMNA[columna]}</th>
              <td className="sin-partir">
                {impreso.natural[columna]} → {impreso.normalizada[columna]}
              </td>
              <td className="sin-partir">
                {cambia ? (
                  <strong className="rotulo-errata">
                    {natural} → {valor}
                  </strong>
                ) : (
                  `${natural} → ${valor}`
                )}
              </td>
              <td>{niveles.join(' o ')}</td>
            </tr>
          )
        })}
      </tbody>
    </table>
  )
}

export const FIGURAS_DE_NUMEROS = {
  'camino-del-numero': CaminoDelNumero,
  'dos-reglas': DosReglas,
  sensibilidad: Sensibilidad,
  'caso-del-manual': CasoDelManual,
}
