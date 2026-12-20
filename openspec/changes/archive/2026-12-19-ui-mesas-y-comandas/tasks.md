# Tasks

## 1. Base del proyecto

- [x] 1.1 Crear `src/environments/environment.ts` y `environment.development.ts` con `apiBaseUrl`, y agregar el `fileReplacements` en la configuración `development` de `angular.json`; verificar que `npm run build` y `npm run build -- --configuration development` compilan.
- [x] 1.2 Agregar `provideHttpClient()` en `src/app/app.config.ts`; verificar que un servicio con `inject(HttpClient)` se instancia en un test de `TestBed` sin error de provider.
- [x] 1.3 Configurar el target `test` de `angular.json` con `watch: false`; verificar que `npm test` corre headless y termina solo.
- [x] 1.4 Reemplazar el placeholder del scaffold (`app.html`, `app.scss`, `app.spec.ts`) por un shell con `<router-outlet />` y estilos base en `src/styles.scss`; verificar que `npm test` pasa con el spec actualizado.

## 2. Modelos y contrato

- [x] 2.1 Crear `core/models/` con `Mesa`, `EstadoMesa`, `Producto`, `CategoriaProducto`, `Comanda`, `EstadoComanda`, `ComandaItem` y `ApiError`, copiando nombres y tipos de `API-CONTRACT.md`; verificar con `npm run build` (sin `any` y sin campos fuera del contrato).
- [x] 2.2 Implementar `core/services/api-error.ts` con `mensajeDeError()` y sus tests: `message` del body para `400`/`409`, texto genérico con status cuando no hay `message`, y mensaje de "no se pudo contactar al servidor" para status `0`; verificar con `npm test`.

## 3. Servicios HTTP

- [x] 3.1 Implementar `core/services/mesas.ts` (`MesasService`): señales `mesas`/`cargando`/`error`, `cargarMesas()`, `ocupar(id, comensales)`, `liberar(id)` y actualización de la mesa por `id` en la señal; URL desde `environment`.
- [x] 3.2 Tests de `MesasService` con `provideHttpClientTesting`: `GET /api/mesas`, body `{ comensales }` en `ocupar`, `409` en `ocupar` y en `liberar` mostrando el `message`, y que un error no vacía la lista ya cargada; verificar con `npm test`.
- [x] 3.3 Implementar `core/services/productos.ts` (`ProductosService`) con `cargarProductos()` y señales de productos, carga y error, más sus tests de `GET /api/productos` y de error; verificar con `npm test`.
- [x] 3.4 Implementar `core/services/comandas.ts` (`ComandasService`): `obtener(id)`, `crear(mesaId, items)`, `agregarItem(comandaId, productoId, cantidad)`, `cerrar(id)` y señales de comanda, carga y error, más tests de cada ruta, del body enviado y del mapeo de `400`/`404`/`409`; verificar con `npm test`.

## 4. Vista de mesas

- [x] 4.1 Crear `features/mesas/mesa-card.ts` (presentacional): `input()` de `Mesa`, badge con el texto "Libre"/"Ocupada", capacidad y comensales, `output()` de ocupar, liberar y ver comanda, y liberar deshabilitado con explicación cuando `comandaAbiertaId` no es `null`.
- [x] 4.2 Tests de `MesaCard`: el estado aparece como texto, los `aria-label` de los botones incluyen el número de mesa, y el botón de liberar está deshabilitado con comanda abierta; verificar con `npm test`.
- [x] 4.3 Crear `features/mesas/mesas-page.ts`: grilla como lista, estados de carga (`role="status"`), error (`role="alert"` con reintento) y lista vacía, y `<router-outlet>` en el panel lateral; registrar las rutas en `app.routes.ts` con `loadComponent`.
- [x] 4.4 Tests de `MesasPage`: muestra el indicador de carga, muestra el mensaje de error con la acción de reintentar cuando falla el `GET`, y renderiza una tarjeta por mesa; verificar con `npm test`.

## 5. Ocupar y liberar

- [x] 5.1 Crear `features/mesas/ocupar-mesa-form.ts` con reactive forms: cantidad de comensales entera, mínimo 1 y máximo la capacidad, con mensaje de validación y envío deshabilitado mientras es inválida o mientras la acción está en curso.
- [x] 5.2 Tests del formulario de ocupar: con capacidad 4 y valor 6 muestra el mensaje y no emite; con valor 0 no emite; con valor válido emite la cantidad; verificar con `npm test`.
- [x] 5.3 Conectar ocupar y liberar en `MesasPage` al servicio, mostrando el `message` del backend ante `400`/`409` y recargando la grilla ante `409`; verificar con un test que simula `409` y comprueba el reintento del `GET /api/mesas`.

## 6. Comanda

- [x] 6.1 Crear `features/comanda/comanda-detalle.ts` (presentacional): tabla de items con nombre, precio unitario, cantidad y subtotal, y el `total` tal como viene del backend; estado "sin comanda" cuando no hay ninguna.
- [x] 6.2 Tests de `ComandaDetalle`: renderiza un item por fila con su subtotal, muestra el `total` recibido sin recalcularlo (un `total` que no coincide con la suma se muestra igual), y muestra el estado "sin comanda"; verificar con `npm test`.
- [x] 6.3 Crear `features/comanda/agregar-item-form.ts`: selección de producto del menú por categoría y cantidad mínima 1 con reactive forms, deshabilitado mientras la cantidad es inválida o la comanda está `CERRADA`, más tests de esas tres condiciones; verificar con `npm test`.
- [x] 6.4 Crear `features/comanda/comanda-page.ts`: carga la mesa y sus productos, hace `GET /api/comandas/{id}` solo si la mesa tiene `comandaAbiertaId`, usa `POST /api/comandas` para el primer item y `POST /api/comandas/{id}/items` para los siguientes, y pinta la comanda devuelta.
- [x] 6.5 Implementar el cierre de comanda en `ComandaPage` (`POST /api/comandas/{id}/cerrar`), ocultando agregar y cerrar cuando el estado es `CERRADA` y recargando las mesas después del cierre; verificar con tests que cubren crear, agregar, cerrar y el `409` mostrando el `message`.

## 7. Verificación integral

- [x] 7.1 Ejecutar `npm run build` y confirmar que no hay errores ni warnings de TypeScript ni del compilador de plantillas.
- [x] 7.2 Ejecutar `npm test` en modo headless y confirmar que pasan todos los specs de servicios y componentes.
- [x] 7.3 Levantar `npm start`, abrir `http://localhost:4200` y confirmar que la app sirve, que muestra el estado de error del backend caído sin romperse, y que no hay errores de runtime en consola; frenar el proceso al terminar.
