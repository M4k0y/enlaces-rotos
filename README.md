# enlaces-rotos

Busca enlaces rotos en archivos Markdown y HTML. Sin dependencias, Node 18 o superior.

```
node bin/enlaces-rotos.js README.md
node bin/enlaces-rotos.js ./docs --json
```

- Revisa carpetas enteras (`.md`, `.markdown`, `.html`), ignorando `node_modules` y carpetas ocultas.
- Muestra el archivo y la línea de cada enlace roto.
- Código de salida 1 si hay enlaces rotos (sirve para CI), 0 si todo bien.
- Tiempo máximo de 10 s por enlace y 6 comprobaciones a la vez.

## Úsalo en GitHub Actions

```yaml
name: Enlaces
on: [push, pull_request]
jobs:
  enlaces:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: 22 }
      - run: npx --yes github:M4k0y/enlaces-rotos .
```

Tests: `npm test`. Licencia: MIT.
