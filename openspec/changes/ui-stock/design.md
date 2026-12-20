# Design

## Context

La v1 tiene `ProductosService` (`GET /api/productos`, cargado una sola vez y cacheado en
signals), `ComandasService` (mutaciones que pisan la comanda con la respuesta) y
`AgregarItemForm` (reactive form con un `<select>` agrupado por categoría). El contrato v2
agrega `stock` a `Producto` y las rutas `/api/stock`. El backend v2 se desarrolla en paralelo:
al momento de implementar, `/api/stock` no responde. Motivación en `proposal.md`; requisitos
en `specs/`.

## Goals / Non-Goals

**Goals:**
- Pantalla de stock lazy-loaded en `/stock`, con navegación entre "Salón" y "Stock".
- Que el stock que ve el mozo venga siempre del backend, nunca de una cuenta local.

**Non-Goals:**
- UI de historial de movimientos: el service expone `GET .../movimientos` tipado, pero en
  esta versión ninguna pantalla lo muestra.
- Filtros `?categoria` y `?soloSinStock`: la pantalla trae todo y agrupa en el cliente.
- Actualización en tiempo real del stock (sin websockets ni polling).

## Decisions

### `StockService` separado de `ProductosService`
La pantalla de stock usa `GET /api/stock` vía un `StockService` nuevo con sus propias señales
(`productos`, `cargando`, `error`, `errorIngreso`, `ingresandoId`). La carga de comandas
sigue usando `GET /api/productos`, que en v2 también trae `stock`.
*Alternativa*: un único service para ambas rutas. Se descartó porque mezcla dos recursos del
contrato y acoplaría los estados de carga/error de dos pantallas.

### Refrescar el stock pidiendo de nuevo, no descontando en el front
Tras un agregado exitoso o un `409`, `ComandaPage` llama a
`ProductosService.recargarProductos()`. Además, al abrir la comanda se recarga el menú (antes
se pedía una sola vez) para que una reposición hecha en la pantalla de stock se vea al volver.
*Alternativa*: restar la cantidad localmente. Se descartó: duplica una regla del backend y
puede divergir si otro mozo consumió stock (análogo a la regla del total).

### Reposición: se reemplaza el producto con la respuesta
`POST .../ingreso` devuelve el `Producto` actualizado; el service reemplaza ese elemento en
su señal por `id`. No se vuelve a pedir la lista completa.

### Productos sin stock en el `<select>`
Se mantiene el `<select>` nativo (accesible por teclado y lector de pantalla). Cada opción
muestra el stock en su texto ("quedan N" o "sin stock"); las opciones con `stock: 0` llevan
`disabled`. Como el texto de un `<option>` no está visible con el select cerrado, debajo se
muestra además una línea "Sin stock: …" con los productos agotados.
*Alternativa*: reemplazar el select por una lista de radios/botones. Más trabajo y cambia la
UI ya testeada sin ganancia clara.

### Validación de cantidad contra stock
Validador a nivel `FormGroup` (`stockInsuficiente`) que compara `cantidad` con el `stock` del
producto elegido. Como `productos` es un `input()` signal, un `effect` re-ejecuta
`updateValueAndValidity()` cuando llega un menú nuevo, para que el validador vea el stock
refrescado.

### Señalización de nivel en la pantalla de stock
Función pura `nivelStock(stock)` → `'SIN_STOCK' | 'BAJO' | 'DISPONIBLE'` (umbral `<= 3`), que
mapea a texto ("Sin stock" / "Stock bajo" / "Disponible") y a una clase de color. Los tokens
de color nuevos (ámbar para bajo) se eligen con contraste AA sobre su fondo.

### Reponer: formulario inline por fila
Cada fila tiene "Reponer"; al pulsarlo se despliega un formulario con cantidad y
"Confirmar"/"Cancelar" en esa misma fila (una fila abierta a la vez). El foco va al campo de
cantidad al abrir. El resultado se anuncia en una región `role="status"`.

## Risks / Trade-offs

- [El backend v2 no está disponible al implementar] → Todo se tipa contra el contrato y se
  prueba con `HttpTestingController`; en runtime la pantalla muestra error con "Reintentar".
- [Recargar productos tras cada agregado suma una petición] → Es un GET chico (6 productos);
  se prioriza no mostrar stock desactualizado.
- [El stock puede cambiar entre la validación del cliente y el POST] → El `409` se muestra
  tal cual y dispara el refresco; es un caso esperado, no un error de la UI.
- [Fixtures de tests v1 sin `stock`] → Se actualizan al agregar el campo requerido; los tests
  de agregado esperan además el GET de refresco.

## Migration Plan

Front y back v2 se despliegan juntos: el front v2 contra un backend v1 no recibiría `stock`
y no podría usar `/api/stock`. Rollback: revertir el commit del front.
