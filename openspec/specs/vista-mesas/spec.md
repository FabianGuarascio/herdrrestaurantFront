# vista-mesas Specification

## Purpose

Mostrarle al mozo el estado del salón en una sola vista, de modo que pueda saber de un
vistazo qué mesas están libres, cuáles están ocupadas, con cuánta gente y si tienen una
comanda abierta.

## Requirements

### Requirement: Grilla de mesas

La vista principal SHALL mostrar todas las mesas que devuelve el backend como una grilla,
y cada mesa SHALL mostrar su número, su capacidad, su estado y su cantidad de comensales.

#### Scenario: Se listan las mesas del backend

- **WHEN** el mozo abre la vista principal y el backend responde `200` con la lista de mesas
- **THEN** se muestra una tarjeta por cada mesa recibida
- **AND** cada tarjeta muestra número, capacidad, estado y comensales de esa mesa

#### Scenario: Mesa libre sin comensales

- **WHEN** una mesa tiene `estado` `LIBRE` y `comensales` igual a `0`
- **THEN** su tarjeta la presenta como libre
- **AND** no muestra una cantidad de comensales como si hubiera gente sentada

#### Scenario: No hay mesas cargadas

- **WHEN** el backend responde `200` con una lista vacía
- **THEN** la vista muestra un mensaje de que no hay mesas cargadas
- **AND** no muestra una grilla vacía sin explicación

### Requirement: Distinción accesible entre libre y ocupada

El estado de una mesa SHALL comunicarse con texto además de color, y el contraste de ese
texto SHALL cumplir WCAG AA, para que el estado se perciba sin depender de la visión del
color.

#### Scenario: El estado se lee como texto

- **WHEN** se muestra una mesa ocupada
- **THEN** su tarjeta incluye la palabra "Ocupada" como texto legible
- **AND** el color de fondo o borde que la distingue es un refuerzo, no el único indicador

#### Scenario: Lectores de pantalla anuncian el estado

- **WHEN** un lector de pantalla recorre la grilla
- **THEN** cada mesa se anuncia con su número y su estado
- **AND** las acciones disponibles sobre esa mesa se anuncian con un nombre que incluye el número de mesa

### Requirement: Estado de carga y error de la vista de mesas

La vista SHALL indicar explícitamente que está cargando mientras la petición está en
curso, y SHALL mostrar un mensaje de error con una opción de reintento cuando la petición
falla.

#### Scenario: Carga en curso

- **WHEN** la petición de mesas está en curso
- **THEN** la vista muestra un indicador de carga accesible
- **AND** no muestra la grilla con datos parciales o inventados

#### Scenario: El backend no responde

- **WHEN** la petición de mesas falla porque el backend no está disponible
- **THEN** la vista muestra un mensaje de error
- **AND** ofrece una acción para reintentar la carga
- **AND** no muestra mesas de ejemplo

### Requirement: Refresco tras una operación

Después de una operación que cambia el estado de una mesa o de su comanda, la grilla SHALL
reflejar el nuevo estado sin que el mozo tenga que recargar la página.

#### Scenario: La mesa se actualiza tras ocuparla

- **WHEN** el backend confirma que una mesa pasó a `OCUPADA`
- **THEN** la tarjeta de esa mesa muestra el nuevo estado y la nueva cantidad de comensales
- **AND** el resto de las mesas se mantiene como estaba
