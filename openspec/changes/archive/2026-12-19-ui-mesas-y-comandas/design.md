# Design

## Context

Scaffold de Angular 22 standalone y zoneless (sin `zone.js` en `angular.json`), con routing
habilitado y SCSS, y con `@angular/build:unit-test` (vitest) como runner de tests. No hay
código propio todavía más allá del `App` de bienvenida. Motivación: ver `proposal.md — Why`.
Requisitos observables: ver `specs/`.

Restricciones que condicionan el diseño:

- `API-CONTRACT.md` es la fuente de verdad y no se modifica desde este repo.
- El backend lo escribe otro equipo en paralelo: durante buena parte del desarrollo
  `http://localhost:8080` no responde. El diseño tiene que hacer que eso sea un estado
  visible y no un bloqueo.
- Zoneless: no hay `ChangeDetectorRef` ni `NgZone`; todo lo que cambia la vista pasa por
  señales.
- WCAG AA es obligatorio (AGENTS.md), así que el estado de una mesa no puede depender solo
  del color.

## Goals / Non-Goals

**Goals:**

- Una sola capa de acceso HTTP, tipada exactamente según el contrato, con el estado del
  servidor en señales dentro de los servicios.
- Que cualquier fallo del backend se vea como error con el `message` del backend, sin
  romper la vista ni perder los datos ya cargados.
- Componentes tontos: reciben datos por `input()`, avisan por `output()`, no llaman HTTP.
- Tests unitarios que no necesiten un backend vivo (`provideHttpClientTesting`).

**Non-Goals:**

- Interceptores, reintentos automáticos, caché o store global. Con tres recursos no se
  justifica.
- Optimistic updates. Después de cada mutación se usa la entidad que devuelve el backend.
- Librería de componentes o de estilos. SCSS propio.
- Internacionalización. Todo en español rioplatense, hardcodeado.

## Decisions

### 1. `HttpClient` + señales manuales, no `httpResource`

Cada servicio expone `data`, `loading` y `error` como `Signal` de solo lectura sobre
`signal()` privados, y métodos que devuelven `Observable` para las mutaciones.

*Por qué:* `httpResource` y `resource` resolverían la lectura, pero las mutaciones
(`ocupar`, `liberar`, agregar item, cerrar) devuelven la entidad actualizada y necesitan
encadenar un refresco; con `resource` eso implica `reload()` más manejo de `status`, que es
más indirecto de testear. Con `HttpClient` el test es `expectOne(url)` + `flush(body)`.

*Alternativa descartada:* un `ComandaStore` con `rxjs` y `toSignal`. No aporta sobre tres
servicios `providedIn: 'root'`.

### 2. El estado canónico de mesas vive en `MesasService`

`MesasService` mantiene `mesas: Signal<Mesa[]>`. Toda mutación que devuelve una `Mesa`
actualiza esa lista por `id` con `update()`. `ComandasService` no toca mesas: cuando una
operación de comanda cambia `comandaAbiertaId` (crear o cerrar), la página pide a
`MesasService` que recargue.

*Por qué:* evita dos fuentes de verdad sobre el estado del salón. El costo es un `GET
/api/mesas` extra al crear y al cerrar comanda, que con 6 mesas es irrelevante.

### 3. Mapeo de errores centralizado

Una función pura `mensajeDeError(err: unknown): string` en `core/services/api-error.ts` lee
`HttpErrorResponse.error.message` cuando existe y devuelve un texto genérico con el status
cuando no (status `0` → "no se pudo contactar al servidor"). Los servicios la aplican antes
de escribir su señal `error`, y los componentes muestran el string.

*Por qué:* el requisito de mostrar el `message` de `400`/`409` aparece en los tres
servicios; duplicarlo garantiza que alguno quede con texto genérico. Una función pura se
testea sola, sin `TestBed`.

*Alternativa descartada:* un `HttpInterceptor` de errores. No puede decidir qué se le
muestra al usuario ni a qué pantalla pertenece el error.

### 4. Routing: grilla como shell, comanda como ruta hija diferida

```
''                        → redirect a 'mesas'
'mesas'                   → MesasPage (lazy)
'mesas/:mesaId/comanda'   → ComandaPage (lazy, hija de MesasPage)
```

`MesasPage` tiene la grilla y un `<router-outlet>` en un panel lateral. En pantallas
angostas el panel se apila debajo de la grilla.

*Por qué:* cumple la "pantalla única" de AGENTS.md (la grilla nunca desaparece) y a la vez
deja la mesa seleccionada en la URL, lo que hace la comanda recargable y enlazable, y
permite el `loadComponent` diferido que pide la guía de Angular.

*Alternativa descartada:* un modal con la comanda y un `signal` de mesa seleccionada. Pierde
la URL y obliga a manejar foco de diálogo a mano.

### 5. Un solo pedido por acción de carga, sin fusionar en el cliente

`ComandaPage` resuelve qué mostrar así: si la mesa tiene `comandaAbiertaId`, hace
`GET /api/comandas/{id}`; si no, no pide nada y muestra el estado "sin comanda". Al agregar
el primer producto hace `POST /api/comandas`; con comanda abierta, `POST
/api/comandas/{id}/items`. En ambos casos pinta la `Comanda` devuelta.

*Por qué:* el contrato ya devuelve la comanda completa con su `total` en cada mutación, así
que no hace falta ni recargar ni recalcular. El `total` nunca se deriva en el front
(requisito de `carga-comandas`).

### 6. Estado accesible de la mesa: texto + color + `aria`

Cada tarjeta es un `<li>` con un encabezado "Mesa N", un badge con el texto "Libre" u
"Ocupada", y las acciones como `<button>` con `aria-label` que incluye el número de mesa.
El color del badge cumple contraste AA contra su fondo y el estado siempre está escrito.
El indicador de carga usa `role="status"` y los errores `role="alert"`.

*Por qué:* el requisito pide que el estado se perciba sin color. El texto del badge es la
fuente primaria; el color es refuerzo.

### 7. Entornos

`src/environments/environment.ts` (producción) y `environment.development.ts`, ambos con
`apiBaseUrl: 'http://localhost:8080'`, más `fileReplacements` en la configuración
`development` de `angular.json`. Los servicios leen `environment.apiBaseUrl`.

*Por qué:* es el mecanismo estándar del builder y evita la URL literal en los servicios.
Hoy ambos entornos apuntan al mismo host porque no hay deploy; el archivo separado existe
para que cambiarlo no toque código.

### 8. Tests

- Servicios: `TestBed` con `provideHttpClient()` + `provideHttpClientTesting()`,
  verificando método, URL, body y el mapeo de `400`/`409`.
- `mensajeDeError`: test unitario puro.
- Componentes de presentación (`MesaCard`, `ComandaDetalle`): render con `input()` fijos y
  aserciones sobre el texto visible y los `aria-label`.
- `ng test` se configura con `watch: false` para que `npm test` termine en CI.

## Risks / Trade-offs

- **El backend no existe mientras se desarrolla** → todo se tipa contra el contrato y se
  verifica con `HttpTestingController`; la UI se prueba en los tres estados (cargando,
  error, datos). La primera corrida contra el backend real puede revelar diferencias de
  serialización que no se pueden anticipar desde acá.
- **Recargar todas las mesas tras cada mutación de comanda** → un `GET` de más por acción.
  Aceptado: 6 mesas, y evita que `comandaAbiertaId` quede desactualizado y la mesa no se
  pueda liberar.
- **Sin optimistic updates, cada acción tiene latencia visible** → los botones se
  deshabilitan mientras la acción está en curso, con un texto de progreso, así no hay doble
  envío.
- **`estado` y `comandaAbiertaId` pueden contradecirse si el backend los emite
  inconsistentes** (por ejemplo `LIBRE` con comanda abierta) → la UI se guía por los campos
  tal como vienen y deshabilita liberar ante `comandaAbiertaId` no nulo, que es el criterio
  más conservador.
- **Dos pestañas abiertas se pisan** → no hay tiempo real; ante `409` se muestra el
  `message` del backend y se recarga la grilla, que es la recuperación esperada.

## Migration Plan

No aplica: no hay usuarios ni datos previos. El despliegue es `npm run build` y servir
`dist/`. El rollback es volver al commit anterior.
