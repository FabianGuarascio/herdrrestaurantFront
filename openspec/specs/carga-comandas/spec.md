# carga-comandas Specification

## Purpose

Permitirle al mozo cargar lo que pidieron los comensales de una mesa, ver el detalle de esa
comanda con sus subtotales y su total, y cerrarla cuando la mesa termina de consumir.

## Requirements

### Requirement: Ver la comanda de una mesa

Al abrir la comanda de una mesa ocupada, la UI SHALL mostrar cada item con su nombre de
producto, precio unitario, cantidad y subtotal, junto con el total de la comanda.

#### Scenario: Comanda con items

- **WHEN** la mesa tiene una comanda abierta con items y el backend responde `200`
- **THEN** se muestra una fila por item con nombre, precio unitario, cantidad y subtotal
- **AND** se muestra el total de la comanda

#### Scenario: Mesa sin comanda abierta

- **WHEN** la mesa tiene `comandaAbiertaId` en `null`
- **THEN** se indica que la mesa todavía no tiene comanda
- **AND** se ofrece igualmente cargar productos, lo que creará la comanda

### Requirement: El total lo provee el backend

El total mostrado SHALL ser exactamente el campo `total` que devuelve el backend. La UI SHALL
NOT calcular, sumar ni enviar el total.

#### Scenario: Se muestra el total recibido

- **WHEN** el backend devuelve una comanda con `total` de `3000.0`
- **THEN** la UI muestra ese valor como total
- **AND** no lo deriva sumando los subtotales de los items

### Requirement: Menú de productos para cargar

La UI SHALL ofrecer los productos que devuelve el backend, agrupados o identificados por
categoría (`BEBIDA` / `COMIDA`), con su nombre y precio, para elegir qué agregar.

#### Scenario: Se listan los productos

- **WHEN** se abre la carga de comanda y el backend responde `200` con los productos
- **THEN** se muestran las bebidas y las comidas con nombre y precio
- **AND** la categoría de cada producto es identificable

#### Scenario: Falla la carga de productos

- **WHEN** la petición de productos falla
- **THEN** se muestra un mensaje de error en lugar de una lista vacía
- **AND** no se ofrecen productos inventados

### Requirement: Agregar un producto a la comanda

El mozo SHALL poder elegir un producto y una cantidad de al menos 1 y agregarlo. Si la mesa
no tiene comanda abierta se crea una con ese item; si ya la tiene, el item se agrega a esa
comanda.

#### Scenario: Primer item de la mesa

- **WHEN** la mesa no tiene comanda abierta y el mozo agrega 2 unidades de un producto
- **THEN** se crea la comanda para esa mesa con ese item
- **AND** al responder `201` se muestra la comanda devuelta con su total

#### Scenario: Item agregado a una comanda existente

- **WHEN** la mesa ya tiene una comanda abierta y el mozo agrega un producto
- **THEN** el item se agrega a esa comanda
- **AND** al responder `200` se muestra la comanda devuelta con su total actualizado

#### Scenario: Producto repetido

- **WHEN** se agrega un producto que ya está en la comanda
- **THEN** se muestra la comanda tal como la devuelve el backend, con la cantidad sumada en el item existente
- **AND** la UI no agrega una fila duplicada por su cuenta

#### Scenario: Cantidad inválida

- **WHEN** la cantidad ingresada es menor a 1 o no es un entero
- **THEN** la acción de agregar queda deshabilitada
- **AND** no se envía ninguna petición al backend

#### Scenario: El backend rechaza el agregado

- **WHEN** el backend responde `400`, `404` o `409` al agregar un item
- **THEN** se muestra el `message` que devolvió el backend
- **AND** la comanda mostrada no se modifica

### Requirement: Cerrar la comanda

Una comanda en estado `ABIERTA` SHALL ofrecer la acción de cerrar. Al confirmarse, la
comanda SHALL quedar `CERRADA` y la mesa SHALL poder liberarse.

#### Scenario: Cierre exitoso

- **WHEN** el mozo cierra una comanda abierta y el backend responde `200`
- **THEN** la comanda se muestra como cerrada
- **AND** la mesa deja de tener comanda abierta y puede liberarse

#### Scenario: Una comanda cerrada no acepta items

- **WHEN** la comanda mostrada está en estado `CERRADA`
- **THEN** la acción de agregar productos no está disponible
- **AND** la acción de cerrar tampoco está disponible

#### Scenario: El backend rechaza el cierre

- **WHEN** se intenta cerrar y el backend responde `409`
- **THEN** se muestra el `message` que devolvió el backend
- **AND** la comanda sigue mostrándose como abierta
