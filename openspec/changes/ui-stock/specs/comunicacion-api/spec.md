# Spec Delta

## MODIFIED Requirements

### Requirement: Rutas y formas de datos según el contrato

El front SHALL consumir únicamente las rutas definidas en `API-CONTRACT.md` y SHALL usar los
nombres de campo del contrato tal cual, sin renombrarlos ni inventar campos.

#### Scenario: Rutas usadas

- **WHEN** el front lee o modifica datos del restaurante
- **THEN** usa `/api/mesas`, `/api/mesas/{id}/ocupar`, `/api/mesas/{id}/liberar`, `/api/productos`, `/api/comandas`, `/api/comandas/{id}`, `/api/comandas/{id}/items`, `/api/comandas/{id}/cerrar`, `/api/stock`, `/api/stock/{productoId}/ingreso` y `/api/stock/{productoId}/movimientos`
- **AND** no consume ninguna otra ruta del backend

#### Scenario: Montos como número

- **WHEN** se recibe un `precio`, `precioUnitario`, `subtotal` o `total`
- **THEN** se trata como número decimal
- **AND** no se parsea desde string ni se redondea antes de mostrarlo

#### Scenario: Producto con stock

- **WHEN** se recibe un `Producto` desde `/api/productos` o `/api/stock`
- **THEN** su campo `stock` se trata como entero tal como lo devuelve el backend
- **AND** el front no lo descuenta ni lo suma por su cuenta

#### Scenario: Movimientos de stock

- **WHEN** se reciben movimientos de un producto
- **THEN** se usan los campos `id`, `productoId`, `nombreProducto`, `tipo`, `cantidad`, `stockResultante` y `fecha` del contrato
- **AND** se respeta el orden en que los devuelve el backend
