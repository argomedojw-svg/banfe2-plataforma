// Activa la revisión automática antes de cada push. npm lo ejecuta tras `npm install`.
import { spawnSync } from 'node:child_process'

// Donde no hay repositorio git (por ejemplo, al compilar en Vercel) no hay nada que activar.
spawnSync('git', ['config', 'core.hooksPath', '.githooks'], { stdio: 'ignore' })
