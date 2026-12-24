import { useEffect, useRef, useState, type KeyboardEvent } from 'react'
import { ensayosDeCartas } from '../../../detalle/calcular'
import { conCartas } from '../../../detalle/cambios'
import { conCasilla } from '../../../detalle/casillas'
import { CLASES_DE_ERROR } from '../../../detalle/hojas'
import {
  ACIERTOS_POR_SERIE,
  calificarCartas,
  CARTAS_BASE,
  coincidencias,
  contarCartas,
  LETRAS,
  TARJETAS,
  type ClaseDeError,
  type EnsayoDeCartas,
  type Letra,
} from '../../../motor'
import { explicarClase, NOMBRE_DE_CLASE } from '../../../practica/cartas/guion'
import { marcasDe, NOMBRE_DE_CRITERIO } from '../../../practica/cartas/marcas'
import { enumerar } from '../../../ui/textos'
import { Carta } from '../../estudio/Carta'
import { MatrizDeCartas, type FilaDeRegistro } from '../../estudio/HojaDeCartas'
import { PieDeHoja } from '../../subpruebas/PieDeHoja'
import { Opcion, ParaAnotar, type PropsDeHoja } from './piezas'

/** En qué coincide una carta con la de su montón. La O excluye a las demás. */
function Letras({
  numero,
  iniciales,
  accion,
  alAnotar,
}: {
  numero: number
  iniciales: readonly Letra[]
  accion: string
  alAnotar: (letras: Letra[]) => void
}) {
  const [letras, setLetras] = useState(iniciales)
  const alternar = (letra: Letra) =>
    setLetras((actuales) => {
      if (actuales.includes(letra)) return actuales.filter((una) => una !== letra)
      if (letra === 'O') return ['O']
      return LETRAS.filter((una) => una === letra || (una !== 'O' && actuales.includes(una)))
    })

  /** C, F, N y O marcan sin mover el foco del botón: se anota la serie sin soltar el teclado. */
  function teclear(evento: KeyboardEvent): void {
    const letra = LETRAS.find((una) => una === evento.key.toUpperCase())
    if (!letra || evento.ctrlKey || evento.metaKey || evento.altKey) return
    evento.preventDefault()
    alternar(letra)
  }

  return (
    <div
      className="botones"
      role="group"
      aria-label={`En qué coincide la carta ${numero}`}
      onKeyDown={teclear}
    >
      {LETRAS.map((letra) => (
        <Opcion key={letra} elegida={letras.includes(letra)} alElegir={() => alternar(letra)}>
          <b>{letra}</b> {NOMBRE_DE_CRITERIO[letra].toLowerCase()}
        </Opcion>
      ))}
      <button
        type="button"
        className="boton boton-chico boton-principal"
        aria-disabled={letras.length === 0}
        onClick={() => {
          if (letras.length === 0) return
          alAnotar([...letras])
          setLetras([])
        }}
      >
        {accion}
      </button>
    </div>
  )
}

/** Si las tarjetas están en su orden, basta con decir en qué montón la puso. */
const Montones = ({ numero, alAnotar }: { numero: number; alAnotar: (letras: Letra[]) => void }) => (
  <div className="montones-de-carta" role="group" aria-label={`Montón de la carta ${numero}`}>
    <Carta carta={TARJETAS[numero - 1]!} />
    <span className="menor">va con</span>
    {CARTAS_BASE.map((base) => (
      <button
        key={base.numero}
        type="button"
        onClick={() => alAnotar(coincidencias(TARJETAS[numero - 1]!, base))}
      >
        <Carta carta={base} />
      </button>
    ))}
  </div>
)

/** Las clases en que cabe un error, con su razón. Se puede elegir cualquiera de las cuatro. */
function Clase({
  ensayo,
  elegida,
  alElegir,
}: {
  ensayo: EnsayoDeCartas
  elegida: ClaseDeError | undefined
  alElegir: (clase: ClaseDeError | null) => void
}) {
  const { numero, clases } = ensayo
  const propuesta = clases.length === 1 ? clases[0]!.clase : null
  const actual = elegida ?? propuesta
  return (
    <div
      className={`decision ${actual ? '' : 'decision-pendiente'}`}
      role="group"
      aria-label={`Clase de error de la carta ${numero}`}
    >
      <p>
        <strong>
          Carta {numero}: {propuesta ? 'una clase propuesta.' : 'caben varias clases.'}
        </strong>{' '}
        {!propuesta && 'El manual pide elegir una y no dice cuál.'}
      </p>
      <ul className="razones">
        {clases.map((una) => (
          <li key={una.clase}>
            <strong>{NOMBRE_DE_CLASE[una.clase]}.</strong> {explicarClase(ensayo, una)}
          </li>
        ))}
      </ul>
      <div className="botones">
        {CLASES_DE_ERROR.map((clase) => (
          <Opcion
            key={clase}
            elegida={clase === actual}
            alElegir={() => alElegir(clase === elegida || clase === propuesta ? null : clase)}
          >
            {NOMBRE_DE_CLASE[clase]}
          </Opcion>
        ))}
      </div>
    </div>
  )
}

/** Sin criterio, lo que coincide solo se señala: no se sabe si acertó. */
const marcar = ({ letras, criterio, abreSerie }: EnsayoDeCartas): FilaDeRegistro['marcas'] =>
  criterio === null
    ? { circulo: null, signos: Object.fromEntries(letras.map((letra) => [letra, 'subrayado'])) }
    : marcasDe(letras, criterio, abreSerie).marcas

export function Cartas({ hoja, alAnotar }: PropsDeHoja<'cartas'>) {
  const { anotadas, clases, trasLaSexta } = hoja
  const [marcada, setMarcada] = useState<number | null>(null)
  const [porMonton, setPorMonton] = useState(false)
  const editor = useRef<HTMLDivElement>(null)
  // Al elegir una fila se va al editor: así se corrige sin buscarlo.
  useEffect(() => {
    if (marcada !== null) editor.current?.focus()
  }, [marcada])

  const { ensayos, sinCriterio } = ensayosDeCartas(hoja)
  const { errores, porDecidir } = contarCartas(ensayos, clases)
  const elegida = marcada !== null && marcada <= anotadas.length ? marcada : null
  const numero = elegida ?? anotadas.length + 1
  const conUnaMas = (criterio: typeof trasLaSexta) =>
    calificarCartas([...anotadas, ['O']], criterio).at(-1)!
  const { criterio, abreSerie } = elegida === null ? conUnaMas(trasLaSexta) : ensayos[elegida - 1]!
  const completas = conUnaMas(null).criterio === null
  const abre = ensayos.findLastIndex((una) => una.abreSerie)
  const aciertos = abreSerie
    ? 0
    : ensayos.slice(abre).filter(({ acierto }) => acierto !== null).length
  const quedan = elegida !== null || anotadas.length < TARJETAS.length

  const filas = ensayos.map((ensayo): FilaDeRegistro => {
    const [unica, ...otras] = ensayo.clases
    const propuesta = otras.length === 0 ? unica?.clase : undefined
    return {
      marcas: marcar(ensayo),
      acierto: ensayo.acierto,
      clase: ensayo.tachadas.length === 0 ? null : (clases[ensayo.numero as 1] ?? propuesta ?? null),
    }
  })

  function anotar(letras: Letra[]): void {
    const nuevas =
      elegida === null
        ? [...anotadas, letras]
        : anotadas.map((una, i) => (i === elegida - 1 ? letras : una))
    alAnotar(conCartas(hoja, nuevas))
    setMarcada(null)
  }

  const conClase = (cual: number) => (
    <Clase
      key={cual}
      ensayo={ensayos[cual - 1]!}
      elegida={clases[cual as 1]}
      alElegir={(clase) =>
        alAnotar({ ...hoja, clases: conCasilla(clases, cual as 1, clase) })
      }
    />
  )
  const esError = elegida !== null && ensayos[elegida - 1]!.tachadas.length > 0

  return (
    <div className="hoja-cartas">
      <ParaAnotar>
        <div className="editor-de-cartas" ref={editor} tabIndex={-1}>
          <p>
            {quedan ? (
              <>
                <strong>
                  {elegida === null ? 'Carta' : 'Corriges la carta'} {numero}
                </strong>
                {criterio && <> · Criterio: {NOMBRE_DE_CRITERIO[criterio].toLowerCase()}</>}
                {elegida === null && criterio && ` · ${aciertos} de ${ACIERTOS_POR_SERIE} aciertos`}
              </>
            ) : (
              <strong>Van las 64 cartas.</strong>
            )}
          </p>
          {elegida === null && abreSerie && numero > 1 && criterio && quedan && (
            <p className="cambia-el-criterio" role="status">
              Completó diez aciertos: cambia el criterio. Ahora es{' '}
              <strong>{NOMBRE_DE_CRITERIO[criterio].toLowerCase()}</strong>.
            </p>
          )}
          {quedan &&
            (porMonton ? (
              <Montones numero={numero} alAnotar={anotar} />
            ) : (
              <Letras
                key={elegida ?? 'nueva'}
                numero={numero}
                iniciales={elegida === null ? [] : anotadas[elegida - 1]!}
                accion={elegida === null ? 'Anotar' : 'Corregir'}
                alAnotar={anotar}
              />
            ))}
          {elegida !== null && (
            <>
              {esError && !porDecidir.includes(elegida) && conClase(elegida)}
              <div className="botones">
                <button
                  type="button"
                  className="boton boton-discreto"
                  onClick={() => {
                    alAnotar(conCartas(hoja, anotadas.filter((_, i) => i !== elegida - 1)))
                    setMarcada(null)
                  }}
                >
                  Quitar esta carta
                </button>
                <button
                  type="button"
                  className="boton boton-discreto"
                  onClick={() => setMarcada(null)}
                >
                  Dejarla como está
                </button>
              </div>
            </>
          )}
          <label className="casilla-de-marcar">
            <input
              type="checkbox"
              checked={porMonton}
              onChange={({ target }) => setPorMonton(target.checked)}
            />
            <span className="menor">
              Elegir el montón y que la aplicación diga en qué coincide. Solo sirve si tus 64
              tarjetas van en el orden del archivo MP100-6.
            </span>
          </label>
        </div>
      </ParaAnotar>
      {completas && (
        <div
          className={`decision ${trasLaSexta ? '' : 'decision-pendiente'}`}
          role="group"
          aria-label="Criterio tras las seis categorías"
        >
          <p>
            <strong>Completó las seis categorías.</strong> El manual no indica qué criterio sigue:
            elige el que usaste.
          </p>
          <div className="botones">
            {(['C', 'F', 'N'] as const).map((letra) => (
              <Opcion
                key={letra}
                elegida={letra === trasLaSexta}
                alElegir={() =>
                  alAnotar({ ...hoja, trasLaSexta: letra === trasLaSexta ? null : letra })
                }
              >
                {NOMBRE_DE_CRITERIO[letra]}
              </Opcion>
            ))}
          </div>
        </div>
      )}
      {!sinCriterio && porDecidir.map(conClase)}
      <MatrizDeCartas filas={filas} actual={elegida ?? undefined} alElegir={setMarcada} />
      <PieDeHoja
        casillas={[['errores', 'Errores que no son de otra clase']]}
        totales={anotadas.length === 0 || porDecidir.length > 0 ? {} : { errores }}
      />
      <p className="nota">
        C color, F forma, N número, O otro. {enumerar(['E error', 'P perseveración', 'PD diferida', 'M mantenimiento'])}:
        estas siglas son de la aplicación. Para corregir una carta, pulsa su número.
      </p>
    </div>
  )
}
