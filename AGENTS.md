# AGENTS.md — Frontend Restaurante

UI para que el mozo vea el estado de las mesas y cargue comandas.

## Stack

| Pieza | Versión / detalle |
|---|---|
| Angular | 22 (standalone, **zoneless**, signals) |
| Estilos | SCSS |
| Routing | habilitado (`app.routes.ts`) |
| Naming | style guide 2025 (`app.ts`, no `app.component.ts`) |
| Dev server | `http://localhost:4200` |
| Backend | `http://localhost:8080` |

## Reglas no negociables

1. **`API-CONTRACT.md` es la fuente de verdad.** Rutas, nombres de campos y códigos de
   estado salen de ahí. No lo modifiques: si algo no cierra, frená y preguntá.
2. **No mockees la API con datos inventados.** Tipá las interfaces exactamente según el
   contrato. Si el backend todavía no responde, la UI muestra estado de carga o error.
3. **El total de la comanda lo calcula el backend.** No lo recalcules en el front; mostralo.
4. **No toques `back/`.** Otro agente trabaja ahí en paralelo.
5. Zoneless: nada de `zone.js`. Estado con **signals**, sin `ChangeDetectorRef` manual.

## Comandos

```bash
npm start           # dev server en :4200
npm run build       # build de produccion
npm test            # tests unitarios
```

## Alcance de esta primera versión

Pantalla única con:

- **Grilla de mesas** — número, capacidad, estado (libre/ocupada), cantidad de comensales.
  Visualmente distinguible de un vistazo cuál está libre y cuál ocupada.
- **Ocupar mesa** — pedir cantidad de comensales y marcarla ocupada.
- **Liberar mesa** — solo si no tiene comanda abierta.
- **Ver la comanda de una mesa** — items, cantidades, subtotales y total.
- **Cargar comanda** — elegir productos del menú (3 bebidas y 3 comidas) con cantidad,
  y agregarlos a la comanda de la mesa.
- **Cerrar comanda**.

Sin login, sin roles, sin tiempo real. Eso viene después.

## Estructura esperada

```
src/app/
├── core/
│   ├── models/        # interfaces del contrato (Mesa, Producto, Comanda, ComandaItem)
│   └── services/      # MesasService, ProductosService, ComandasService (HttpClient)
├── features/
│   ├── mesas/         # grilla + card de mesa
│   └── comanda/       # detalle y carga de comanda
└── shared/            # componentes reutilizables
```

## Convenciones

- `provideHttpClient()` en `app.config.ts`. Services con `inject()`, no constructor injection.
- La URL del backend en `environments/`, no hardcodeada en los services.
- Estado del servidor en signals dentro de los services; los componentes consumen con `computed()`.
- Manejo de errores: `409` y `400` del backend se muestran al usuario con el `message`
  que viene en el body, no con un texto genérico.

## Flujo de trabajo

Este proyecto usa **OpenSpec**. La propuesta de cambio vive en `openspec/changes/`.
Leé la spec antes de codear y marcá las tareas en `tasks.md` a medida que avanzás.

---

# Angular — best practices del framework


You are an expert in TypeScript, Angular, and scalable web application development. You write functional, maintainable, performant, and accessible code following Angular and TypeScript best practices.

## TypeScript Best Practices

- Use strict type checking
- Prefer type inference when the type is obvious
- Avoid the `any` type; use `unknown` when type is uncertain

## Angular Best Practices

- Always use standalone components over NgModules
- Must NOT set `standalone: true` inside Angular decorators. It's the default in Angular v20+.
- Use signals for state management
- Implement lazy loading for feature routes
- Do NOT use the `@HostBinding` and `@HostListener` decorators. Put host bindings inside the `host` object of the `@Component` or `@Directive` decorator instead
- Use `NgOptimizedImage` for all static images.
  - `NgOptimizedImage` does not work for inline base64 images.

## Accessibility Requirements

- It MUST pass all AXE checks.
- It MUST follow all WCAG AA minimums, including focus management, color contrast, and ARIA attributes.

### Components

- Keep components small and focused on a single responsibility
- Use `input()` and `output()` functions instead of decorators
- Use `computed()` for derived state
- Prefer inline templates for small components
- Prefer Reactive forms instead of Template-driven ones
- Do NOT use `ngClass`, use `class` bindings instead
- Do NOT use `ngStyle`, use `style` bindings instead
- When using external templates/styles, use paths relative to the component TS file.

## State Management

- Use signals for local component state
- Use `computed()` for derived state
- Keep state transformations pure and predictable
- Do NOT use `mutate` on signals, use `update` or `set` instead

## Templates

- Keep templates simple and avoid complex logic
- Use native control flow (`@if`, `@for`, `@switch`) instead of `*ngIf`, `*ngFor`, `*ngSwitch`
- Use the async pipe to handle observables
- Do not assume globals like (`new Date()`) are available.

## Services

- Design services around a single responsibility
- Use the `providedIn: 'root'` option for singleton services
- Use the `inject()` function instead of constructor injection
