# banfe2-plataforma

Aplicación web privada de estudio, para una sola persona. **No hacer público este repositorio**: contiene o contendrá material con derechos de autor.

- Qué debe hacer: [`docs/especificacion.md`](docs/especificacion.md)
- Cómo se construye: [`docs/plan.md`](docs/plan.md)
- Reglas permanentes y estado: [`CLAUDE.md`](CLAUDE.md)
- Cómo se calcula un resultado: [el caso del manual, paso a paso](docs/caso-del-manual.md)

Para abrirla en tu equipo necesitas Node.js 22.12 o posterior:

```bash
npm install
```

```bash
npm run dev
```

Para comprobar el motor, la teoría, las fichas, los casos de práctica y el almacén:

```bash
npm test
```

Para recorrer la aplicación en un navegador real (en Windows usa Edge):

```bash
npm run recorridos
```

Para preparar la copia local de Windows, que funciona sin internet y sin Node.js, en `paquete/BANFE-2/`:

```bash
npm run paquete
```
