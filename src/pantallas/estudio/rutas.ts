import { REGLAS, type IdRegla } from '../../contenido/reglas'
import { MESAS } from '../../practica/mesas'

/** La mesa se repite entera; las demás reglas, en los momentos en que aparecen. */
export function rutaDeRepaso(regla: IdRegla): string {
  const { subprueba } = REGLAS[regla]
  return MESAS[subprueba].regla === regla
    ? `/practicar/${subprueba}/mesa`
    : `/practicar/repaso?regla=${regla}`
}
