# Spec Delta

## MODIFIED Requirements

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

#### Scenario: Producto sin stock

- **WHEN** el backend devuelve un producto con `stock` igual a `0`
- **THEN** el producto sigue apareciendo en el menú, no se oculta
- **AND** no se puede elegir
- **AND** se muestra en texto visible que no tiene stock, no solo con color ni solo deshabilitándolo

#### Scenario: Stock disponible visible

- **WHEN** el backend devuelve un producto con `stock` mayor a `0`
- **THEN** junto al producto se muestra cuántas unidades quedan

## ADDED Requirements

### Requirement: Cantidad limitada al stock disponible

La UI SHALL impedir pedir una cantidad mayor al `stock` del producto elegido, validándolo
antes de enviar la petición y explicando el límite con texto visible.

#### Scenario: Cantidad mayor al stock

- **WHEN** el mozo elige un producto con `stock` `2` e ingresa cantidad `5`
- **THEN** se muestra un mensaje indicando que solo quedan 2 unidades
- **AND** la acción de agregar queda deshabilitada y no se envía ninguna petición

#### Scenario: Cantidad igual al stock

- **WHEN** el mozo elige un producto con `stock` `2` e ingresa cantidad `2`
- **THEN** la acción de agregar está habilitada

### Requirement: Stock insuficiente informado por el backend

Si al agregar el backend responde `409` por stock insuficiente, la UI SHALL mostrar el
`message` recibido tal cual, como un rechazo esperado, y SHALL volver a pedir los productos
para reflejar el stock real.

#### Scenario: Otro mozo consumió el stock

- **WHEN** se agrega un producto y el backend responde `409` con `message` "Stock insuficiente de Coca-Cola: quedan 2, pediste 5"
- **THEN** se muestra exactamente ese texto
- **AND** la comanda mostrada no se modifica
- **AND** se vuelven a pedir los productos para mostrar el stock actualizado

### Requirement: Stock actualizado tras agregar

Después de que el backend confirma un agregado de items, la UI SHALL volver a pedir los
productos para que el stock mostrado refleje el descuento hecho por el backend, sin
calcularlo en el front.

#### Scenario: Se agrega un item

- **WHEN** el backend responde con éxito a la creación de la comanda o al agregado de un item
- **THEN** se vuelven a pedir los productos
- **AND** el stock mostrado es el que devuelve el backend en esa nueva respuesta
