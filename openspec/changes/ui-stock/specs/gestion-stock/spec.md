# Spec Delta

## Purpose

Permitirle al mozo ver cuántas unidades quedan de cada producto, detectar de un vistazo los
faltantes y el stock bajo, y reponer stock manualmente cuando llega mercadería.

## ADDED Requirements

### Requirement: Pantalla de stock propia

La UI SHALL ofrecer una pantalla de stock en su propia ruta, accesible desde la navegación
principal, que liste los productos que devuelve el backend con su stock.

#### Scenario: Se llega a la pantalla desde la navegación

- **WHEN** el mozo elige "Stock" en la navegación principal
- **THEN** se abre la pantalla de stock en su propia ruta
- **AND** el enlace activo queda indicado como página actual para tecnologías asistivas

#### Scenario: Se listan los productos con su stock

- **WHEN** se abre la pantalla y el backend responde `200` con los productos
- **THEN** se muestra cada producto con su nombre y su `stock` tal como lo devolvió el backend

### Requirement: Productos agrupados por categoría

La pantalla de stock SHALL mostrar los productos separados por categoría (`BEBIDA` /
`COMIDA`), cada grupo con un encabezado que lo identifique.

#### Scenario: Bebidas y comidas separadas

- **WHEN** el backend devuelve bebidas y comidas
- **THEN** las bebidas aparecen bajo un encabezado "Bebidas" y las comidas bajo "Comidas"

#### Scenario: Categoría sin productos

- **WHEN** el backend no devuelve ningún producto de una categoría
- **THEN** ese grupo no se muestra vacío sin explicación

### Requirement: Nivel de stock señalizado en texto

Cada producto SHALL mostrar su nivel de stock como texto: "Sin stock" cuando `stock` es 0,
"Stock bajo" cuando `stock` es 1 a 3, y "Disponible" en otro caso. El color SHALL ser solo un
refuerzo y el texto SHALL cumplir contraste WCAG AA.

#### Scenario: Producto sin stock

- **WHEN** un producto tiene `stock` igual a `0`
- **THEN** su fila muestra el texto "Sin stock"
- **AND** se distingue visualmente de los productos disponibles

#### Scenario: Producto con stock bajo

- **WHEN** un producto tiene `stock` igual a `3`
- **THEN** su fila muestra el texto "Stock bajo"

#### Scenario: Producto con stock suficiente

- **WHEN** un producto tiene `stock` igual a `4`
- **THEN** su fila muestra el texto "Disponible"

### Requirement: Estados de carga, vacío y error de la pantalla de stock

La pantalla SHALL indicar la carga en curso, SHALL explicar cuando no hay productos, y SHALL
mostrar el error con una acción de reintento cuando la petición falla, sin inventar datos.

#### Scenario: Carga en curso

- **WHEN** la petición de stock está en curso
- **THEN** se muestra un indicador de carga accesible

#### Scenario: Lista vacía

- **WHEN** el backend responde `200` con una lista vacía
- **THEN** se muestra un mensaje de que no hay productos cargados

#### Scenario: El backend no responde

- **WHEN** la petición de stock falla
- **THEN** se muestra el mensaje de error
- **AND** se ofrece "Reintentar", que vuelve a pedir el stock
- **AND** no se muestran productos de ejemplo

### Requirement: Reponer stock de un producto

El mozo SHALL poder indicar una cantidad entera de al menos 1 para un producto y confirmarla;
la UI SHALL enviarla como ingreso y mostrar el stock que devuelve el backend.

#### Scenario: Reposición exitosa

- **WHEN** el mozo repone 12 unidades de un producto y el backend responde `200`
- **THEN** el producto se muestra con el `stock` que devolvió el backend
- **AND** se anuncia la reposición realizada

#### Scenario: Cantidad inválida

- **WHEN** la cantidad ingresada es menor a 1 o no es un entero
- **THEN** se muestra un mensaje de cantidad inválida
- **AND** la confirmación queda deshabilitada y no se envía ninguna petición

#### Scenario: El backend rechaza la reposición

- **WHEN** el backend responde `400` o `404` a la reposición
- **THEN** se muestra el `message` que devolvió el backend
- **AND** el stock mostrado no se modifica
