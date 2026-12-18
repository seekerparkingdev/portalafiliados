# Plan de implementación: Resumen de eventos

**Rama**: `005-events-summary` | **Fecha**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

**Entrada**: `specs/005-events-summary/spec.md`

## Resumen

Agregar la sección Eventos (4.7) en `/eventos` con datos simulados: filtros por estado y venue, cuatro totales y la lista de eventos, como tabla desde 768 px y como tarjetas debajo. Cada evento lleva a Ventas con el evento en la dirección. Va en una feature nueva, `src/features/events`. La configuración del afiliado suma `sections.events`, la navegación suma Eventos solo en el encabezado, y "Mis eventos" de Mi panel suma "Ver todos los eventos".

### Qué se construye y qué no

| Parte | En este plan |
|-------|--------------|
| Filtros, totales, tabla y tarjetas | Sí |
| Ir a Ventas con el evento | Sí; Ventas sigue con el aviso provisional (D13) |
| Estados de carga, error, vacío, sin próximos y sin resultados | Sí |
| Versión para celular | Sí, la definimos nosotros (no hay diseño) |
| "Ver todos los eventos" en Mi panel | Sí (D12) |
| Filtrar Ventas por el evento | **No**: es parte de la spec de Ventas (4.4) |
| Ajuste al contrato real del backend | **No**: se hace junto con las specs 001 a 004, cuando cierre |

## Contexto técnico

**Lenguaje/Versión**: JavaScript ES2022+ (`.js`/`.jsx`) con JSDoc; React 19.3

**Dependencias principales**: las ya instaladas (React Router 8, TanStack Query 5, Zod 4, Axios 1, Tailwind CSS 4). **No se agrega ninguna**

**Almacenamiento**: ninguno; los filtros viven en la página y no se recuerdan al salir

**Pruebas**: sin test runner; `npm run lint`, `npm run build` y validación manual con [quickstart.md](./quickstart.md)

**Plataforma**: navegadores modernos de escritorio y móvil, desde 320 px

**Tipo de proyecto**: aplicación web, solo frontend (SPA)

**Rendimiento**: eventos en menos de 3 s con una conexión móvil normal; cambiar de filtro en menos de 2 s (SC-001, SC-002)

**Restricciones**: sin backend; con la sección apagada no llegan datos y lo que la configuración oculta no llega (FR-021); las cifras no se calculan en la pantalla (FR-022); nada de la regla de comisión ni del service charge por reserva (FR-020)

**Alcance**: 1 pantalla; decenas de eventos por afiliado, sin paginación

No quedan puntos por aclarar.

## Verificación de la constitución

*Puerta: debe cumplirse antes de la investigación y revisarse después del diseño.*

| Principio | Antes | Después | Cómo se cumple |
|-----------|-------|---------|----------------|
| I. Stack | ✅ | ✅ | Sin dependencias nuevas; la página con `React.lazy`; la consulta con TanStack Query y el `apiClient` (D4) |
| II. JavaScript y JSDoc | ✅ | ✅ | Esquema Zod y `@typedef` en `events/schemas/` |
| III. Solo Tailwind | ✅ | ✅ | Sin colores nuevos; tabla y tarjetas con clases de Tailwind (D8) |
| IV. Features aisladas | ✅ | ✅ | `events` no importa de otras features; la configuración llega por `AffiliateAccessGate`. Mi panel solo enlaza a `/eventos` (D12) |
| V. Estado | ✅ | ✅ | Eventos y totales en TanStack Query; los filtros son estado de la página |
| VI. Mocks | ✅ | ✅ | En `events/mocks/`, validados con `parseExact`, con el catálogo compartido de `src/mocks/scopes.js` (D11) |
| VII. UI y rutas | ✅ | ✅ | Carga, error y vacío; la ruta va dentro de `ProtectedRoute` y `DashboardLayout` |

Sin excepciones. La constitución no se modifica.

## Estructura del proyecto

### Documentación

```text
specs/005-events-summary/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── api.md                  # Operación que simulan los mocks y pedidos al backend
│   └── routes.md               # /eventos, su acceso y el paso a Ventas
├── checklists/requirements.md
└── tasks.md                    # Lo crea /speckit-tasks
```

### Código

```text
src/
├── app/
│   ├── sections.js                 # + Eventos con sections.events e isInBottomNav: false (D3)
│   ├── CurrentNavigation.jsx       # la barra inferior deja afuera isInBottomNav: false
│   ├── pages.js, router.jsx        # /eventos muestra EventsPage
├── utils/results-format.js         # + formatMoneyShort: "$1.68M" desde un millón (D10)
├── mocks/
│   ├── affiliates.js               # + sections.events; "Con service charge", "Sin eventos próximos",
│   │                               #   "Eventos apagados"; fallas de eventos
└── features/
    ├── auth/
    │   ├── schemas/affiliate-access.schema.js   # + sections.events (D2)
    │   └── mocks/affiliate-access.mock.js       # sin cambios: toma la configuración de affiliates.js
    ├── dashboard/
    │   ├── components/LinkList.jsx              # + enlace opcional al pie (D12)
    │   └── pages/DashboardPage.jsx              # "Ver todos los eventos" en "Mis eventos"
    └── events/
        ├── api/events.api.js
        ├── components/
        │   ├── EventFilters.jsx        # estado y venue
        │   ├── EventTotals.jsx         # los cuatro totales
        │   ├── EventsTable.jsx         # desde 768 px
        │   ├── EventCards.jsx          # menos de 768 px
        │   ├── EventStatusLabel.jsx    # "Próximo", "En curso", "Finalizado"
        │   ├── EventLink.jsx           # nombre del evento, enlace a Ventas que cubre la fila (D7)
        │   ├── ShortMoney.jsx          # "$1.68M" con el monto completo para lectores (D10)
        │   └── NoEvents.jsx            # vacío, sin próximos y sin resultados
        ├── hooks/useAffiliateEvents.js
        ├── mocks/events.mock.js
        ├── pages/EventsPage.jsx
        ├── schemas/events.schema.js
        └── utils/event-format.js       # estacionamientos y reservas (D9)
```

**Decisión de estructura**: no se crean carpetas globales nuevas. `event-format.js` va en la feature porque solo lo usa Eventos.

## Qué se muestra

En este orden; la primera condición que se cumple decide.

| # | Condición | Vista |
|---|-----------|-------|
| 1 | Reglas de `AffiliateAccessGate` (spec 003): sin configuración, persona sin acceso o sección apagada | Lo que define la spec 003; con la sección apagada, `/panel` |
| 2 | La consulta responde `SECTION_DISABLED` | Se vuelve a consultar la configuración, y la regla 1 lleva a `/panel` |
| 3 | Falla la consulta sin datos anteriores | Título y error con "Reintentar" (A3) |
| 4 | Carga inicial | Título e indicador de carga |
| 5 | Sin eventos en ningún estado (`totals.events` = 0 con "Todos mis venues") | Título y estado vacío (A1) |
| 6 | Falla la consulta con datos a la vista | Título, filtros y totales anteriores; el error con "Reintentar" en lugar de la tabla |
| 7 | "Próximos" con "Todos mis venues" y lista vacía | Título, filtros, totales y aviso de sin próximos con "Ver en curso" y "Ver finalizados" (A2) |
| 8 | Lista vacía con otros filtros | Título, filtros, totales y aviso de sin resultados con "Ver todos mis venues" si hay un venue elegido (A2) |
| 9 | Cualquier otro caso | Título, filtros, totales, cifras al día (A6), tabla o tarjetas y nota al pie |

## Comportamiento responsivo

| Ancho | Navegación | Contenido |
|-------|------------|-----------|
| Menos de 768 px | Barra inferior sin "Eventos" (se llega desde Mi panel) | Estados en una fila (pasan a otra si no entran) y venue debajo, a todo el ancho; totales en 2 columnas; una tarjeta por evento (A7) |
| 768 a 1023 px | Encabezado con "Eventos" marcada | Estados y venue en una fila; totales en 2 columnas; tabla del diseño, con texto que pasa de línea |
| Desde 1024 px | Encabezado | Como el diseño: totales en 4 columnas y tabla |

- Los botones de estado, el selector de venue y cada tarjeta miden al menos 44 px de alto (FR-018).
- Los nombres largos y los montos pasan a otra línea sin cortarse; la página nunca se desplaza hacia los lados.
- El orden del HTML es el visual: título, filtros, totales, cifras al día, eventos y nota.

## Cambios en lo ya construido

| Qué | Dónde | Efecto en lo actual |
|-----|-------|---------------------|
| La configuración suma `sections.events` | `affiliate-access.schema.js`, `affiliates.js` | Ninguno visible; cambia el contrato con la API (D2) |
| Eventos en la navegación, solo en el encabezado | `sections.js`, `CurrentNavigation.jsx` | Aparece "Eventos" entre "Mis links" y "Ventas" en escritorio; la barra inferior no cambia |
| `/eventos` muestra la página nueva | `router.jsx`, `pages.js` | Nueva ruta |
| "Ver todos los eventos" al pie de "Mis eventos" | `LinkList.jsx`, `DashboardPage.jsx` | Visible en Mi panel si la sección está habilitada (D12) |
| `formatMoneyShort` en las utilidades de cifras | `results-format.js` | Ninguno: solo lo usa Eventos (D10) |
| Tres afiliados simulados nuevos | `affiliates.js` | Aparecen en la cuenta `panel@seeker.test` |

Al cerrar se repiten los escenarios de listas, navegación y barra inferior de Mi panel (spec 003) y de navegación de Mis links (spec 004).

## Orden de construcción

1. **Base**: `sections.events`, navegación, esquema, API, mocks, ruta y página con carga, error y vacío.
2. **Historia 1**: la lista de eventos, como tabla y como tarjetas. Es la primera entrega; al cerrarla se mide la velocidad.
3. **Historia 2**: los totales.
4. **Historia 3**: filtros por estado y venue, y sin resultados.
5. **Historia 4**: ir a Ventas y "Ver todos los eventos" en Mi panel.
6. **Historia 5**: sin eventos, sin próximos, error y pausa.
7. **Cierre**: accesibilidad, anchos, velocidad, privacidad, comparación con Figma y escenarios de Mi panel y Mis links.

## Agregados

No están en el diseño ni en el pedido con estas palabras, y son visibles. Aprobados por el usuario el 2026-12-18, junto con el cambio de contrato de D2.

| # | Agregado | Por qué |
|---|----------|---------|
| A1 | Vacío: "Todavía no participás en eventos." y "Cuando Seeker te sume a un evento, lo vas a ver acá." | FR-016 |
| A2 | Sin próximos: "No tenés eventos próximos." con "Ver en curso" y "Ver finalizados". Sin resultados: "No hay eventos <próximos / en curso / finalizados> en este venue." con "Ver todos mis venues" | FR-014 y FR-016 |
| A3 | Error: "No pudimos cargar tus eventos", "Revisá tu conexión y probá de nuevo." y "Reintentar" | FR-016 |
| A4 | "Ver todos los eventos" al pie de "Mis eventos" en Mi panel | FR-004; el lugar no está en ningún diseño (D12) |
| A5 | Estado "Finalizado", con el mismo estilo que "Próximo" pero en gris | FR-005; el diseño solo muestra "Próximo" y "En curso" |
| A6 | Debajo de los filtros: "Actualizado hace 5 min" | FR-022 y regla del proyecto sobre cifras (`AGENTS.md`) |
| A7 | En el celular, una tarjeta por evento: nombre y estado; fecha; venue y estacionamientos; y "Reservas", "Valor" y "Tu comisión" con su nombre | FR-018 y su aclaración; no hay diseño |
| A8 | Con service charge, la nota dice "Los montos incluyen service charge y no incluyen extras ni seguros." y el total de valor no lleva "sin service charge" | FR-010 |
| A9 | Afiliados simulados "Con service charge", "Sin eventos próximos" y "Eventos apagados" en la cuenta de prueba | FR-023: casos reproducibles |
| A10 | Sin resultados con "Todos mis venues" en "En curso" o "Finalizados": "No tenés eventos <en curso / finalizados>.", sin botón. Aprobado el 2026-12-18, durante la implementación | FR-014 y FR-016 (A2 solo cubría un venue elegido) |
| A11 | Mientras llegan los datos de otro filtro, "Actualizando…" en lugar de "Actualizado hace <n> min", y lo anuncia el lector de pantalla, como Mi panel (spec 003). Aprobado el 2026-12-18, después de implementar | FR-022 y A6 |

## Diferencias con el diseño

| Diseño | Se usa | Motivo |
|--------|--------|--------|
| Botones de estado de unos 34 px de alto | 44 px | Alto mínimo de los botones de la app; FR-018 |
| "Reservas (vía tu link)" siempre | "Reservas" si no se muestran las reservas por links | FR-006 |
| Columnas y total de valor y comisión siempre | Según la configuración | FR-008 |
| "Auditorio Nacional · 3" | "Auditorio Nacional · 3 estacionamientos" | Aclaración de la spec (FR-005) |
| "Clic en un evento → Ventas filtradas por ese evento." | El mismo texto | Se mantiene, aunque Ventas todavía muestre el aviso provisional |

## Antes de publicar

No frenan la construcción, pero sí la salida a producción:

- El contrato real y los pedidos de [contracts/api.md](./contracts/api.md), incluido `sections.events`.
- Ventas (4.4) filtrando por el evento de la dirección.
- La compresión de archivos en el servidor, pendiente desde la spec 002.

## Complejidad

Sin desviaciones de la constitución.
