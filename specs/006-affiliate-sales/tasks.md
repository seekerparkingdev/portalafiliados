# Tareas: Ventas

**Entrada**: documentos de `specs/006-affiliate-sales/`

**Requisitos previos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Pruebas**: no hay tareas de pruebas automáticas, porque la spec no las pide y el proyecto no tiene test runner. Cada fase se valida con los escenarios (E1 a E32) de `quickstart.md`.

## Formato: `[ID] [P?] [Historia?] Descripción`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin depender de tareas sin terminar de su fase)
- **[US1] a [US5]**: historia de usuario de la spec
- **A1 a A11**: agregados del plan, aprobados por el usuario el 2026-12-18
- **D1 a D13**: decisiones de `research.md`

**Reglas para todas las tareas**: textos exactos de la spec, el diseño o los agregados; estilos solo con clases de Tailwind y tokens (un valor arbitrario lleva un comentario que lo justifica); imports con `@/`; `features/sales` no importa nada de otra feature (salvo la configuración de `auth`, como las demás secciones); contratos con JSDoc; comentarios en español; ningún dato falso en `.jsx`; nunca porcentajes, bases ni tipo de regla de comisión; el cliente se muestra tal como llega y nunca se guarda ni se registra.

---

## Fase 1: Preparación

**Objetivo**: la configuración conoce «Detalle por reserva» y las piezas compartidas están en `src/`, sin cambiar lo que se ve en Mi panel ni en Eventos.

- [X] T001 Agregar `sales: z.boolean()` a `sections` en `src/features/auth/schemas/affiliate-access.schema.js` y a su `@typedef` ("Si Seeker activó «Detalle por reserva»: habilita Ventas") (D2, FR-001)
- [X] T002 En `src/mocks/affiliates.js`: `sections.sales: true` en `FULL_ACCESS` y en `NO_LINKS`; `sales: false` en "Secciones apagadas" y `sales: true` en "Eventos apagados" (los dos reemplazan `sections` completo); agregar los afiliados "Sin detalle por reserva" (`sin-detalle-por-reserva`, `sections: { links: true, payments: true, events: true, sales: false }`), "Comisión solo por sus ventas" (`comision-solo-propias`, `behavior.commissionOnlyOwn`) y "Falla la descarga" (`falla-la-descarga`, `behavior.salesExportFails`); agregar `salesFail: true` a "Sin conexión"; documentar `salesFail`, `salesExportFails` y `commissionOnlyOwn` en `MockBehavior` y sumar la spec 006 al comentario de cabecera (A10, FR-025). Va después de T001
- [X] T003 [P] Mover `createCustomRangeSchema` y el `@typedef CustomRange` de `src/features/dashboard/schemas/dashboard.schema.js` a `src/utils/period.js` (sin cambiar sus reglas ni mensajes) y mover `src/features/dashboard/components/CustomRangeForm.jsx` a `src/components/CustomRangeForm.jsx`, importando el esquema desde `@/utils/period`; actualizar los imports y los `import(...)` de JSDoc en `DashboardFilters.jsx`, `useDashboardFilters.js` y `dashboard.schema.js`; borrar los originales (aprobado, D7)
- [X] T004 [P] Mover `src/features/events/components/ShortMoney.jsx` a `src/components/ShortMoney.jsx` y actualizar los imports de `EventTotals.jsx`, `EventsTable.jsx` y `EventCards.jsx`; borrar el original (aprobado, D7)
- [X] T005 [P] En `src/app/sections.js`, la sección Ventas pasa a `isEnabled: (access) => access.sections.sales`, con un comentario que cite spec 006 FR-001; actualizar el comentario de la lista ("Mi panel está siempre; Ventas, con «Detalle por reserva»") (D3)

**Punto de control**: `npm run lint` y `npm run build` pasan; Mi panel ("Personalizado") y Eventos ("$1.68M") se ven igual; "Secciones apagadas" y "Sin detalle por reserva" no ven Ventas en el encabezado ni en la barra inferior y `/ventas` los lleva a `/panel` (E18).

---

## Fase 2: Base común

**Objetivo**: esquema, mocks, API, consultas y página con carga y error.

**⚠️ Ninguna historia puede empezar hasta terminar esta fase.**

- [X] T006 [P] Crear `src/features/sales/schemas/sales.schema.js` con Zod y `@typedef` según `data-model.md`. `SalesQuery`: `dateFrom` y `dateTo` `AAAA-MM-DD`, `venueId` y `eventId` textos opcionales, `origin` `all` | `links` | `event` opcional, `status` `all` | `pending` | `confirmed` | `cancelled` opcional, `page` entero ≥ 1. `SalesPage`: `totals`, `sales`, `page` entero ≥ 1, `pageSize` entero ≥ 1, `totalRows` entero ≥ 0, `updatedAt` fecha y hora ISO con zona. `SalesTotals`: `reservations` y `cancelledReservations` enteros ≥ 0; `linkReservations` entero ≥ 0 opcional; `value`, `commission` y `pendingCommission` montos ≥ 0 opcionales. `Sale`: `id` y `code` textos; `createdAt` fecha y hora ISO con zona; `event` `{ id, name }` opcional; `venue` `{ id, name }`; `customer` texto; `origin` `links` | `event` opcional; `amount` y `commission` montos ≥ 0 opcionales; `commissionStatus` `pending` | `confirmed` | `cancelled` opcional. Reglas con `superRefine`: "ids únicos"; "`sales.length` ≤ `pageSize` y `totalRows` ≥ `sales.length`"; "`value`/`amount`, `commission`/`pendingCommission`/`commissionStatus` y `linkReservations`/`origin` presentes o ausentes en forma pareja entre totales y filas"; "`commission` es 0 si `commissionStatus` es `cancelled`". `SalesScope`: `venues` `{ id, name }` y `events` `{ id, name, venueId }`. Sin campos de porcentaje, base, regla ni service charge (FR-006, FR-010, FR-011, FR-022)
- [X] T007 Crear `src/features/sales/mocks/sales.mock.js` con `getAffiliateSales(affiliateId, query)`, `getSalesScope(affiliateId)` y `getSalesExport(affiliateId, query)`, con `simulateLatency` y validados con `parseExact`. Reservas deterministas por afiliado y día (sin aleatoriedad: derivadas del id del afiliado, la fecha y el evento) a partir de los venues y eventos de `src/mocks/scopes.js` según `behavior.scope` (D11): entre 0 y unas 130 por día en "Listas largas" (miles por mes) y unas 15 por día en los demás; `createdAt` en la zona del país (`getToday` de `src/utils/period.js`), nunca futuras; códigos "SK-" de 6 dígitos; clientes ya enmascarados ("J*** M.") de una lista fija de iniciales; algunas reservas sin evento (estadías del venue); orígenes `links` y `event`; estado `pending` si la reserva es de los últimos 2 días o de un evento sin terminar, `cancelled` en una de cada 25 (con comisión 0), si no `confirmed`; comisión de `links` mayor que la de `event`, y la de `event` en 0 con `behavior.commissionOnlyOwn`. Filtra por fechas, venue, evento, origen y estado; ordena de la más nueva a la más vieja; páginas de 50; totales de todas las filas filtradas (`reservations` sin las anuladas, `cancelledReservations`, `linkReservations`, `value`, `commission`, `pendingCommission`); `updatedAt` hace 5 minutos. Configuración (como el mock de Eventos): sin `amount` ni `value` con `commissionMode: 'amount'`; sin `commission`, `pendingCommission` ni `commissionStatus` con `'none'` (e ignora `status`); `origin` y `linkReservations` solo con `sharesLinks && canChooseOrigin` (si no, ignora `origin`); con `sharesLinks && !canChooseOrigin` solo las de links; sin `sharesLinks`, todas las del evento; `neverSold` y alcance vacío sin reservas. `getSalesExport` arma el CSV con las mismas filas filtradas (todas las páginas) según `contracts/api.md` (columnas visibles, montos como números, fechas `AAAA-MM-DD HH:MM`, BOM) y devuelve un `Blob` `text/csv`; falla con `behavior.salesExportFails`. Errores: `SECTION_DISABLED` (403) sin `sections.sales`; `AFFILIATE_FORBIDDEN` (403) si no existe; `NETWORK_ERROR` con `salesFail`, y con `failsAfterFirst` desde la segunda consulta; `VALIDATION_ERROR` (422) con venue o evento fuera del alcance, más de 12 meses o página inexistente. En pausa responde igual (FR-007, FR-010, FR-011, FR-012, FR-017, FR-022, FR-025, `contracts/api.md`)
- [X] T008 Crear `src/features/sales/api/sales.api.js` con `getAffiliateSales(affiliateId, query)`, `getSalesScope(affiliateId)` y `getSalesExport(affiliateId, query)`: con `VITE_USE_MOCKS` importa el mock; si no, `apiClient` a `GET /affiliates/:id/sales` (sin los filtros en "todos"), `GET /affiliates/:id/scope` y `GET /affiliates/:id/sales/export.csv` con `responseType: 'blob'` y sin `page`; las respuestas JSON se validan con el esquema (D5, D6, D8, `contracts/api.md`)
- [X] T009 Crear `src/features/sales/hooks/useAffiliateSales.js`: consulta `['affiliate-sales', affiliateId, query]` con `placeholderData: keepPreviousData`; conserva los últimos datos recibidos para mostrarlos si falla un cambio (como `useAffiliateEvents`) y devuelve si está mostrando datos anteriores; con `SECTION_DISABLED` invalida `['affiliate-access', affiliateId]` para que `AffiliateAccessGate` lleve a `/panel`, con un comentario que lo explique (D4, FR-003, FR-016)
- [X] T010 [P] Crear `src/features/sales/hooks/useSalesScope.js`: consulta `['sales-scope', affiliateId]` con `getSalesScope` (D6)
- [X] T011 [P] Crear `src/features/sales/utils/sale-format.js` con `formatSaleDate(createdAt, country, today)`: fecha y hora en la zona del país ("20 oct 14:02", mes corto sin punto, 24 h), con el año si no es el del día de hoy ("20 oct 2025 14:02"); usar las zonas de `src/utils/period.js` (exportarlas si hace falta) (D10, casos límite)
- [X] T012 Crear `src/features/sales/pages/SalesPage.jsx`: recibe la configuración con `useOutletContext`; título "Ventas" y el texto de FR-005 (sin ", incluidas las que no vinieron de tus links" si `sharesLinks && !canChooseOrigin`); según las filas 3 y 4 de "Qué se muestra" del plan: error sin datos con "No pudimos cargar tus ventas", "Revisá tu conexión y probá de nuevo." y "Reintentar"; indicador de carga. Todos los roles ven lo mismo y con el afiliado en pausa se ve igual (A3, FR-004, FR-005, FR-021)
- [X] T013 Mostrar `SalesPage` en `/ventas`: agregarla con `React.lazy` en `src/app/pages.js` y reemplazar en `src/app/router.jsx` el aviso provisional de `/ventas`, dentro de `AffiliateAccessGate` (`contracts/routes.md`)

**Punto de control**: "Sin conexión" muestra el error con "Reintentar"; Liverpool ve el título y la carga; "Sin detalle por reserva" no llega a la página (E18, E20).

---

## Fase 3: Historia 1 - Ver cada reserva (Prioridad: P1) 🎯 Primera entrega

**Objetivo**: la lista de reservas con sus datos, como tabla desde 768 px y como tarjetas debajo.

**Prueba independiente**: con Liverpool, "Comisión solo por sus ventas" y las configuraciones de comisión, cada reserva muestra fecha, número, evento y venue, cliente enmascarado, origen, monto, comisión y estado (E1 a E4, E6).

- [X] T014 [P] [US1] Crear `src/features/sales/components/CommissionStatusLabel.jsx`: "Por confirmar", "Confirmada" o "Anulada" como texto dentro de una etiqueta con los colores del diseño (por confirmar con los de advertencia, confirmada con los de éxito y anulada con los de error del tema; si falta un color, usar los tokens existentes y anotarlo) (FR-011)
- [X] T015 [P] [US1] Crear `src/features/sales/components/OriginLabel.jsx`: "Vía tu link" (`links`) o "Venta del evento" (`event`) en la etiqueta gris del diseño (FR-008)
- [X] T016 [US1] Crear `src/features/sales/components/SalesTable.jsx` (desde 768 px, `max-md:hidden`): `<table>` con `<caption>` oculta visualmente ("Reservas"), enfocable con `tabIndex={-1}` para D13, y `<th scope="col">` "Fecha", "Reserva", "Evento · venue", "Cliente", "Origen" (solo con `canChooseOrigin`), "Monto" (solo si llega `amount`), "Tu comisión" y "Estado" (solo si llega `commission`). Fecha con `formatSaleDate`; "#" + `code`; evento en negrita con el venue debajo, o solo el venue si no hay evento; cliente tal como llega; monto con `formatMoney` ("$540"); comisión siempre con 2 decimales ("$0.00", "$16.20", "$4.05"), en el color del diseño, con una opción nueva de `formatMoney` en `src/utils/results-format.js` (p. ej. `{ cents: "always" }`) que no cambia su uso actual; nombres largos pasan de línea sin cortar palabras ni desplazar la página; debajo, "Los datos de clientes se muestran parcialmente por privacidad."; espaciados y tipografías del diseño (nodo 5357:26117). Va después de T014 y T015 (FR-006, FR-007, FR-008, FR-010, FR-012)
- [X] T017 [P] [US1] Crear `src/features/sales/components/SalesCards.jsx` (menos de 768 px, `md:hidden`): lista con una tarjeta por reserva: evento (o venue) y `CommissionStatusLabel`; venue; fecha y "#código"; cliente y `OriginLabel`; y "Monto" y "Tu comisión" con su nombre en una lista de definición, con las mismas reglas de columnas y de formato que la tabla (comisión con 2 decimales); la nota de privacidad debajo (A7, FR-023)
- [X] T018 [US1] En `SalesPage.jsx`, con datos: tabla y tarjetas con las reservas de la página 1 y los filtros iniciales de `data-model.md` (sin control todavía), según la fila 8 de "Qué se muestra"; "Descargar CSV" visible y deshabilitado hasta la historia 4 (FR-005, FR-006)

**Punto de control**: E1 a E4 y E6 en tabla (1440 px) y tarjetas (375 px). Medir la velocidad de la primera carga (E30).

---

## Fase 4: Historia 2 - Ver los totales (Prioridad: P1)

**Objetivo**: los tres totales arriba de la lista.

**Prueba independiente**: con Liverpool y las configuraciones de comisión, los totales coinciden con las reservas simuladas de los mismos filtros (E5, E6).

- [X] T019 [P] [US2] Crear `src/features/sales/components/SalesTotals.jsx`: "Reservas" con `formatCount` y, debajo, "<n> vía tus links" (si llega `linkReservations`) y "<n> anuladas no se cuentan" (si `cancelledReservations` > 0); "Valor de las reservas" con `ShortMoney` de `src/components` (si llega `value`); "Tu comisión" destacada con los colores del diseño y "<monto> por confirmar" si `pendingCommission` > 0 (si llega `commission`). Tres columnas desde 768 px y una debajo; tipografías del diseño (FR-018)
- [X] T020 [US2] En `SalesPage.jsx`, los totales entre los filtros y la lista, y "Actualizado hace <n> min" (con `formatUpdatedAt` y `useNow`, como Eventos) debajo de los filtros (A5, FR-018, FR-019)

**Punto de control**: E5 y E6.

---

## Fase 5: Historia 3 - Filtrar y recorrer las reservas (Prioridad: P2)

**Objetivo**: cinco filtros, "Filtros (n)" en el celular y páginas.

**Prueba independiente**: con Liverpool y "Listas largas", cada filtro cambia la lista y los totales, y las páginas recorren todas las reservas (E7 a E12, E21).

- [X] T021 [US3] Crear `src/features/sales/hooks/useSalesFilters.js`: filtros y página en el estado de la página, con los iniciales de `data-model.md` ("Este mes" con `getPeriodDates`, todos los demás en "todos", página 1); período elegido y aplicado por separado, como `useDashboardFilters` ("Personalizado" cambia los resultados recién al aplicar un rango); un venue o evento que no está en el alcance vuelve a "todos", y un evento de otro venue también; elegir un venue borra el evento si no es de ese venue; cualquier cambio de filtro vuelve a la página 1; devuelve la `SalesQuery` (sin `origin` si no `canChooseOrigin`, sin `status` con "No ver comisión") y cuántos filtros están en uso además del período (FR-013, FR-014, FR-017)
- [X] T022 [US3] Crear `src/features/sales/components/SalesFilters.jsx`: selectores `SelectField` "Período" ("Esta semana", "Este mes", "Personalizado"), "Venue" ("Todos mis venues"), "Evento" ("Todos mis eventos", solo los del venue elegido), "Origen" ("Todas", "Vía tus links", "Ventas del evento"; solo con `canChooseOrigin`) y "Estado" ("Todos", "Por confirmar", "Confirmada", "Anulada"; no con "No ver comisión"); con "Personalizado", `CustomRangeForm` de `src/components` debajo de la fila. Desde 768 px, en una fila como el diseño (pasan a otra si no entran); debajo, el período y un botón "Filtros (n)" con `aria-expanded` y `aria-controls` que despliega los demás uno debajo del otro (cerrado al abrir la página). Todos de 44 px de alto como mínimo; sin venues y eventos (cargando o si falló su consulta) solo ofrecen "todos", sin aviso, igual que Mi panel (decisión del análisis del 2026-12-18); "Reintentar" de la lista vuelve a pedirlos (A6, A11, D9, FR-013, FR-023, FR-024)
- [X] T023 [P] [US3] Crear `src/features/sales/components/SalesPagination.jsx`: "Mostrando <desde>–<hasta> de <total>" con `formatCount` en una región `aria-live="polite"`, y botones "Anterior" y "Siguiente" (deshabilitados en la primera y la última página), de 44 px de alto como mínimo; no se muestra con una sola página (A4, FR-017)
- [X] T024 [US3] En `SalesPage.jsx`: conectar `useSalesFilters`, `useSalesScope`, `SalesFilters` y `SalesPagination`; mientras llegan otros datos, los anteriores a la vista con opacidad reducida, `aria-busy` y "Actualizando…" en lugar de "Actualizado hace…" (A5); si falla un cambio, filtros y totales anteriores y el error con "Reintentar" en lugar de la lista (fila 5 de "Qué se muestra"); "Reintentar" vuelve a pedir también los venues y eventos si su consulta falló; al cambiar de página, la página sube al comienzo de la lista y el foco va al título de la tabla (o de la lista de tarjetas) (D4, D13, FR-016, FR-017)

**Punto de control**: E7 a E12 y E21; E11 con teclado.

---

## Fase 6: Historia 4 - Llegar desde Eventos y descargar (Prioridad: P2)

**Objetivo**: abrir Ventas desde un evento, Eventos según «Detalle por reserva» y la descarga del CSV.

**Prueba independiente**: clic en un evento de Eventos con Liverpool; Eventos con "Sin detalle por reserva"; descarga con distintas configuraciones y con "Falla la descarga" (E13 a E18).

- [X] T025 [US4] En `useSalesFilters.js`: si la dirección trae `evento` y el evento está en el alcance, los filtros iniciales son ese evento, su venue y "Personalizado" de `getOldestStart(hoy)` a hoy (los últimos 12 meses); con el alcance cargado, la dirección vuelve a `/ventas` con `replace` (sin sumar un paso al historial); un `evento` que no está en el alcance se ignora (D12, FR-015, casos límite)
- [X] T026 [P] [US4] En `src/features/events/components/EventsTable.jsx` y `EventCards.jsx`: recibir `canOpenSales` (de `access.sections.sales`); sin él, el nombre del evento es texto en negrita sin `EventLink`, y la tarjeta no es enlace. En `src/features/events/pages/EventsPage.jsx`, pasar `canOpenSales` y omitir "Clic en un evento → Ventas filtradas por ese evento." de la nota sin «Detalle por reserva» (A9, FR-002)
- [X] T027 [P] [US4] Crear `src/features/sales/hooks/useDownloadSales.js`: mutación de TanStack Query que pide `getSalesExport(affiliateId, query sin page)` y lo guarda con `saveFile` de `src/utils/download-file.js` como `ventas-<affiliateId>-<dateFrom>-<dateTo>.csv` (D8, FR-020)
- [X] T028 [US4] Crear `src/features/sales/components/DownloadSalesButton.jsx` con el estilo secundario del diseño: "Descargar CSV"; mientras se prepara, "Preparando…" y deshabilitado; si falla, un aviso (`Alert`) "No pudimos descargar el CSV." con "Reintentar", sin tocar la lista. 44 px de alto; a todo el ancho debajo de 768 px. Conectarlo en `SalesPage.jsx` con la `SalesQuery` actual, habilitado en las filas 6 a 8 de "Qué se muestra" (A8, FR-020, FR-024)

**Punto de control**: E13 a E18.

---

## Fase 7: Historia 5 - Entender estados sin datos (Prioridad: P3)

**Objetivo**: sin reservas, sin resultados, error y pausa.

**Prueba independiente**: "Sin ventas", "Sin alcance", filtros sin resultados, "Sin conexión", "Falla al filtrar" y "En pausa" (E12, E20 a E23).

- [X] T029 [P] [US5] Crear `src/features/sales/components/NoSales.jsx` con dos variantes: sin reservas en el período, "No hay reservas en este período." y "Probá con otro período."; sin resultados, "No hay reservas con estos filtros." con el botón "Ver todas" (44 px de alto como mínimo) (A1, A2, FR-021)
- [X] T030 [US5] En `SalesPage.jsx`: con `totalRows` 0, totales en cero y `NoSales` según las filas 6 y 7 de "Qué se muestra" (sin reservas si venue, evento, origen y estado están en "todos"; si no, sin resultados); "Ver todas" vuelve a todos los venues, eventos, orígenes y estados y mantiene el período (agregar esa acción a `useSalesFilters.js`); verificar que con el afiliado en pausa todo se ve igual (FR-021, US5)

**Punto de control**: E12, E20 a E23 y E26.

---

## Fase 8: Cierre

**Objetivo**: accesibilidad, anchos, velocidad, privacidad, diseño y lo ya construido.

- [X] T031 [P] Accesibilidad con teclado y lector de pantalla: orden de foco descarga → filtros (o "Filtros (n)") → lista → páginas; la tabla anuncia sus columnas y las tarjetas el nombre de cada dato; estado, origen y montos abreviados se leen completos; "Mostrando…" y el cambio de filtro se anuncian (E28, FR-024)
- [X] T032 [P] Anchos de 320, 375, 767, 768, 1024 y 1440 px con Liverpool, "Listas largas" y "Argentina": sin desplazamiento horizontal, filtros en fila o con "Filtros (n)", totales en 3 columnas o en una, tabla o tarjetas, alturas de 44 px (E24, E27, FR-023, SC-006)
- [X] T033 [P] Comparar con el diseño (nodo 5357:26117, por `figma-mcp-rs`) a 1440 px: espaciados, tipografías, colores de estados, origen y totales; anotar en `plan.md` → "Diferencias con el diseño" lo que no coincida y no esté ya listado
- [X] T034 [P] Privacidad: build de producción sin mocks (`npm run build` y buscar `sin-detalle-por-reserva` en `dist/`, debe dar 0 archivos); en el build con mocks, revisar las respuestas y los CSV de "Solo comisión", "Sin comisión", "Solo mis ventas" y "Sin links": sin porcentajes, bases, regla, service charge por reserva ni clientes sin enmascarar, y sin los campos que la configuración oculta; el cliente no se escribe en la consola ni en el almacenamiento del navegador (E6, E16, E32, FR-007, FR-022, SC-004)
- [X] T035 Velocidad con 4G normal (8,1 Mb/s, 165 ms), sin caché, build con mocks servido aparte: Ventas a la vista en menos de 3 s; cambio de filtro o de página en menos de 2 s; CSV de un mes de "Listas largas" en menos de 10 s y con las mismas filas que la lista. Si no se cumple, revisar el tamaño del bloque de `sales` (E30, E31, SC-001, SC-002, SC-005)
- [X] T036 Regresión: período "Personalizado", navegación y barra inferior de Mi panel (spec 003), y E1 a E10 de Eventos (spec 005) con Liverpool, "Sin detalle por reserva" y "Secciones apagadas"; la barra inferior muestra solo las secciones habilitadas; con las cuentas Admin, Finanzas y Lectura, las tres ven Ventas y descargan el CSV (E29, FR-004)
- [X] T037 `npm run lint` y `npm run build` sin errores; sin imports entre features (salvo la configuración de `auth`), sin `../../`, sin TypeScript ni CSS nuevo; actualizar `MEMORY.md` con el estado de la feature 006 (Constitución, `AGENTS.md`)

---

## Dependencias

```text
Fase 1 ─► Fase 2 ─► Historia 1 ─┬─► Historia 2 ─┐
                                ├─► Historia 3 ─┼─► Historia 5 ─► Cierre
                                └─► Historia 4 ─┘
```

- **Historia 1**: solo necesita la base.
- **Historias 2 y 3**: independientes entre sí; las dos tocan `SalesPage.jsx` (T020 y T024), así que esas tareas van una después de otra.
- **Historia 4**: T025 necesita `useSalesFilters.js` (T021); T026 y T027 no dependen de otras historias.
- **Historia 5**: usa los filtros de la historia 3 ("Ver todas").
- `SalesPage.jsx` lo tocan T012, T018, T020, T024, T028 y T030; `useSalesFilters.js`, T021, T025 y T030: van una después de otra.

## Ejemplos de trabajo en paralelo

- **Fase 1**: T001, T003, T004 y T005 en paralelo; T002 después de T001.
- **Fase 2**: T006, T010 y T011; después T007, T008 y T009, en ese orden; después T012 y T013.
- **Historia 1**: T014, T015 y T017; después T016 y T018.
- **Historias 2, 3 y 4**: T019, T023, T026 y T027 en paralelo.
- **Cierre**: T031 a T034 en paralelo; T035 a T037 al final.

## Estrategia

1. **Primera entrega**: fases 1 a 3. Ventas muestra las reservas con sus datos, solo para quien tiene «Detalle por reserva».
2. **Segunda entrega**: historias 2 y 3. Totales, filtros y páginas.
3. **Tercera entrega**: historias 4 y 5. Llegada desde Eventos, CSV y estados sin datos.
4. **Cierre**: fase 8.

## Fuera de estas tareas

- Conexión con la API real y los pedidos de `contracts/api.md`: cuando cierre el backend.
- SC-003 y SC-005 con datos reales: se miden con el backend; con los mocks se verifican con "Listas largas".

---

## Fase 9: Convergencia

- [X] T038 En `src/features/sales/components/SalesTable.jsx`, hacer que la tabla entre completa de 768 a 1023 px: fechas, montos y títulos de columna pasan de línea donde haga falta (sin cortar palabras), sin columnas recortadas por la caja ni desplazamiento de la página; verificar con "Listas largas" a 768 y 1024 px que el ancho de la tabla no supere el de su caja, según FR-023, SC-006 y plan: comportamiento responsivo (partial)
- [X] T039 En `src/features/sales/mocks/sales.mock.js`, dejar "Por confirmar" la comisión de las reservas de un evento hasta 48 h después de que termina (no solo mientras está en curso), según FR-011 y la regla de 48 h de `AGENTS.md` (T007) (contradicts)
- [X] T040 En `src/features/sales/mocks/sales.mock.js`, subir "Listas largas" a unas 5.000 reservas por mes y repetir E31 (CSV de un mes en menos de 10 s, mismas filas que la lista) y E30 (carga y filtros), según SC-005 y T007 (partial)

## Fase 10: Convergencia

- [X] T041 En `src/features/sales/components/CommissionStatusLabel.jsx` y `OriginLabel.jsx`, dejar que el texto pase de línea solo de 768 a 1023 px (la tabla) y mantenerlo en una línea en las tarjetas del celular y desde 1024 px; verificar con "Listas largas" a 320 px que "Por confirmar" ocupa una línea, y a 768 px que la tabla sigue sin superar su caja, según A7, T038 y FR-023 (partial)

## Fase 11: Conexión con el backend (2026-12-22)

**Objetivo**: usar el contrato real ([contracts/api.md](./contracts/api.md)), con los mocks en la misma forma, y las decisiones del 2026-12-22. Decisiones D14 a D18. Depende de la Phase 24 del backend.

**Prueba independiente**: E1 a E35 con mocks, E36 con API simulada y E37 contra el backend local.

- [X] T042 Reescribir `src/features/sales/schemas/sales.schema.js` con la forma de [data-model.md](./data-model.md) (D14, FR-006, FR-009, FR-010, FR-018)
- [X] T043 Reescribir las respuestas de `src/features/sales/mocks/sales.mock.js` y sumar "CSV grande" a `src/mocks/affiliates.js` (depende de T042; D14, D17, A13, FR-025)
- [X] T044 Reescribir `src/features/sales/api/sales.api.js` con las seis operaciones (depende de T042 y T043; D14, D16, D17, FR-014)
- [X] T045 En `src/features/sales/hooks/`: `useAffiliateSales.js` (acceso perdido y hora de llegada), `useSalesScope.js` (venues y eventos), `useSalesFilters.js` ("Todas las fechas") y `useDownloadSales.js` (espera del CSV) (depende de T044; D15 a D18, FR-003, FR-013, FR-015, FR-019, FR-020)
- [X] T046 [US1] [US2] [US3] En `src/features/sales/components/` y `utils/sale-format.js`: nombres nuevos, número de respaldo y la opción "Todas las fechas" (depende de T042; FR-006, FR-011, FR-013, FR-018, A12)
- [X] T047 [US3] [US5] En `src/features/sales/pages/SalesPage.jsx`: 404, hora de llegada, foco y avisos sin adelantarse a la respuesta (depende de T045 y T046; D18, FR-016, FR-017, FR-021, FR-024)
- [X] T048 `npm run lint`, `npm run build`, build sin mocks y sin restos del contrato propuesto (depende de T047; Constitución VI)
- [X] T049 Recorrer E1 a E36, también de 320 a 1440 px, y repetir Eventos, Mis links y Mi panel (depende de T048; FR-023, SC-001, SC-002, SC-004 a SC-006)
- [X] T050 E37; actualizar el estado de `spec.md` y `MEMORY.md` (depende de T049 y de la Phase 24 del backend; FR-020, SC-003)

**Orden**: T042 → T043 → T044 → T045 y T046 → T047 → T048 → T049 → T050.

## Fase 12: Convergence (2026-12-22)

Correcciones de la revisión de la Fase 11.

- [X] T051 En `useSalesFilters.js`, `useSalesScope.js` y `SalesPage.jsx`: si fallan los eventos, error con "Reintentar" sin perder el evento de la dirección; mientras se resuelve, no mostrar cifras de otro período ni permitir el CSV per FR-015, FR-021 (partial)
- [X] T052 En `SalesPage.jsx`: "Descargar CSV" sigue disponible si falla una actualización con la lista a la vista per FR-020, plan: «Qué se muestra» (partial)
- [X] T053 En `useDownloadSales.js`: un corte momentáneo al consultar el CSV no lo descarta per FR-020, plan: D17 (partial)
- [X] T054 En `useSalesFilters.js`: un venue o evento que sale del alcance se quita del todo y vuelve a la página 1 per FR-017 (partial)
- [X] T055 En `SalesPage.jsx`: ignorar un `?evento` que no es un número entero positivo per casos límite (partial)
- [X] T056 En `sales.mock.js`: los eventos del filtro también responden 403 con la sección apagada per FR-003, FR-025 (partial)
