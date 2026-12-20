# ocupacion-mesas Specification

## Purpose

Permitirle al mozo sentar comensales en una mesa y volver a liberarla, respetando la
capacidad de la mesa y las reglas de estado que impone el backend.

## Requirements

### Requirement: Ocupar una mesa libre

Una mesa en estado `LIBRE` SHALL ofrecer la acción de ocupar, que pide la cantidad de
comensales y la envía al backend. Al confirmarse, la mesa SHALL quedar `OCUPADA` con esa
cantidad de comensales.

#### Scenario: Ocupación exitosa

- **WHEN** el mozo indica 4 comensales en una mesa libre de capacidad 4 y confirma
- **THEN** se envía la cantidad al backend para esa mesa
- **AND** al responder `200`, la mesa se muestra como ocupada con 4 comensales

#### Scenario: Una mesa ocupada no ofrece ocupar

- **WHEN** una mesa está en estado `OCUPADA`
- **THEN** la acción de ocupar no está disponible para esa mesa

### Requirement: Validación de comensales contra la capacidad

El formulario de ocupación SHALL validar en el cliente que la cantidad de comensales sea un
entero de al menos 1 y como máximo la capacidad de la mesa, y SHALL impedir el envío
mientras el valor sea inválido.

#### Scenario: Cantidad mayor a la capacidad

- **WHEN** el mozo ingresa 6 comensales en una mesa de capacidad 4
- **THEN** se muestra un mensaje indicando que supera la capacidad
- **AND** la confirmación queda deshabilitada
- **AND** no se envía ninguna petición al backend

#### Scenario: Cantidad menor a uno

- **WHEN** el mozo ingresa `0` o deja el campo vacío
- **THEN** se muestra un mensaje de cantidad inválida
- **AND** la confirmación queda deshabilitada

#### Scenario: El backend rechaza la cantidad

- **WHEN** el backend responde `400` a la ocupación
- **THEN** se muestra al mozo el `message` que devolvió el backend
- **AND** la mesa conserva el estado que tenía

### Requirement: Conflicto al ocupar una mesa ya ocupada

Si el backend responde `409` al ocupar, la UI SHALL mostrar el `message` recibido y
refrescar el estado de las mesas, porque significa que la mesa cambió desde otra sesión.

#### Scenario: La mesa fue ocupada por otro mozo

- **WHEN** se confirma la ocupación y el backend responde `409`
- **THEN** se muestra el `message` del backend
- **AND** la grilla se vuelve a cargar para reflejar el estado real

### Requirement: Liberar una mesa sin comanda abierta

Una mesa `OCUPADA` SHALL ofrecer la acción de liberar. Al confirmarse, la mesa SHALL quedar
`LIBRE` con `0` comensales.

#### Scenario: Liberación exitosa

- **WHEN** el mozo libera una mesa ocupada sin comanda abierta y el backend responde `200`
- **THEN** la mesa se muestra como libre
- **AND** su cantidad de comensales pasa a `0`

### Requirement: Liberar bloqueado por comanda abierta

Cuando una mesa tiene `comandaAbiertaId` distinto de `null`, la acción de liberar SHALL
presentarse como no disponible con una explicación, y si el backend igualmente responde
`409`, SHALL mostrarse el `message` recibido.

#### Scenario: La mesa tiene comanda abierta

- **WHEN** una mesa ocupada tiene `comandaAbiertaId` distinto de `null`
- **THEN** la acción de liberar está deshabilitada
- **AND** se indica que primero hay que cerrar la comanda

#### Scenario: El backend rechaza la liberación

- **WHEN** se intenta liberar y el backend responde `409`
- **THEN** se muestra el `message` que devolvió el backend
- **AND** la mesa sigue mostrándose como ocupada
