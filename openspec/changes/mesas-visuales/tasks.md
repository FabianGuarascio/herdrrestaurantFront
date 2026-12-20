# Tasks

## 1. Geometría

- [x] 1.1 Función pura `geometriaMesa(capacidad)` (forma, viewBox, tablero, una silla por lugar); verificar con tests de forma, cantidad de sillas, límites y no superposición

## 2. Componentes del plano

- [x] 2.1 `MesaPlano`: SVG `aria-hidden`, rótulo visible con estado/comensales/comanda, botón con nombre accesible completo y `aria-current`; verificar con tests del dibujo y de accesibilidad
- [x] 2.2 Click en la mesa: ver comanda si está ocupada, abrir ocupar con foco en el campo si está libre; verificar con tests
- [x] 2.3 `MesaCard` en modo `compacta` como barra de acciones bajo el dibujo; verificar que los tests existentes de `MesaCard` siguen en verde
- [x] 2.4 `PlanoSalon` con leyenda en texto y decoraciones `aria-hidden`; verificar con tests

## 3. Integración

- [x] 3.1 `MesasPage` usa `PlanoSalon` en lugar de la grilla de tarjetas; verificar que los tests existentes de `MesasPage` siguen en verde
- [x] 3.2 `npm run build` sin errores ni warnings, `npm test` en verde, `npm start` sirve y libera el puerto
