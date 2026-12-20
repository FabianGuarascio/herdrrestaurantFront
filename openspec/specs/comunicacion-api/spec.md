# comunicacion-api Specification

## Purpose

Definir cómo el front habla con el backend del restaurante: qué rutas usa, de dónde sale la
URL base, cómo expone el estado del servidor y cómo convierte las respuestas de error en
mensajes que el mozo puede entender.

## Requirements

### Requirement: Rutas y formas de datos según el contrato

El front SHALL consumir únicamente las rutas definidas en `API-CONTRACT.md` y SHALL usar los
nombres de campo del contrato tal cual, sin renombrarlos ni inventar campos.

#### Scenario: Rutas usadas

- **WHEN** el front lee o modifica datos del restaurante
- **THEN** usa `/api/mesas`, `/api/mesas/{id}/ocupar`, `/api/mesas/{id}/liberar`, `/api/productos`, `/api/comandas`, `/api/comandas/{id}`, `/api/comandas/{id}/items` y `/api/comandas/{id}/cerrar`
- **AND** no consume ninguna otra ruta del backend

#### Scenario: Montos como número

- **WHEN** se recibe un `precio`, `precioUnitario`, `subtotal` o `total`
- **THEN** se trata como número decimal
- **AND** no se parsea desde string ni se redondea antes de mostrarlo

### Requirement: URL base configurable por entorno

La URL base del backend SHALL leerse de la configuración de entorno y SHALL NOT estar
escrita dentro de los servicios ni de los componentes.

#### Scenario: Cambiar de backend sin tocar código de servicios

- **WHEN** se necesita apuntar a otro host del backend
- **THEN** alcanza con cambiar el valor en la configuración de entorno
- **AND** ningún servicio contiene la URL literal

### Requirement: Estado del servidor expuesto como señales

Cada servicio de acceso a datos SHALL exponer el recurso que administra, su estado de carga
y su último error como señales de solo lectura, y los componentes SHALL derivar de ellas lo
que muestran.

#### Scenario: Carga en curso

- **WHEN** un servicio inicia una petición
- **THEN** su señal de carga pasa a verdadero
- **AND** vuelve a falso cuando la petición termina, con éxito o con error

#### Scenario: Datos tras una respuesta exitosa

- **WHEN** el backend responde `200` con datos
- **THEN** la señal del recurso contiene exactamente lo que devolvió el backend
- **AND** la señal de error queda vacía

### Requirement: El mensaje del backend se muestra al usuario

Cuando el backend responde con un cuerpo de error que trae `message`, la UI SHALL mostrar
ese `message` al mozo en lugar de un texto genérico.

#### Scenario: Conflicto con mensaje

- **WHEN** el backend responde `409` con `message` "La mesa 1 ya tiene una comanda abierta"
- **THEN** se muestra ese mismo texto al mozo

#### Scenario: Validación con mensaje

- **WHEN** el backend responde `400` con un `message`
- **THEN** se muestra ese mismo texto al mozo

#### Scenario: Error sin cuerpo utilizable

- **WHEN** la respuesta de error no trae `message`, o la petición falla sin llegar al backend
- **THEN** se muestra un mensaje genérico que indica que no se pudo contactar al servidor
- **AND** se incluye el código de estado cuando existe

### Requirement: Un error no borra los datos ya cargados

Un error en una operación SHALL NOT vaciar los datos que ya se habían cargado
correctamente; la UI SHALL mostrar el error junto a los datos vigentes.

#### Scenario: Falla una acción con la grilla ya cargada

- **WHEN** la grilla de mesas ya está cargada y una acción falla con `409`
- **THEN** se muestra el error
- **AND** las mesas siguen visibles
