import { useEffect, useEffectEvent, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { estudio } from '../../estudio'
import type { Paso } from '../../practica/tipos'
import type { Montaje } from '../estudio/montaje'
import { Carriles } from './Carriles'
import { Escenario } from './Escenario'
import { ReglaDePasos } from './ReglaDePasos'

const VELOCIDADES = [0.5, 1, 2] as const

/** Tiempo para leer un paso. Las cartas de rutina pasan más deprisa. */
function tiempoDeLectura({ hace, anota, razones, dice, clave }: Paso<unknown>): number {
  const literal = [dice ?? []].flat().some(({ clase }) => clase === 'literal')
  const texto = [hace, anota, ...razones.map((razon) => razon.texto)].join(' ')
  const palabras = texto.split(/\s+/).length
  return clave || literal ? 1500 + palabras * 260 : 1000 + palabras * 60
}

/** Las teclas no se tocan si el foco está en algo que ya las usa. */
function esDeOtroControl(destino: EventTarget | null, tecla: string): boolean {
  if (!(destino instanceof HTMLElement)) return false
  if (destino.closest('input, select, textarea, dialog')) return true
  return tecla === ' ' && destino.closest('button, a, summary') !== null
}

export function Demostracion({ montaje }: { montaje: Montaje }) {
  const { subprueba, caso, pasos, dibujar } = montaje
  const [parametros] = useSearchParams()
  const pedido = Number(parametros.get('paso') ?? 1) - 1
  const [indice, setIndice] = useState(pasos[pedido] ? pedido : 0)
  const [reproduciendo, setReproduciendo] = useState(false)
  const [velocidad, setVelocidad] = useState<number>(1)
  const paso = pasos[indice]!
  const ultimo = pasos.length - 1
  const claveSiguiente = pasos.findIndex((uno, i) => i > indice && uno.clave)

  const anotada = useRef(false)
  useEffect(() => {
    if (indice !== ultimo || anotada.current) return
    anotada.current = true
    estudio.anotar({
      id: crypto.randomUUID(),
      subprueba,
      caso: caso.id,
      nivel: 'demostracion',
      fecha: new Date().toISOString(),
      terminado: true,
      reglas: {},
    })
  }, [indice, ultimo, subprueba, caso.id])

  function irA(cual: number) {
    setIndice(Math.min(ultimo, Math.max(0, cual)))
    if (cual >= ultimo) setReproduciendo(false)
  }

  const avanzar = useEffectEvent(() => irA(indice + 1))
  useEffect(() => {
    if (!reproduciendo) return
    const espera = setTimeout(
      avanzar,
      Math.max(tiempoDeLectura(paso) / velocidad, paso.dura ?? 0),
    )
    return () => clearTimeout(espera)
  }, [reproduciendo, paso, velocidad])

  const alTeclear = useEffectEvent((evento: KeyboardEvent) => {
    if (evento.altKey || evento.ctrlKey || evento.metaKey) return
    if (esDeOtroControl(evento.target, evento.key)) return
    if (evento.key === 'ArrowRight') irA(indice + 1)
    else if (evento.key === 'ArrowLeft') irA(indice - 1)
    else if (evento.key === ' ') setReproduciendo(!reproduciendo && indice < ultimo)
    else return
    evento.preventDefault()
  })
  useEffect(() => {
    const escuchar = (evento: KeyboardEvent) => alTeclear(evento)
    window.addEventListener('keydown', escuchar)
    return () => window.removeEventListener('keydown', escuchar)
  }, [])

  return (
    <>
      <Escenario {...paso} {...dibujar({ paso: indice, anotado: 'todo' })}>
        <Carriles paso={paso} callado={reproduciendo} />
        {indice === ultimo && (
          <div className="cierre-de-nivel">
            <p>
              <strong>Terminaste la demostración.</strong> Ahora decide tú, con corrección en cada
              paso.
            </p>
            <Link className="boton boton-principal" to={`/practicar/${subprueba}/${caso.id}/guiada`}>
              Hacer la práctica guiada
            </Link>
          </div>
        )}
      </Escenario>
      <div className="mandos" role="group" aria-label="Reproducción">
        <div className="botones">
          <button
            type="button"
            className="boton"
            disabled={indice === 0}
            onClick={() => irA(indice - 1)}
          >
            Anterior
          </button>
          <button
            type="button"
            className="boton boton-principal boton-reproducir"
            disabled={indice === ultimo && !reproduciendo}
            onClick={() => setReproduciendo(!reproduciendo)}
          >
            {reproduciendo ? 'Pausar' : 'Reproducir'}
          </button>
          <button
            type="button"
            className="boton"
            disabled={indice === ultimo}
            onClick={() => irA(indice + 1)}
          >
            Siguiente
          </button>
          <button
            type="button"
            className="boton boton-discreto"
            disabled={claveSiguiente < 0}
            onClick={() => irA(claveSiguiente)}
          >
            Siguiente momento clave
          </button>
        </div>
        <ReglaDePasos pasos={pasos.map(({ clave }) => clave)} indice={indice}>
          <input
            type="range"
            aria-label="Paso de la demostración"
            aria-valuetext={`Paso ${indice + 1} de ${pasos.length}. ${paso.donde}: ${paso.titulo}`}
            min={0}
            max={ultimo}
            value={indice}
            onChange={(evento) => irA(Number(evento.target.value))}
          />
        </ReglaDePasos>
        <p className="numero menor">
          {indice + 1} de {pasos.length}
        </p>
        <label className="velocidad menor">
          Velocidad{' '}
          <select value={velocidad} onChange={(evento) => setVelocidad(Number(evento.target.value))}>
            {VELOCIDADES.map((una) => (
              <option key={una} value={una}>
                {una}×
              </option>
            ))}
          </select>
        </label>
      </div>
    </>
  )
}
