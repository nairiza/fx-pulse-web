# FxPulse Web

Conversor de divisas en tiempo real con interfaz *glassmorphic*, caché local de respaldo automático, validación defensiva y capa interna de integridad **SHA-256** (sin exponer hashes en la UI).

## Características

- **Tasas en tiempo real:** consulta tipos de cambio actuales vía `fetch` con *timeout* defensivo y validación estricta de respuesta.
- **Respaldo automático:** si falla la red o la API, utiliza el último paquete de tasas guardado en `localStorage`.
- **Integridad interna SHA-256:** el caché local, el historial y los archivos JSON exportados se sellan y verifican internamente con Web Crypto API; si un registro guardado es alterado, se descarta automáticamente.
- **Validación defensiva:** rechaza montos vacíos, negativos, infinitos, excesivos o divisas no soportadas.

## Estructura del proyecto

- `index.html`: interfaz principal limpia.
- `css/styles.css`: diseño *glassmorphic* y layout responsivo.
- `js/currencies.js`: catálogo de divisas soportadas.
- `js/validator.js`: validación defensiva de entradas y respuestas de API.
- `js/api.js`: cliente HTTP con `AbortController`.
- `js/converter.js`: cálculo de tasas cruzadas y formateo monetario.
- `js/integrity.js`: capa interna de sellado y verificación SHA-256.
- `js/cache.js` y `js/history.js`: persistencia local verificada.
- `js/exporter.js`: descarga de historial en JSON sellado.
- `js/app.js`: controlador de interfaz y eventos.
- `tests/`: pruebas unitarias y de integridad en Node.js.

## Uso local

Levanta un servidor local simple desde la carpeta del proyecto:

```powershell
python -m http.server 8080
```

Luego abre `http://localhost:8080` en tu navegador.

## Pruebas

Requiere Node.js 18+:

```powershell
node tests/converter.test.mjs
node tests/integrity.test.mjs
```

## Novedades v1.1.0

- Montos rápidos (`10`, `50`, `100`, `500`, `1000`).
- Tasa inversa automática y tabla de referencia rápida.
- Atajo de teclado `Alt+S` para intercambiar monedas.
