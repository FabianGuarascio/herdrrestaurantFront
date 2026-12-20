# Proposal

## Why

El backend v2 empieza a controlar stock (sección `# v2 — Stock` de `API-CONTRACT.md`): cada
producto trae `stock`, el stock se descuenta al cargar la comanda y un pedido que lo supera
se rechaza con `409`. Hoy el mozo no ve cuánto queda, no puede reponer y se entera del
faltante recién cuando el backend rechaza el pedido.

## What Changes

- **BREAKING** `Producto` incorpora `stock` (entero >= 0) en todas las respuestas que lo
  devuelven; se agrega el modelo `MovimientoStock` del contrato.
- Nueva pantalla de stock en su propia ruta, enlazada desde la navegación: productos por
  categoría con su stock, destacando en texto y color los que están en 0 y los bajos
  (`stock <= 3`), con estados de carga, vacío y error con reintento.
- Reponer stock desde esa pantalla: cantidad + confirmar contra
  `POST /api/stock/{productoId}/ingreso`, mostrando el `message` de `400`/`404`.
- En la carga de comandas: un producto con `stock: 0` aparece deshabilitado con el motivo en
  texto visible; no se puede pedir más cantidad que el stock disponible (validación previa al
  envío); un `409` de stock insuficiente muestra el `message` del backend tal cual y el stock
  mostrado se refresca después de agregar o de un rechazo.
- El front empieza a consumir las rutas `/api/stock`.

## Capabilities

### New Capabilities
- `gestion-stock`: consulta del stock de los productos por categoría, señalización accesible
  de faltantes y stock bajo, y reposición manual de stock.

### Modified Capabilities
- `carga-comandas`: el menú muestra el stock, deshabilita los productos sin stock con motivo
  visible, valida la cantidad contra el stock disponible, trata el `409` de stock insuficiente
  como un rechazo esperado y refresca el stock tras agregar.
- `comunicacion-api`: se amplía el conjunto de rutas consumidas con `/api/stock` y sus
  subrutas, y `Producto` incorpora `stock`.

## Impact

- `src/app/core/models`: `Producto.stock`, nuevo `MovimientoStock` y body de ingreso.
- `src/app/core/services`: nuevo `StockService`; `ProductosService` se refresca tras agregar
  items.
- `src/app/features/stock` (nuevo), `src/app/features/comanda` (formulario de carga y
  página), `app.routes.ts` y la navegación en `app.html`.
- Fixtures de `Producto` en los tests existentes ganan el campo `stock`; los tests que agregan
  items esperan además el refresco de productos.
- Depende del backend v2; mientras `/api/stock` no responda, la pantalla muestra el estado
  de error con reintento. Sin dependencias nuevas.
