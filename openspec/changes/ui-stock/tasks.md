# Tasks

## 1. Modelos del contrato v2

- [x] 1.1 Agregar `stock: number` a `Producto` y actualizar los fixtures de `Producto` en los tests existentes; verificar con `npm run build` sin errores de TS
- [x] 1.2 Crear `MovimientoStock` (`TipoMovimientoStock = 'INGRESO' | 'CONSUMO'`) e `IngresoStockRequest` en `core/models` y exportarlos desde `index.ts`; verificar que compilan

## 2. StockService

- [x] 2.1 Implementar `StockService` con `cargar()` (`GET /api/stock`), señales `productos`/`cargando`/`error`, `bebidas`/`comidas` computadas; verificar con tests de `provideHttpClientTesting` (carga, error)
- [x] 2.2 Implementar `reponer(id, cantidad)` (`POST /api/stock/{id}/ingreso`) que reemplaza el producto con la respuesta y expone `errorIngreso`/`ingresandoId`; verificar con tests de éxito y de `400` con `message`
- [x] 2.3 Implementar `movimientos(id)` (`GET /api/stock/{id}/movimientos`) tipado; verificar con un test que respeta el orden devuelto
- [x] 2.4 Agregar la función pura `nivelStock` (umbral `<= 3`) con sus textos; verificar con tests de 0, 3 y 4

## 3. Pantalla de stock

- [x] 3.1 Crear `ReponerStockForm` (cantidad entera >= 1 + Confirmar/Cancelar); verificar con tests de cantidad inválida y emisión
- [x] 3.2 Crear `StockPage` con productos por categoría, nivel en texto + color, estados de carga/vacío/error con Reintentar y reposición inline; verificar con tests del componente
- [x] 3.3 Agregar la ruta lazy `/stock` y la navegación Mesas/Stock con `aria-current`; verificar con tests de rutas y de `App`

## 4. Stock en la carga de comandas

- [x] 4.1 En `AgregarItemForm`, mostrar el stock por opción, deshabilitar productos con `stock: 0` con motivo en texto visible y validar cantidad <= stock; verificar con tests (producto sin stock deshabilitado, cantidad mayor al stock)
- [x] 4.2 En `ComandaPage`, recargar productos al abrir, tras agregar con éxito y tras un rechazo; mostrar el `message` del `409` tal cual; verificar con tests que esperan el GET de refresco y el texto del `409`

## 5. Verificación integral

- [x] 5.1 `npm run build` sin errores ni warnings de TS
- [x] 5.2 `npm test` en verde, incluidos los 75 tests previos
- [x] 5.3 `npm start` sirve la app sin errores; detener el proceso y verificar que el puerto queda libre (verificado en el 4300: el 4200 ya estaba ocupado por un `ng serve` previo ajeno a este change)

## Workflow follow-up

- Archivar el change cuando el backend v2 esté integrado y probado de punta a punta.
