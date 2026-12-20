# Proposal

## Why

El mozo no tiene hoy ninguna herramienta digital: el estado de las mesas y los pedidos se
llevan en papel, lo que provoca mesas que figuran ocupadas sin estarlo y comandas que se
pierden o se cobran mal. El backend del restaurante ya expone el contrato acordado en
`API-CONTRACT.md`, así que ahora es el momento de darle una interfaz al salón.

## What Changes

- Se agrega una **grilla de mesas** como pantalla principal: número, capacidad, estado
  (`LIBRE` / `OCUPADA`) y cantidad de comensales, distinguible de un vistazo sin depender
  solo del color (WCAG AA).
- Se agrega la acción **ocupar mesa**, que pide la cantidad de comensales y la valida
  contra la capacidad antes de enviarla.
- Se agrega la acción **liberar mesa**, disponible solo cuando la mesa no tiene comanda
  abierta.
- Se agrega el **detalle de comanda** de una mesa: items, cantidades, precios unitarios,
  subtotales y total (el total siempre viene del backend).
- Se agrega la **carga de comanda**: elegir un producto del menú con cantidad y agregarlo,
  creando la comanda si la mesa todavía no tiene una abierta.
- Se agrega el **cierre de comanda**.
- Se agrega la capa de acceso a la API (`MesasService`, `ProductosService`,
  `ComandasService`) con estado en signals, URL base por `environments/` y propagación al
  usuario del `message` que devuelve el backend en los errores `400` / `404` / `409`.
- Se reemplaza la pantalla de bienvenida del scaffold de Angular.
- Fuera de alcance: login, roles, permisos, tiempo real, cobro/facturación, edición o
  borrado de items ya cargados, y alta/baja de mesas o productos.

## Capabilities

### New Capabilities

- `vista-mesas`: visualización del estado del salón — grilla de mesas con número,
  capacidad, estado y comensales, distinción accesible libre/ocupada, y estados de carga,
  vacío y error de la vista.
- `ocupacion-mesas`: transiciones de ocupación de una mesa — ocupar con una cantidad de
  comensales validada contra la capacidad, y liberar respetando la existencia de una
  comanda abierta.
- `carga-comandas`: ciclo de vida de la comanda de una mesa desde la UI — ver el detalle
  con items, subtotales y total, elegir productos del menú con cantidad y agregarlos, y
  cerrar la comanda.
- `comunicacion-api`: contrato de acceso al backend desde el front — tipos derivados de
  `API-CONTRACT.md`, URL base configurable por entorno, estado del servidor expuesto en
  signals y traducción de las respuestas de error en mensajes para el usuario.

### Modified Capabilities

<!-- Ninguna: el proyecto no tiene specs previas. -->

## Impact

- **Código**: `src/app/core/models/`, `src/app/core/services/`, `src/app/features/mesas/`,
  `src/app/features/comanda/`, `src/app/shared/`, `src/app/app.routes.ts`,
  `src/app/app.config.ts` (`provideHttpClient()`), `src/app/app.ts` / `app.html` (se quita
  el placeholder del scaffold), `src/styles.scss`.
- **Configuración**: se crean `src/environments/environment.ts` y
  `environment.development.ts` con la URL del backend, más el `fileReplacements` necesario
  en `angular.json`.
- **APIs consumidas**: `GET /api/mesas`, `POST /api/mesas/{id}/ocupar`,
  `POST /api/mesas/{id}/liberar`, `GET /api/productos`, `GET /api/comandas`,
  `GET /api/comandas/{id}`, `POST /api/comandas`, `POST /api/comandas/{id}/items`,
  `POST /api/comandas/{id}/cerrar`.
- **Dependencias**: ninguna nueva en runtime; se usa `@angular/common/http` y
  `@angular/forms` (reactive forms), ya presentes. Los tests usan
  `provideHttpClientTesting`.
- **Sistemas**: depende del backend en `http://localhost:8080` con CORS habilitado para
  `http://localhost:4200`. Mientras el backend no responda, la UI debe mostrar error, no
  datos inventados.
