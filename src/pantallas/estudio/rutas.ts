import { subpruebaDeRegla, type IdRegla } from '../../contenido/reglas'
import { PRACTICAS } from '../../practica'

/** La mesa se repite entera; las demás reglas, en los momentos en que aparecen. */
export function rutaDeRepaso(regla: IdRegla): string {
  const subprueba = subpruebaDeRegla(regla)
  return PRACTICAS[subprueba].mesa.regla === regla
    ? `/practicar/${subprueba}/mesa`
    : `/practicar/repaso?regla=${regla}`
}
