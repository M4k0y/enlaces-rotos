# enlaces-rotos

Busca enlaces rotos en archivos Markdown y HTML, y hace fallar tu CI si encuentra alguno. Sin dependencias, Node 18 o superior.

## En 30 segundos

```
npx --yes github:M4k0y/enlaces-rotos .
```

Salida (ejemplo):

```
Comprobados: 10 · rotos: 1
✕ https://no-existe.invalid/nada  (el dominio no existe)
    docs/guia.md:5
```

Opciones:

- `--ignorar=linkedin.com,twitter.com` no comprueba esos dominios ni sus subdominios (útil con sitios que bloquean bots).
- `--json` para leer el resultado desde otro programa.

## Como GitHub Action

```yaml
name: Enlaces
on: [push, pull_request]
jobs:
  enlaces:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: M4k0y/enlaces-rotos@v1
        with:
          ruta: docs              # opcional, por defecto "."
          ignorar: linkedin.com   # opcional
```

Dentro de Actions, cada enlace roto sale además como anotación con archivo y línea en el resumen de la ejecución (y en la pull request cuando esa línea forma parte del cambio).

## Qué hace y qué no

- Revisa carpetas enteras (`.md`, `.markdown`, `.html`, `.htm`), ignorando `node_modules` y carpetas ocultas.
- Solo enlaces `http(s)`: no comprueba enlaces relativos, anclas (`#seccion`) ni `mailto:`.
- Prueba con HEAD y, si el servidor lo rechaza (403, 405, 501), repite con GET.
- Máximo 10 s por enlace y 6 comprobaciones a la vez.
- No ejecuta el JavaScript de las páginas. Algunos sitios devuelven error a cualquier cliente automático: para esos, `--ignorar`.
- Código de salida: 0 sin rotos, 1 con rotos, 2 si la ruta no existe.

Tests: `npm test`. Licencia: MIT.
