# Proposal

## Why

El salón hoy se ve como una lista de tarjetas: el mozo tiene que leer cada una para saber
qué mesa está libre, cuánta gente hay y dónde hay una comanda abierta. Queremos que vea el
salón: mesas dibujadas como mesas, con sus sillas, distinguibles de un vistazo.

## What Changes

- La grilla de tarjetas se reemplaza por un **plano del salón** (`PlanoSalon`) con cada mesa
  dibujada en SVG (`MesaPlano`): la forma depende de la `capacidad` (2 → redonda,
  4 → cuadrada, 6+ → rectangular), hay una silla por lugar y las primeras `comensales`
  sillas se dibujan ocupadas. Una comanda abierta se marca con un ticket sobre la mesa.
- El estado se comunica con texto visible (número, "Libre"/"Ocupada", comensales,
  "Comanda abierta") y con el nombre accesible del botón de la mesa; el SVG es
  `aria-hidden`. Color y forma son refuerzo. Se agrega una leyenda en texto.
- Clickear la mesa hace su acción principal: ver la comanda si está ocupada, abrir el
  formulario de ocupar (con foco en el campo) si está libre. Las acciones de la tarjeta
  (Ocupar / Ver comanda / Liberar) siguen debajo del dibujo, con `MesaCard` en modo
  `compacta`.
- Sin endpoints nuevos ni librerías: solo los datos que ya trae `MesasService`.

## Decisiones

- **SVG y no CSS**: sillas y tablero se ubican con coordenadas calculadas por una función
  pura (`geometriaMesa`) testeable, y el dibujo escala sin perder nitidez.
- **Grilla fluida y no coordenadas fijas**: el contrato no trae posiciones de las mesas;
  inventarlas sería mockear datos. Se ordenan por número sobre un "piso" con barra y
  entrada decorativas.

## Capabilities

### Modified Capabilities
- `vista-mesas`: la grilla de tarjetas pasa a ser un plano con mesas dibujadas.

## Impact

- Nuevos: `src/app/features/mesas/plano/*`.
- Modificados: `mesas-page.ts` (usa el plano), `mesa-card.ts/.scss` (input `compacta`,
  `abrirOcupar` público), `mesas-page.scss` (se quita el estilo de la grilla vieja).
