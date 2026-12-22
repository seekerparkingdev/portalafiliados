# Tareas: Resumen de eventos

**Entrada**: documentos de `specs/005-events-summary/`

**Requisitos previos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Pruebas**: no hay tareas de pruebas automáticas, porque la spec no las pide y el proyecto no tiene test runner. Cada fase se valida con los escenarios (E1 a E28) de `quickstart.md`.

## Formato: `[ID] [P?] [Historia?] Descripción`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin depender de tareas sin terminar de su fase)
- **[US1] a [US5]**: historia de usuario de la spec
- **A1 a A9**: agregados del plan, aprobados por el usuario el 2026-12-18
- **D1 a D13**: decisiones de `research.md`

**Reglas para todas las tareas**: textos exactos de la spec, el diseño o los agregados; estilos solo con clases de Tailwind y tokens (un valor arbitrario lleva un comentario que lo justifica); imports con `@/`; `features/events` no importa nada de otra feature; contratos con JSDoc; comentarios en español; ningún dato falso en `.jsx`; nunca porcentajes, bases ni tipo de regla de comisión.

---

## Fase 1: Preparación

**Objetivo**: la configuración y la navegación conocen la sección Eventos, sin cambiar lo que se ve hoy en Mi panel y Mis links.

- [X] T001 Agregar `events: z.boolean()` a `sections` en `src/features/auth/schemas/affiliate-access.schema.js` y a su `@typedef` ("Si Seeker habilitó «Resumen de eventos»") (D2, FR-001, FR-021)
- [X] T002 En `src/mocks/affiliates.js`: `sections.events: true` en `FULL_ACCESS` y en `NO_LINKS`; `events: false` en "Secciones apagadas"; agregar los afiliados "Con service charge" (`con-service-charge`, `behavior.includesServiceCharge`), "Sin eventos próximos" (`sin-eventos-proximos`, `behavior: { scope: 'long', onlyFinishedEvents: true }`, para que tenga terminados) y "Eventos apagados" (`eventos-apagados`, `sections: { links: true, payments: true, events: false }`); agregar `eventsFail` a "Sin conexión"; documentar los tres comportamientos nuevos en `MockBehavior` y en el comentario de cabecera, que suma la spec 005 (A9, FR-023). Va después de T001
- [X] T003 [P] Agregar `formatMoneyShort(amount, { country, currency })` en `src/utils/results-format.js`: debajo de un millón devuelve `formatMoney`; desde un millón, `Intl.NumberFormat` con `notation: 'compact'`, `compactDisplay: 'short'` y hasta 2 decimales, en la moneda del país. En México debe dar "$1.68M" como el diseño: si `Intl` agrega un espacio antes de "M", quitarlo, con un comentario que lo explique (D10)
- [X] T004 [P] En `src/app/sections.js`: agregar el campo opcional `isInBottomNav` al `@typedef` de `PortalSection` ("`false`: solo en el encabezado") y la sección `{ path: '/eventos', label: 'Eventos', mobileLabel: 'Eventos', isInBottomNav: false, isEnabled: (access) => access.sections.events }` entre Mis links y Ventas, con un comentario que cite spec 005 FR-004 (D3)
- [X] T005 En `src/app/CurrentNavigation.jsx`, con `variant === 'bottom'` dejar afuera las secciones con `isInBottomNav === false`; el encabezado las muestra todas (D3, FR-004). Va después de T004

**Punto de control**: `npm run lint` y `npm run build` pasan; en escritorio aparece "Eventos" entre "Mis links" y "Ventas" (lleva al aviso provisional hasta T013) y la barra inferior sigue con 4 pestañas; "Secciones apagadas" y "Eventos apagados" no ven "Eventos".

---

## Fase 2: Base común

**Objetivo**: esquema, mocks, API, consulta y página con carga, error y vacío.

**⚠️ Ninguna historia puede empezar hasta terminar esta fase.**

- [X] T006 [P] Crear `src/features/events/schemas/events.schema.js` con Zod y `@typedef` según `data-model.md`. `EventsQuery`: `status` `upcoming` | `ongoing` | `finished`, `venueId` texto opcional. `EventsSummary`: `updatedAt` fecha y hora ISO con zona, `includesServiceCharge` booleano, `venues` lista de `{ id, name }`, `totals` y `events`. `EventsTotals`: `events` y `upcoming` enteros ≥ 0, `reservations` entero ≥ 0, `linkReservations` entero ≥ 0 opcional, `value`, `commission` y `pendingCommission` montos ≥ 0 opcionales. `AffiliateEvent`: `id`, `name`, `venueName` textos; `dateFrom` y `dateTo` `AAAA-MM-DD` con "`dateTo` ≥ `dateFrom`"; `parkingLots` lista de `{ id, name }` "al menos 1"; `status`; `reservations` entero ≥ 0; `linkReservations`, `value` y `commission` opcionales. Reglas de la lista: "los identificadores no se repiten" y "con `linkReservations`, `value` o `commission` ausentes en los totales, faltan también en todos los eventos, y al revés" (con `superRefine`). Sin campos de porcentaje, base, regla ni service charge por reserva (FR-005, FR-008, FR-020)
- [X] T007 Crear `src/features/events/mocks/events.mock.js` con `getAffiliateEvents(affiliateId, { status, venueId })`, con `simulateLatency` y validado con `parseExact`. Eventos y venues de `src/mocks/scopes.js` según `behavior.scope` (D11): fechas desde hoy con `startsIn` y `days` (`getToday` y `addDays` de `src/utils/period.js`, en el país del afiliado); "Temporada Grande 2026", sin fecha en el catálogo, en curso con un rango que cubre hoy; estacionamientos simulados por venue con 1, 2 y 3 o más (p. ej. Plaza de Toros con "Estac. A" y "Estac. B", Auditorio Nacional con 3). `status` calculado con hoy; `upcoming` trae próximos y en curso, en el orden de FR-009; `finished` solo los de los últimos 12 meses, del más reciente al más antiguo; `venueId` filtra. Cifras fijas calculadas desde el `id` (reservas, reservas por links, valor y comisión), y en cero para los eventos con `weight: 0` del catálogo ("Festival de Primavera"), que aparecen con ceros y no como error; `pendingCommission` = la comisión de los eventos sin terminar o terminados hace menos de 48 h. Totales: `events` cuenta los eventos del venue elegido en todos los estados (próximos, en curso y terminados en los últimos 12 meses, nunca los anteriores) y `upcoming`, los próximos y en curso. Configuración (como el mock de Mi panel): sin `value` con `commissionMode: 'amount'`; sin `commission` ni `pendingCommission` con `'none'`; `linkReservations` solo si `sharesLinks && canChooseOrigin`; con `sharesLinks && !canChooseOrigin` las reservas son solo las de links. `includesServiceCharge` desde `behavior.includesServiceCharge`; con `onlyFinishedEvents` solo hay terminados; `updatedAt` hace 5 minutos. Errores: `SECTION_DISABLED` (403) con `sections.events` apagado; `AFFILIATE_FORBIDDEN` (403) si no existe; `NETWORK_ERROR` con `eventsFail`, y con `failsAfterFirst` desde la segunda consulta; `VALIDATION_ERROR` (422) con un venue fuera del alcance. En pausa responde igual (FR-003, FR-007, FR-009, FR-013, FR-017, FR-023, `contracts/api.md`)
- [X] T008 Crear `src/features/events/api/events.api.js` con `getAffiliateEvents(affiliateId, { status, venueId })`: con `VITE_USE_MOCKS` importa el mock; si no, `apiClient` a `GET /affiliates/:id/events` con `status` y `venueId` (sin `venueId` si es "Todos mis venues"), validado con el esquema (`contracts/api.md`)
- [X] T009 Crear `src/features/events/hooks/useAffiliateEvents.js`: consulta `['affiliate-events', affiliateId, status, venueId]` con `placeholderData: keepPreviousData`, como `useDashboard` (D4); con `SECTION_DISABLED` invalida `['affiliate-access']` (la consulta de configuración que lee `AffiliateAccessGate`, con un comentario que lo explique) para que lleve a `/panel`; devuelve también si está mostrando datos anteriores (FR-001, FR-021, `contracts/api.md`)
- [X] T010 [P] Crear `src/features/events/utils/event-format.js` con `formatParkingLots(venueName, parkingLots, country)`: 1 o 2 → "Plaza de Toros · Estac. A y B" (nombres unidos con "y"); 3 o más → "Auditorio Nacional · 3 estacionamientos" con `formatCount`; y `formatEventReservations({ reservations, linkReservations }, country)`: "1,204 (201)" con `linkReservations`, si no "1,204" (D9, FR-005, FR-006)
- [X] T011 [P] Crear `src/features/events/components/NoEvents.jsx` con tres variantes: vacío, "Todavía no participás en eventos." y "Cuando Seeker te sume a un evento, lo vas a ver acá."; sin próximos, "No tenés eventos próximos." con los botones "Ver en curso" y "Ver finalizados"; sin resultados, "No hay eventos <próximos / en curso / finalizados> en este venue." con "Ver todos mis venues". Botones de 44 px de alto como mínimo (A1, A2, FR-014, FR-016)
- [X] T012 Crear `src/features/events/pages/EventsPage.jsx`: recibe la configuración con `useOutletContext`; título "Resumen de eventos" y "Los eventos donde participás y cómo le está yendo a cada uno."; filtros en el estado de la página (`upcoming` y "Todos mis venues"); según las filas 3 a 5 de la tabla "Qué se muestra" del plan: error sin datos con "No pudimos cargar tus eventos", "Revisá tu conexión y probá de nuevo." y "Reintentar"; indicador de carga; vacío con `NoEvents` si `totals.events` es 0 con "Todos mis venues". Todos los roles ven lo mismo y con el afiliado en pausa se ve igual (A3, FR-002, FR-016, FR-017)
- [X] T013 Mostrar `EventsPage` en `/eventos`: agregarla con `React.lazy` en `src/app/pages.js` y la ruta en `src/app/router.jsx`, dentro de `AffiliateAccessGate`, como `/mis-links` (`contracts/routes.md`)

**Punto de control**: "Sin alcance" muestra el vacío; "Sin conexión", el error con "Reintentar"; "Eventos apagados" y "Secciones apagadas" no ven la sección y `/eventos` lleva a `/panel` (E17, E18, E20).

---

## Fase 3: Historia 1 - Ver cómo le va a cada evento (Prioridad: P1) 🎯 Primera entrega

**Objetivo**: la lista de eventos con sus datos, como tabla desde 768 px y como tarjetas debajo.

**Prueba independiente**: con Liverpool y "Listas largas", cada evento muestra fecha, venue y estacionamientos, reservas, valor, comisión y estado, en el orden del diseño (E1 a E5, E24, E25).

- [X] T014 [P] [US1] Crear `src/features/events/components/EventStatusLabel.jsx`: "Próximo", "En curso" o "Finalizado" como texto dentro de una etiqueta con los colores del diseño para "Próximo" y "En curso" y gris para "Finalizado"; el estado se lee como texto, no solo por color (A5, FR-005, FR-019)
- [X] T015 [P] [US1] Crear `src/features/events/components/EventsTable.jsx` (desde 768 px, `max-md:hidden`): `<table>` con `<caption>` oculta visualmente y encabezados `<th scope="col">` "Evento", "Fecha", "Venue · estacionamientos", "Reservas (vía tu link)" (o "Reservas" sin `linkReservations`), "Valor" y "Tu comisión" solo si llegan en los totales, y "Estado". Fecha con `formatDateRange`; estacionamientos y reservas con `event-format.js`; montos con `formatMoneyShort` y el monto completo de `formatMoney` en `title` y en el nombre accesible; nombres largos pasan de línea sin desplazamiento horizontal desde 768 px; espaciados y tipografías del diseño (nodo 6047:10195) (D8, D10, FR-005, FR-006, FR-008, FR-019)
- [X] T016 [P] [US1] Crear `src/features/events/components/EventCards.jsx` (menos de 768 px, `md:hidden`): una tarjeta por evento con nombre y `EventStatusLabel` arriba; fecha; venue y estacionamientos; y "Reservas", "Valor" y "Tu comisión" en una fila con sus nombres (`<dl>`), los dos últimos solo si llegan; mismos formatos que la tabla; al menos 44 px de alto; sin desplazamiento horizontal desde 320 px (A7, D8, FR-018, FR-019)
- [X] T017 [US1] En `src/features/events/pages/EventsPage.jsx`, fila 9 de "Qué se muestra": la tabla y las tarjetas con `events` tal como llegan (sin reordenar) y, debajo, la nota "Solo aparecen eventos de tu alcance. Los montos no incluyen service charge, extras ni seguros." o, con `includesServiceCharge`, "Los montos incluyen service charge y no incluyen extras ni seguros.", seguida de "Clic en un evento → Ventas filtradas por ese evento." (A8, FR-009, FR-010)

**Punto de control**: E1 a E5, E7, E8, E22, E24 y E25; medir la carga (E28, SC-001).

---

## Fase 4: Historia 2 - Ver los totales de mis eventos (Prioridad: P1)

**Objetivo**: los cuatro totales arriba de la lista.

**Prueba independiente**: con Liverpool, "Solo comisión", "Sin comisión", "Solo mis ventas" y "Con service charge", los totales siguen las mismas reglas que la tabla (E3, E6 a E8).

- [X] T018 [P] [US2] Crear `src/features/events/components/EventTotals.jsx`: "Eventos donde participás" con `formatCount(totals.events)` y "<n> próximos"; "Reservas" con "<n> vía tus links" solo con `linkReservations`; "Valor de las reservas" (solo con `value`) con "sin service charge" salvo con `includesServiceCharge`; "Tu comisión" (solo con `commission`), destacada como en el diseño, con "<monto> por confirmar" si `pendingCommission` es mayor que 0. Montos con `formatMoneyShort` y el completo en `title` y nombre accesible. 4 columnas desde 1024 px y 2 debajo, como Mi panel (FR-011, FR-012, FR-018)
- [X] T019 [US2] Mostrar `EventTotals` en `src/features/events/pages/EventsPage.jsx` arriba de la lista y, debajo de los filtros, "Actualizado hace <n> min" con `formatUpdatedAt` (A6, FR-022)

**Punto de control**: E3, E6, E7 y E8.

---

## Fase 5: Historia 3 - Filtrar por estado y por venue (Prioridad: P2)

**Objetivo**: filtros combinados que cambian la lista y los totales.

**Prueba independiente**: con Liverpool y "Listas largas", cada combinación de estado y venue muestra los eventos y totales que corresponden (E9 a E13).

- [X] T020 [P] [US3] Crear `src/features/events/components/EventFilters.jsx`: grupo de botones "Próximos", "En curso" y "Finalizados" (uno elegido, con `aria-pressed`) y el selector "Venue" con "Todos mis venues" y los `venues` de la respuesta; 44 px de alto como mínimo; en el celular los estados en una fila (pasan a otra si no entran) y el venue debajo a todo el ancho; desde 768 px, en una fila (FR-013, FR-018)
- [X] T021 [US3] En `src/features/events/pages/EventsPage.jsx`: conectar `EventFilters` con `useAffiliateEvents`; mientras llegan los datos nuevos, los anteriores siguen a la vista señalados como en actualización (`aria-busy`, como Mi panel); fila 6 de "Qué se muestra" (falla con datos: filtros y totales anteriores, error con "Reintentar" en lugar de la lista); fila 8 (sin resultados con `NoEvents`, y "Ver todos mis venues" vuelve a "Todos mis venues"); al cambiar de afiliado, los filtros vuelven a "Próximos" y "Todos mis venues" (D4, FR-013, FR-014, SC-002)

**Punto de control**: E9 a E13, E19 y E23; medir el cambio de filtro (E28, SC-002).

---

## Fase 6: Historia 4 - Llegar a Eventos y a las ventas de un evento (Prioridad: P2)

**Objetivo**: entrar a Eventos desde Mi panel y abrir las ventas de un evento.

**Prueba independiente**: desde Mi panel se llega a Eventos en cualquier ancho, y elegir un evento abre `/ventas?evento=<id>` con mouse, teclado o dedo (E14, E15).

- [X] T022 [US4] En `src/features/events/components/EventsTable.jsx` y `src/features/events/components/EventCards.jsx`: el nombre de cada evento es un `<Link to="/ventas?evento=<id>">` (con `encodeURIComponent`) con el nombre accesible "Ver ventas de <evento>"; su zona de clic cubre toda la fila o la tarjeta (pseudo-elemento `after:absolute after:inset-0` sobre la fila o tarjeta `relative`); foco visible en toda la fila o tarjeta; sin `onClick` en la fila (D7, D13, FR-015, FR-019, SC-003)
- [X] T023 [P] [US4] En `src/features/dashboard/components/LinkList.jsx`, agregar la propiedad opcional `footerLink: { to: string, label: string }`: un enlace al pie de la lista, a la izquierda, con el estilo de "Todos los links" y al menos 44 px de alto en el celular; documentarla en el JSDoc (D12, FR-004)
- [X] T024 [US4] En `src/features/dashboard/pages/DashboardPage.jsx`, pasar a "Mis eventos" `footerLink={{ to: '/eventos', label: 'Ver todos los eventos' }}` solo si `access.sections.events`, con un comentario que cite spec 005 FR-004 (A4, D12, FR-004). Va después de T023

**Punto de control**: E14, E15 y E20 (sin "Ver todos los eventos" con la sección apagada).

---

## Fase 7: Historia 5 - Entender estados sin datos (Prioridad: P3)

**Objetivo**: sin eventos próximos, sin eventos, error y pausa se entienden.

**Prueba independiente**: con "Sin eventos próximos", "Sin alcance", "Sin conexión" y "En pausa", cada caso muestra lo que corresponde (E16 a E18, E21).

- [X] T025 [US5] En `src/features/events/pages/EventsPage.jsx`, fila 7 de "Qué se muestra": con "Próximos", "Todos mis venues" y la lista vacía (pero `totals.events` mayor que 0), `NoEvents` en su variante sin próximos; "Ver en curso" y "Ver finalizados" cambian el filtro de estado (A2, FR-016)
- [X] T026 [US5] Revisar en `src/features/events/pages/EventsPage.jsx` que el vacío, el error con "Reintentar" y la pausa sigan la tabla "Qué se muestra" con todos los afiliados de `quickstart.md`, y que "Reintentar" vuelva a pedir la misma combinación de filtros (FR-016, FR-017)

**Punto de control**: E16 a E18 y E21.

---

## Fase 8: Cierre

**Objetivo**: accesibilidad, anchos, velocidad, privacidad, diseño y lo ya construido.

- [X] T027 [P] Accesibilidad con teclado y lector de pantalla: orden de foco título → filtros → lista; la tabla anuncia sus columnas y las tarjetas el nombre de cada dato; el estado y los montos abreviados se leen completos; el cambio de filtro se anuncia (región `aria-live` discreta o `aria-busy`) (E26, FR-019)
- [X] T028 [P] Anchos de 320, 375, 767, 768, 1024 y 1440 px con Liverpool, "Listas largas" y "Argentina": sin desplazamiento horizontal, totales en 2 o 4 columnas, tabla o tarjetas, alturas de 44 px (E24, E25, FR-018, SC-005)
- [X] T029 [P] Comparar con el diseño (nodo 6047:10195, por `figma-mcp-rs`) a 1440 px: espaciados, tipografías, colores de estado y totales, "$1.68M"; anotar en `plan.md` → "Diferencias con el diseño" lo que no coincida y no esté ya listado
- [X] T030 [P] Privacidad: build de producción sin mocks (`npm run build` y buscar `eventos-apagados` en `dist/`, debe dar 0 archivos); en el build con mocks, revisar las respuestas de "Solo comisión", "Sin comisión", "Solo mis ventas" y "Con service charge": sin porcentajes, bases, regla, service charge por reserva ni datos de clientes, y sin los campos que la configuración oculta (E27, FR-020, FR-021, SC-004)
- [X] T031 Velocidad con 4G normal (8,1 Mb/s, 165 ms), sin caché, build con mocks servido aparte: Eventos a la vista en menos de 3 s y cambio de filtro en menos de 2 s; si no se cumple, revisar el tamaño del bloque de `events` (E28, SC-001, SC-002)
- [X] T032 Regresión: escenarios de listas, navegación y barra inferior de Mi panel (spec 003) y navegación de Mis links (spec 004), con "Secciones apagadas", "Sin links" y "Listas largas"; la barra inferior sigue con 4 pestañas
- [X] T033 `npm run lint` y `npm run build` sin errores; sin imports entre features (salvo el uso ya existente de la configuración de `auth`), sin `../../`, sin TypeScript ni CSS nuevo; actualizar `MEMORY.md` con el estado de la feature 005 (Constitución, `AGENTS.md`)

---

## Dependencias

```text
Fase 1 ─► Fase 2 ─► Historia 1 ─┬─► Historia 2 ─┐
                                ├─► Historia 3 ─┼─► Historia 5 ─► Cierre
                                └─► Historia 4 ─┘
```

- **Historia 1**: solo necesita la base.
- **Historias 2, 3 y 4**: independientes entre sí; las tres tocan `EventsPage.jsx` (T019 y T021) o los componentes de la lista (T022), así que esas tareas van una después de otra.
- **Historia 5**: usa los filtros de la historia 3 ("Ver en curso", "Ver finalizados").
- `EventsPage.jsx` lo tocan T012, T017, T019, T021, T025 y T026; `EventsTable.jsx` y `EventCards.jsx`, T015, T016 y T022: van una después de otra.

## Ejemplos de trabajo en paralelo

- **Fase 1**: T001, T003 y T004 en paralelo; T002 después de T001 y T005 después de T004.
- **Fase 2**: T006, T010 y T011; después T007, T008 y T009, en ese orden; después T012 y T013.
- **Historia 1**: T014, T015 y T016; después T017.
- **Historias 2, 3 y 4**: T018, T020 y T023 en paralelo.
- **Cierre**: T027 a T030 en paralelo; T031 a T033 al final.

## Estrategia

1. **Primera entrega**: fases 1 a 3. Eventos muestra la lista con sus datos.
2. **Segunda entrega**: historias 2 y 3. Totales y filtros.
3. **Tercera entrega**: historias 4 y 5. Paso a Ventas, enlace desde Mi panel y estados sin datos.
4. **Cierre**: fase 8.

## Fuera de estas tareas

- Filtrar Ventas por el evento de la dirección: spec de Ventas (4.4).
- Conexión con la API real: Fase 10.
- SC-003 con 50 eventos reales: se mide con el backend real; con los mocks se verifica con "Listas largas".

## Fase 9: Convergencia

- [X] T034 Pedir aprobación y registrar como agregado A11 en `plan.md` el texto "Actualizando…" que reemplaza a "Actualizado hace <n> min" mientras llegan los datos de otro filtro en `src/features/events/pages/EventsPage.jsx` (el mismo de Mi panel, spec 003), o quitarlo y dejar solo la opacidad y `aria-busy` si no se aprueba, según FR-022 y A6 (unrequested)

## Fase 10: Conexión con el backend (2026-12-22)

**Objetivo**: usar el contrato real ([contracts/api.md](./contracts/api.md)) con sus nombres, con los mocks en la misma forma, y las decisiones del 2026-12-22. Plan › "Conexión con el backend"; decisiones D14 a D19. Depende de la Phase 22 del backend.

**Prueba independiente**: escenarios E1 a E31 con mocks, E32 contra el backend local y E33 contra una API simulada.

- [X] T035 [P] Sumar `with_service_charge` y `with_extras` a `src/features/auth/schemas/affiliate-access.schema.js` y a `src/features/auth/mocks/affiliate-access.mock.js`; en `src/mocks/affiliates.js`, `includesExtras`, los afiliados "Con extras" y "Muchos eventos" al final de la lista, para no correr los ids de los demás (D17, A13, FR-010, FR-023)
- [X] T036 [P] Reescribir `src/features/events/schemas/events.schema.js` con la forma de [data-model.md](./data-model.md), con sus `@typedef` y el esquema de los venues del alcance (D14, D15, FR-005, FR-006, FR-008, FR-024)
- [X] T037 Reescribir `src/features/events/mocks/events.mock.js` con `mockResponse` y `mockError`: ids numéricos por posición, tres estados sin superponerse, sin límite de 12 meses, totales por estado y venue con `counts` fijo, páginas de 25, eventos sin estacionamientos, venues del alcance, 403 `19028` y `19029` y 404 (depende de T035 y T036; FR-003, FR-009, FR-013, FR-023, FR-024)
- [X] T038 Reescribir `src/features/events/api/events.api.js`: `eventos` y `alcance` con `unwrap` y el esquema, también para los mocks (depende de T036 y T037; D14, D16, FR-021, FR-023)
- [X] T039 En `src/features/events/hooks/`: `useAffiliateEvents.js` con la página, el acceso perdido y la hora de llegada de las cifras; crear `useEventVenues.js` (depende de T038; D16, D18, FR-001, FR-013, FR-016, FR-022, FR-024)
- [X] T040 [P] En `src/features/events/utils/event-format.js`: "0 estacionamientos", `link_sales` y la nota de los montos según `with_service_charge` y `with_extras` (depende de T036; FR-005, FR-006, FR-010, A8)
- [X] T041 [US1] [US2] [US3] En `src/features/events/components/`: nombres nuevos en `EventsTable.jsx`, `EventCards.jsx`, `EventTotals.jsx`, `EventFilters.jsx`, `EventStatusLabel.jsx`, `EventLink.jsx` y `NoEvents.jsx`; la tabla y las tarjetas reciben el foco al cambiar de página (depende de T036 y T040; FR-005, FR-011, FR-012, FR-013, FR-015, FR-018, FR-019, FR-024)
- [X] T042 [US3] En `src/features/events/pages/EventsPage.jsx`: venues del alcance, 404, páginas con `Pagination`, vuelta a la primera página, nota y hora de llegada (depende de T039 a T041; FR-010, FR-013, FR-014, FR-016, FR-022, FR-024, A12)
- [X] T043 [US4] En `src/features/sales/mocks/sales.mock.js`, ids de venues y eventos por posición en el catálogo, para que `/ventas?evento=<id>` elija el evento (D19, FR-015)
- [X] T044 Buscar restos del contrato propuesto en `src/features/events/` y `src/mocks/`; `npm run lint`, `npm run build` y revisar que el build no contenga mocks (depende de T042 y T043; Constitución VI)
- [X] T045 Con mocks, recorrer E1 a E31 de `quickstart.md`, también a 320, 375, 768, 1024 y 1440 px, y confirmar que Mi panel, Mis links y Ventas siguen igual (depende de T044; FR-018, FR-019, SC-005)
- [X] T046 E32 (solo consultas) y E33; corregir el contrato si algo difiere y actualizar el estado de `spec.md` y `MEMORY.md` (depende de T045 y de la Phase 22 del backend; FR-020, FR-021, FR-023, SC-004)
  - 2026-12-22: E33 hecho. Las respuestas reales del afiliado 21 (402 eventos, tres estados) cumplen el esquema y se ven bien servidas por una API simulada. La pantalla con sesión iniciada contra el backend local (E32) la probó el usuario.

**Orden**: T035 y T036 → T037 → T038 → T039 y T040 → T041 → T042 → T043 → T044 → T045 → T046.

## Fase 11: Convergencia

- [X] T047 En `src/features/events/pages/EventsPage.jsx`, decidir "Todavía no participás en eventos." solo con los datos de los filtros elegidos: al volver a "Todos mis venues" desde un venue sin eventos, siguen los filtros y, si falla, el error con "Reintentar", según FR-016 (contradicts)
- [X] T048 En `src/features/events/pages/EventsPage.jsx`, no decir que no hay eventos del filtro nuevo hasta que llegue su respuesta, según FR-016 (partial)
- [X] T049 En `src/features/events/pages/EventsPage.jsx`, llevar el foco al título de la lista también al volver a una página ya cargada, y que no salte al cambiar un filtro después, según FR-019 y D18 (partial)

## Fase 12: Nota sobre el valor de las reservas (2026-12-22)

- [X] T050 [US1] En `src/features/events/utils/event-format.js` y `src/features/events/pages/EventsPage.jsx`, la nota habla del valor de las reservas y no aparece si el afiliado no ve el valor; probar E5, E6, E31 y E34 (FR-010, A8)
