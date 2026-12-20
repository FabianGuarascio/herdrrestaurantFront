# Spec Delta

## MODIFIED Requirements

### Requirement: Grilla de mesas

La vista principal SHALL mostrar todas las mesas que devuelve el backend como un plano del
salón, con cada mesa dibujada, y cada mesa SHALL mostrar su número, su capacidad, su estado
y su cantidad de comensales.

#### Scenario: Se listan las mesas del backend

- **WHEN** el mozo abre la vista principal y el backend responde `200` con la lista de mesas
- **THEN** se dibuja una mesa por cada mesa recibida, en el orden en que llegan
- **AND** cada mesa muestra en texto su número, su estado y su capacidad o sus comensales

#### Scenario: Mesa libre sin comensales

- **WHEN** una mesa tiene `estado` `LIBRE` y `comensales` igual a `0`
- **THEN** se la presenta como libre
- **AND** ninguna silla se dibuja ocupada ni se muestra una cantidad de comensales

#### Scenario: No hay mesas cargadas

- **WHEN** el backend responde `200` con una lista vacía
- **THEN** la vista muestra un mensaje de que no hay mesas cargadas
- **AND** no muestra un plano vacío sin explicación

## ADDED Requirements

### Requirement: Dibujo de la mesa según capacidad y ocupación

Cada mesa SHALL dibujarse con una forma que dependa de su capacidad y una silla por lugar,
marcando como ocupadas tantas sillas como comensales, y SHALL señalar si tiene una comanda
abierta. El dibujo SHALL ser un refuerzo visual: toda su información está también en texto.

#### Scenario: Forma según capacidad

- **WHEN** se dibujan mesas de capacidad 2, 4 y 6
- **THEN** la de 2 es redonda, la de 4 cuadrada y la de 6 rectangular
- **AND** cada una tiene tantas sillas como su capacidad

#### Scenario: Comensales sentados

- **WHEN** una mesa está `OCUPADA` con `comensales` igual a 3
- **THEN** se dibujan 3 sillas ocupadas y el resto vacías
- **AND** el texto muestra "3 de {capacidad} comensales"

#### Scenario: Comanda abierta

- **WHEN** una mesa tiene `comandaAbiertaId` distinto de `null`
- **THEN** el dibujo muestra un ticket sobre la mesa
- **AND** se muestra el texto "Comanda abierta"

#### Scenario: Lectores de pantalla

- **WHEN** un lector de pantalla recorre el plano
- **THEN** el SVG no se anuncia
- **AND** cada mesa es un botón cuyo nombre incluye número, estado, comensales o capacidad, si hay comanda abierta y la acción que hace

### Requirement: Click en la mesa

Activar el dibujo de una mesa SHALL hacer su acción principal.

#### Scenario: Mesa ocupada

- **WHEN** el mozo activa una mesa ocupada
- **THEN** se abre su comanda en el panel lateral

#### Scenario: Mesa libre

- **WHEN** el mozo activa una mesa libre
- **THEN** se abre el formulario para ocupar la mesa
- **AND** el foco pasa al campo de comensales
