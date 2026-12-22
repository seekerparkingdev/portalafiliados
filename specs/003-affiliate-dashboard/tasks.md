# Tareas: Mi panel

**Entrada**: documentos de `specs/003-affiliate-dashboard/`

**Requisitos previos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Pruebas**: no hay tareas de pruebas automáticas, porque la spec no las pide y el proyecto no tiene test runner. Cada fase se valida con los escenarios (E1 a E31) de `quickstart.md`.

## Formato: `[ID] [P?] [Historia?] Descripción`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin depender de tareas sin terminar de su fase)
- **[US1] a [US7]**: historia de usuario de la spec. La historia 6 va antes que la 3, la 4 y la 5 porque pagos y listas enlazan a sus secciones
- **A1 a A9**: agregados del plan, aprobados por el usuario el 2026-12-17

**Reglas para todas las tareas**: textos exactos de la spec, el diseño o los agregados; estilos solo con clases de Tailwind y tokens; imports con `@/`; `features/dashboard` no importa nada de otra feature; contratos con JSDoc; comentarios en español; ningún dato falso en `.jsx`.

---

## Fase 1: Preparación

**Objetivo**: adaptar lo compartido sin cambiar cómo se ven el acceso ni la vista compartida.

- [X] T001 [P] Mover `src/features/shared-view/hooks/useNow.js` a `src/hooks/useNow.js` y actualizar su import en `src/features/shared-view/components/ResultsView.jsx` (A1, D8)
- [X] T002 [P] Agregar en `src/index.css` los tokens del celeste de Registros (`#76d8ff`) y del fondo de la sección actual (`#74749e14`)
- [X] T003 [P] Agregar en `src/components/SelectField.jsx` la propiedad `placeholder`, texto de la primera opción (valor vacío), con "Elegí una opción" por defecto
- [X] T004 [P] Crear `src/components/SegmentedControl.jsx`: grupo de opciones excluyentes con nombre accesible, `options`, `value` y `onChange`; se recorre con teclado como un grupo de radios, mide al menos 44 px de alto y pasa a otra línea si no entra
- [X] T005 [P] Agregar en `src/utils/results-format.js`: porcentaje con un decimal como máximo, según el país; variación con signo ("+12%", "−3%"); etiqueta de semana ISO ("S34") y de mes corto ("Ago"); nombre de un mes `AAAA-MM` ("noviembre"); y fecha de un evento ("8 nov", "24–26 oct", "30 oct – 2 nov"). Las fechas `AAAA-MM-DD` se leen en UTC, como las actuales

**Punto de control**: `npm run lint` y `npm run build` pasan; `/r/demo-publico` y la activación se ven igual que antes.

---

## Fase 2: Base común

**Objetivo**: configuración del afiliado, datos simulados y página vacía del panel.

**⚠️ Ninguna historia puede empezar hasta terminar esta fase.**

- [X] T006 [P] Crear `src/mocks/affiliates.js` con los 17 afiliados simulados de `quickstart.md` más Ocesa: `affiliateId`, `affiliateName` y la configuración de `AffiliateAccess`, y los errores que fuerza cada caso. `sections.links` y `canChooseOrigin` solo pueden ser "sí" si `sharesLinks` lo es. Solo lo importan archivos de mocks (D7, FR-033)
- [X] T007 [P] Crear `src/features/auth/schemas/affiliate-access.schema.js` con Zod y `@typedef`, que descarta los campos no previstos: `affiliateId` y `affiliateName` no vacíos; `country` `mx` | `ar`; `currency` `MXN` | `ARS`; `sharesLinks`, `isPaused` y `canChooseOrigin` sí/no; `sections.links` y `sections.payments` sí/no; `commissionMode` `amount` | `amount_and_value` | `none` (FR-030)
- [X] T008 [P] Crear `src/features/dashboard/schemas/dashboard.schema.js` con Zod y `@typedef` de `data-model.md`, que descarta los campos no previstos:
  - `AffiliateScope`: `venues` `{ id, name }` y `events` `{ id, name, venueId }`
  - `Dashboard`, sin filtros: `mainLink` `{ url, code, discount? }`, opcional, con `discount` `{ type: 'percentage' | 'amount', value }`; `linkSalesThisMonth` entero ≥ 0, opcional; `hasSales` sí/no; `updatedAt` fecha y hora ISO; `payments`, opcional, con `toCollect`, `pending` y `cancelled` números ≥ 0, `collectedThisYear` número ≥ 0 o `null`, `year` entero, y `collectMonth` y `salesMonth` `AAAA-MM`, opcionales
  - `Dashboard`, con filtros: `indicators.clicks`, `registrations` y `sales` enteros ≥ 0; `value`, `commission`, `registrationRate` y `averageTicket` números ≥ 0, opcionales; `clicksChange` y `salesChange` números, opcionales; `chart.groupBy` `week` | `month`; `chart.points` `{ start: 'AAAA-MM-DD', sales, registrations }` con enteros ≥ 0; `VenueRow` `{ id, name, clicks, sales, value?, linkUrl? }`; `EventRow` `{ id, name, venueName, dateFrom?, dateTo?, isFinished, sales, value?, linkUrl? }` (FR-030, FR-031)
- [X] T009 Crear `src/features/auth/mocks/affiliate-access.mock.js`, `src/features/auth/api/affiliate-access.api.js` y `src/features/auth/hooks/useAffiliateAccess.js`: `GET /affiliates/:id/me`, mocks con `import()` solo si `VITE_USE_MOCKS` es `'true'`, respuesta validada con T007, el afiliado en la clave de la consulta y `AFFILIATE_FORBIDDEN` (403) para el caso "Acceso quitado" desde la segunda consulta, que se reinicia al recargar. El mock falla si su respuesta trae un campo no previsto (D1, FR-030; depende de T006, T007)
- [X] T010 En `src/features/auth/mocks/auth.mock.js`, tomar Ocesa y Liverpool de `src/mocks/affiliates.js` y agregar la cuenta `panel@seeker.test` (Admin) con los 17 afiliados de prueba; "Acceso quitado" deja de venir en `getMe` después de responder `AFFILIATE_FORBIDDEN`, y vuelve al recargar. Las cuentas actuales no cambian (FR-033; depende de T006, T009)
- [X] T011 [P] Crear `src/utils/period.js`: hoy en la zona horaria del país (`America/Mexico_City` o `America/Argentina/Buenos_Aires`), "Esta semana" del lunes a hoy, "Este mes" del día 1 a hoy, y la fecha más antigua permitida, 12 meses atrás (D5, FR-010)
- [X] T012 [P] Crear `src/features/dashboard/mocks/sales-generator.js`: serie diaria por venue y evento, siempre igual para la misma fecha, con clicks, registros, ventas totales, ventas por links, valor y comisión; y funciones que suman por rango, venue, evento y origen, y agrupan por semana (desde el lunes) o mes con ceros (D7, FR-032)
- [X] T013 Crear `src/features/dashboard/mocks/dashboard.mock.js` con `getAffiliateScope` y `getDashboard`, latencia simulada y respuestas validadas con T008, que fallan si traen un campo no previsto: aplica los filtros; omite lo que la configuración oculta; calcula la variación contra los mismos días del período anterior; ordena las listas como FR-019, con los venues y eventos sin ventas incluidos; y fuerza los errores "Sin conexión", "Falla al filtrar" (toda consulta después de la primera) y `NOT_FOUND` (404) para un venue o evento fuera del alcance (FR-002, FR-014, FR-015, FR-019, FR-031, FR-033; depende de T006, T008, T012)
- [X] T014 Crear `src/features/dashboard/api/dashboard.api.js` con `getAffiliateScope` y `getDashboard` según `contracts/api.md`; `origin` solo se envía si el afiliado puede elegirlo (FR-002; depende de T013)
- [X] T015 Crear `src/features/dashboard/hooks/useDashboard.js`: consulta con los filtros iniciales (resumen) y con los elegidos (resultados), una sola vez si son iguales; conserva las cifras anteriores mientras actualiza y expone carga, actualización y error de cada parte; si falla una actualización y ya hay cifras de esos filtros, las conserva sin informar error (D2, D3; depende de T014)
- [X] T016 Crear `src/app/AffiliateAccessGate.jsx` con las reglas 1 a 3 y 5 de `contracts/routes.md`: carga con `Spinner`; `AFFILIATE_FORBIDDEN` vuelve a consultar la persona; otro error sin datos muestra "No pudimos cargar tu panel" en `/panel` o "No pudimos cargar tu cuenta" en otra sección, "Revisá tu conexión y probá de nuevo." y "Reintentar"; y pasa la configuración con el contexto de `Outlet`, con el afiliado como `key`. En `src/app/ProtectedRoute.jsx`, con un afiliado guardado, pedir la configuración a la vez que la persona (A9, D1, FR-002, FR-004; depende de T009)
- [X] T017 Crear `src/features/dashboard/pages/DashboardPage.jsx` con "Hola, <afiliado>", carga y error de la primera consulta con "Reintentar"; cargarla en diferido en `src/app/pages.js`, con una descarga anticipada que llama `ProtectedRoute` al tener sesión; ponerla en `/panel` dentro de `AffiliateAccessGate` en `src/app/router.jsx`, con `/elegir-afiliado` fuera de él, y eliminar `src/app/PanelPlaceholderPage.jsx` (A9, FR-001, FR-003, FR-004; depende de T015, T016)

**Punto de control**: `/panel` saluda con el nombre de cada afiliado; "Sin conexión" y "Configuración con error" muestran el error con el encabezado visible; "Acceso quitado" sale del afiliado (E7, E27).

---

## Fase 3: Historia 1, ver mis resultados (Prioridad: P1) 🎯 MVP

**Objetivo**: indicadores y gráfico de esta semana.

**Prueba independiente**: E1 a E7, E19 y E28 a E30, sin filtros ni link.

- [X] T018 [P] [US1] Crear `src/features/dashboard/components/DashboardKpis.jsx`: Clicks, Registros y Ventas siempre; Valor generado y Tu comisión (en tonos `warning`) solo si vienen en los datos. Dato secundario de cada uno solo si viene: "Esta semana · +12%", "9.0% de clicks", "+8% vs. semana pasada", "Ticket prom. $800" y "Confirmada + pendiente"; en los otros períodos, los textos de A5, también para Clicks. 2 columnas hasta 767 px, 3 desde 768 px y una fila desde 1024 px; con 3, 4 o 5 indicadores, la última fila reparte el ancho, sin huecos (A5, FR-013 a FR-015, FR-027)
- [X] T019 [P] [US1] Crear `src/features/dashboard/components/SalesChart.jsx`: "Ventas y registros por semana" o "por mes", leyenda, y un botón por período con dos barras en SVG proporcionales al valor más alto, sin dividir por cero; Registros con borde `secondary`. Una sola parada de tabulación y flechas para recorrer; foco, toque o mouse muestran "Semana del 17 ago: 120 ventas · 164 registros", que también es el nombre accesible. Todas las columnas entran en el ancho y se ven 8 etiquetas como máximo (A2, D4, FR-016, FR-029)
- [X] T020 [P] [US1] Crear `src/features/dashboard/components/NoSalesYet.jsx`: "Todavía no hay ventas" y, si comparte links, "Compartí tu link y vas a ver acá cada reserva." y un espacio para "Copiar mi link", que se conecta en T025 (FR-004)
- [X] T021 [P] [US1] Crear `src/features/dashboard/components/ResultsStatus.jsx`: fechas del período y "actualizado hace 5 min", con `useNow`; mientras se actualiza, "Actualizando…", anunciado sin interrumpir (A4, FR-034)
- [X] T022 [US1] Mostrar en `src/features/dashboard/pages/DashboardPage.jsx` el estado, los indicadores y el gráfico, o `NoSalesYet` en su lugar si `hasSales` es falso; con las cifras anteriores atenuadas y `aria-busy` al actualizar. El orden del HTML y la grilla siguen "Comportamiento responsivo" del plan (FR-004, FR-028; depende de T018 a T021)

**Punto de control**: las cifras de indicadores y gráfico coinciden en todos los afiliados, y lo oculto no existe en la respuesta. Medir acá la primera carga con la versión compilada y 4G normal: si pasa de 3 s, corregirlo antes de seguir (SC-001).

---

## Fase 4: Historia 2, copiar y compartir mi link principal (Prioridad: P1)

**Objetivo**: compartir el link con un toque.

**Prueba independiente**: E6, E8 a E10.

- [X] T023 [P] [US2] Crear `src/features/dashboard/hooks/useCopyLink.js`: copia con `navigator.clipboard` y recuerda durante 2 segundos qué botón se usó; otra copia reemplaza a la anterior. Comparte con `navigator.share` y, si no existe, copia; `AbortError` no es un error. Si no se puede copiar, expone la dirección para el aviso (D6, FR-006, FR-007)
- [X] T024 [P] [US2] Crear `src/features/dashboard/components/MainLinkCard.jsx`: "Tu link principal · todos tus venues", el link sin `https://`, seleccionable, "Copiar", "Compartir" y "Tus clientes reciben **10% de descuento** · Código **LIVERPOOL10**"; sin descuento, solo "Código …". El botón usado dice «¡Copiado!» sin cambiar de ancho. En el celular los botones comparten la fila, de 44 px de alto (FR-005 a FR-007, FR-027)
- [X] T025 [US2] Conectar en `src/features/dashboard/pages/DashboardPage.jsx` la tarjeta y "Copiar mi link" de `NoSalesYet`, solo si viene `mainLink`; una única zona anuncia «¡Copiado!» a lectores de pantalla, y el aviso "No pudimos copiar el link. Seleccionalo y copialo a mano." incluye la dirección (A6, FR-005, FR-006; depende de T023, T024)
- [X] T026 [US2] Crear `src/features/dashboard/components/DashboardHeading.jsx` y usarlo en `src/features/dashboard/pages/DashboardPage.jsx`: "Hola, <afiliado>"; si comparte links y hubo ventas, "Tus links generaron **N ventas** este mes." ("1 venta" en singular); si además ve su comisión y no está en pausa, "Seguí compartiendo para sumar comisión." (FR-003; depende de T025)

**Punto de control**: "Sin links" no menciona links en ninguna parte.

---

## Fase 5: Historia 6, moverme por el portal (Prioridad: P2)

**Objetivo**: navegación en escritorio y celular.

**Prueba independiente**: E22 y E23.

- [X] T027 [P] [US6] Crear `src/app/sections.js` con las cuatro secciones de `contracts/routes.md`: ruta, nombre de escritorio, nombre de celular y qué la habilita (FR-023, FR-024)
- [X] T028 [P] [US6] Crear `src/components/MainNavigation.jsx`: recibe las secciones y la variante (encabezado o barra inferior), con `NavLink`, sección actual marcada con `aria-current` y algo más que el color, y 44 px de alto (FR-023, FR-024, FR-029)
- [X] T029 [P] [US6] Crear `src/app/SectionPlaceholderPage.jsx` con el nombre de la sección y "Estamos construyendo esta sección." (A8, FR-025)
- [X] T030 [US6] Crear `src/app/CurrentNavigation.jsx`, que filtra las secciones con `useAffiliateAccess` y no muestra nada mientras carga; agregar en `src/layouts/DashboardLayout.jsx` el lugar para la del encabezado (desde 768 px) y la barra inferior `sticky` (menos de 768 px), que no tapa contenido. El selector de afiliado y el menú de la persona no cambian (D9, FR-023, FR-024; depende de T027, T028)
- [X] T031 [US6] Agregar `/mis-links`, `/ventas` y `/pagos` en `src/app/pages.js` y `src/app/router.jsx` con el aviso provisional, y en `src/app/AffiliateAccessGate.jsx` la regla 4: una sección apagada lleva a `/panel` (FR-023, FR-025; depende de T027, T029, T030)

**Punto de control**: con "Secciones apagadas" solo se ven Mi panel y Ventas, también escribiendo la dirección.

---

## Fase 6: Historia 3, filtrar los resultados (Prioridad: P2)

**Objetivo**: período, venue, evento, origen y agrupación.

**Prueba independiente**: E11 a E18 y E26.

- [X] T032 [P] [US3] Crear `src/features/dashboard/hooks/useAffiliateScope.js`, que consulta los venues y eventos del alcance (FR-008)
- [X] T033 [P] [US3] Agregar en `src/features/dashboard/schemas/dashboard.schema.js` el formulario del rango: `dateFrom` y `dateTo` obligatorias, `dateFrom` ≤ `dateTo` ≤ hoy y 12 meses como máximo, con los cuatro mensajes de A3 (A3, FR-010)
- [X] T034 [US3] Crear `src/features/dashboard/hooks/useDashboardFilters.js` con los valores iniciales de `data-model.md`: al cambiar el venue descarta un evento que no le pertenece; un venue o evento que ya no está en el alcance vuelve a "todos"; "Personalizado" no cambia los resultados hasta aplicar. No usa la dirección ni guarda nada (FR-008 a FR-011; depende de T032)
- [X] T035 [US3] Crear `src/features/dashboard/components/CustomRangeForm.jsx` con React Hook Form, "Desde", "Hasta" y "Aplicar", y los errores junto a cada campo (A3, FR-010; depende de T033)
- [X] T036 [US3] Crear `src/features/dashboard/components/DashboardFilters.jsx`: "Esta semana / Este mes / Personalizado"; "Venue" con "Todos mis venues (N)" y "Evento" con "Todos mis eventos", limitado al venue elegido; "Todas las ventas de mis eventos / Solo vía mis links" solo si `canChooseOrigin`; y "Semanal / Mensual". En el celular, todo arriba de los indicadores y sin desplazamiento horizontal (FR-008 a FR-011, FR-028; depende de T004, T035)
- [X] T037 [US3] Conectar los filtros en `src/features/dashboard/pages/DashboardPage.jsx`: cambian indicadores, gráfico y listas, no el saludo, el link ni los pagos; si falla, "No pudimos actualizar los resultados" con "Reintentar" reemplaza solo los resultados; con `NOT_FOUND` se vuelve a consultar el alcance (A9, FR-004, FR-012; depende de T034, T036)

**Punto de control**: con cambios rápidos queda siempre el último filtro, y al cambiar de afiliado vuelven los iniciales.

---

## Fase 7: Historia 4, saber cuánto voy a cobrar (Prioridad: P2)

**Objetivo**: resumen de pagos.

**Prueba independiente**: E20 y "Sin comisión".

- [X] T038 [US4] Crear `src/features/dashboard/components/PaymentsCard.jsx`: "Tus pagos"; "A cobrar en noviembre" destacado con "Comisión de tus ventas confirmadas de octubre", o "A cobrar" solo si no vienen los meses; "Por confirmar"; "Anulado (reembolsos)" en negativo, sin signo si es cero; "Cobrado en 2026", con "—" si es `null`; y "Ver detalle de pagos" a `/pagos` (FR-017, FR-018)
- [X] T039 [US4] Mostrarla en `src/features/dashboard/pages/DashboardPage.jsx` solo si viene `payments`, con los datos del resumen; si no, el gráfico ocupa su lugar (FR-012, FR-017; depende de T038)

**Punto de control**: los montos no cambian con ningún filtro.

---

## Fase 8: Historia 5, copiar el link de un venue o evento (Prioridad: P2)

**Objetivo**: listas con copia rápida.

**Prueba independiente**: E21 y E22.

- [X] T040 [US5] Crear `src/features/dashboard/components/LinkList.jsx`, para venues y eventos: título, "Todos los links" a `/mis-links` si la sección está habilitada, nombre, detalle ("6,210 clicks · 312 ventas" o "8 nov · 201 ventas"; sin fecha, el venue), valor solo si viene, y "Copiar link" ("Copiar" en el celular) de 44 px con nombre accesible "Copiar link de <nombre>". Sin botón en eventos terminados y filas sin link. 5 filas como máximo si Mis links está habilitada; si no, todas. Vacías: los textos de A7 (A7, FR-019 a FR-022, FR-027)
- [X] T041 [US5] Mostrar "Mis eventos" y "Mis venues" en `src/features/dashboard/pages/DashboardPage.jsx` con los datos de los resultados y `useCopyLink`: solo el botón usado dice «¡Copiado!» (FR-006, FR-012, FR-019, FR-020; depende de T040)

**Punto de control**: cada botón copia el link de su fila.

---

## Fase 9: Historia 7, entender que mi cuenta está en pausa (Prioridad: P3)

**Objetivo**: aviso y links desactivados.

**Prueba independiente**: E24.

- [X] T042 [P] [US7] Crear `src/features/dashboard/components/PausedNotice.jsx`: "Tu cuenta está en pausa" y "Podés ver tu historial", con "y cobrar lo pendiente" solo si ve "Tus pagos" y "Tus links no generan comisiones nuevas." solo si comparte links y ve su comisión (FR-026)
- [X] T043 [US7] En `src/features/dashboard/pages/DashboardPage.jsx`, mostrar el aviso después del saludo y desactivar todos los botones de copiar y compartir, incluido "Copiar mi link"; el descuento no se muestra aunque llegara (FR-026; depende de T042)

**Punto de control**: los textos de "En pausa" y "En pausa sin comisión" son los de la historia 7.

---

## Fase 10: Cierre

- [X] T044 Revisar teclado y lector de pantalla en `src/features/dashboard/`, `src/components/MainNavigation.jsx` y `src/components/SegmentedControl.jsx`: foco visible, orden, anuncios de copia y actualización (E19, E31, FR-029)
- [X] T045 Revisar `src/features/dashboard/` y `src/layouts/DashboardLayout.jsx` a 320, 375, 768, 1024 y 1440 px con "Listas largas" y montos grandes, y comparar con los nodos `5357:25736` y `5684:19540` de Figma (E18, E25, FR-027, FR-028, SC-005)
- [X] T046 Revisar las respuestas de `src/features/dashboard/mocks/dashboard.mock.js` en cada modo contra FR-030 y FR-031, y que el build no contenga mocks, `panel@seeker.test` ni afiliados simulados (E3, SC-004)
- [X] T047 Medir `/panel` (`src/features/dashboard/pages/DashboardPage.jsx`) con la versión compilada y 4G normal: indicadores en menos de 3 s y cambio de filtro en menos de 2 s; repite la medición de la historia 1 con el panel completo (SC-001, SC-006)
- [X] T048 Repetir ingreso, cambio de afiliado y cierre de sesión de `specs/001-portal-access/quickstart.md`, y los resultados de `specs/002-shared-results-view/quickstart.md`, afectados por T001, T003, T005, T010, T016 y T030
- [X] T049 Recorrer E1 a E31 de `specs/003-affiliate-dashboard/quickstart.md`, correr `npm run lint` y `npm run build`, revisar las puertas de calidad de la constitución y actualizar `MEMORY.md` (depende de T044 a T048)

---

## Dependencias

```text
Fase 1 ─► Fase 2 ─► Historia 1 ─► Historia 2 ─► Historia 6 ─┬─► Historia 3 ─┐
                                                            ├─► Historia 4 ─┤
                                                            └─► Historia 5 ─┴─► Historia 7 ─► Cierre
```

- **Historia 1**: solo necesita la base.
- **Historia 2**: usa el mensaje sin ventas de la historia 1.
- **Historia 6**: no depende de la 2; va después por orden de entrega.
- **Historias 3, 4 y 5**: independientes entre sí. La 4 y la 5 enlazan a secciones de la 6, y la 5 usa `useCopyLink` de la 2.
- **Historia 7**: desactiva botones de las historias 2 y 5.
- `DashboardPage.jsx` lo tocan todas: T022, T025, T026, T037, T039, T041 y T043 van una después de otra.

## Ejemplos de trabajo en paralelo

- **Fase 1**: T001 a T005.
- **Fase 2**: T006, T007, T008, T011 y T012; después T009 y T013.
- **Historia 1**: T018 a T021.
- **Historia 2**: T023 y T024.
- **Historia 6**: T027, T028 y T029.
- **Historia 3**: T032 y T033.
- **Historias 4 y 5**: T038 y T040.

## Estrategia

1. **Primera entrega**: fases 1 a 3. El panel muestra los resultados de la semana.
2. **Segunda entrega**: historias 2 y 6. Se comparte el link y se navega por el portal.
3. **Tercera entrega**: historias 3, 4 y 5.
4. **Cierre**: historia 7 y fase 10.

## Fuera de estas tareas

- Mis links, Ventas, Pagos, Eventos y Cuenta: cada una con su spec.
- Conexión con la API real: fase 14.
- SC-002 y SC-003: se miden con personas.

## Fase 11: Convergencia

- [X] T050 CRÍTICA: justificar con un comentario en el código, o convertir en tokens del tema, los valores arbitrarios de Tailwind `min-[480px]` y `lg:grid-cols-[13.75rem_15rem]` en `src/features/dashboard/components/DashboardFilters.jsx` y `lg:grid-cols-[minmax(0,1fr)_18.75rem]` en `src/features/dashboard/pages/DashboardPage.jsx`, según Constitución III (contradicts)

## Fase 12: Convergencia

- [X] T051 [US5] Limitar "Mis venues" y "Mis eventos" a 3 filas (hoy `MAX_ROWS = 5`) y actualizar su comentario JSDoc en `src/features/dashboard/components/LinkList.jsx`; "Todos los links" sigue apareciendo si Mis links está habilitada, y con la sección apagada se ven todas las filas; verificar con "Listas largas" (3 filas) y "Secciones apagadas" (todas), según FR-022 y US5/AC5 (contradicts)
- [X] T052 Pasar de 1024 px (`lg:`) a 768 px (`md:`) la grilla de gráfico y "Tus pagos" y la de las dos listas en `src/features/dashboard/pages/DashboardPage.jsx`, incluidos el error y la carga de resultados; el saludo con el link y los filtros siguen en `lg:`; verificar a 768, 900 y 1023 px que pagos quede a la derecha del gráfico, las listas lado a lado y sin desplazamiento horizontal, y que menos de 768 px conserve el orden de FR-028, según FR-028 y plan: comportamiento responsivo (contradicts)

## Fase 13: Convergencia

- [X] T053 Revisar el alto de 44 px en el celular (`max-md:inline-flex max-md:min-h-11`) de "Todos los links" en `src/features/dashboard/components/LinkList.jsx` y "Ver detalle de pagos" en `src/features/dashboard/components/PaymentsCard.jsx`: no lo piden la spec ni el plan (FR-027 solo exige 44 px a los botones de copiar y compartir); preguntar al usuario si se agrega a la spec y al plan como "Agregado" o se quita, según AGENTS.md (todo lo visible viene de la spec) (unrequested)

## Fase 14: Conexión con el backend (2026-12-22)

**Objetivo**: usar el contrato real ([contracts/api.md](./contracts/api.md)) con sus nombres, con los mocks en la misma forma. Plan › "Conexión con el backend"; decisiones D10 a D14.

**Prueba independiente**: E1 a E32 con mocks y E33 a E39 contra el backend local.

- [X] T054 Reescribir `src/features/dashboard/schemas/dashboard.schema.js` con la forma de [data-model.md](./data-model.md): `affiliateScopeSchema` y `dashboardSchema` con los nombres del backend, ids numéricos, `null` donde no hay dato, `value` y `commission` opcionales, descuento `percentage` o `fixed`, evento con `date` y `status`, sin `updated_at`; actualizar sus `@typedef`. `DashboardFilters` conserva sus nombres, con `venueId` y `eventId` numéricos (D10, D11, FR-014, FR-030)
- [X] T055 [P] En `src/utils/results-format.js`, sumar `fixed` al tipo documentado de `formatDiscount`, sin cambiar su comportamiento ni quitar `amount`, que usa Mis links (D10, FR-005)
- [X] T056 Reescribir las respuestas de `src/features/dashboard/mocks/dashboard.mock.js` con la forma de T054, `mockResponse` y `mockError`: ids numéricos por posición en `SCOPES` sin cambiar ese catálogo, una fecha por evento (también "Temporada Grande 2026"), `status`, `null` en variaciones, porcentaje, ticket, link y pagos sin dato, 404 sin `codigo` fuera del alcance y 403 `19028` si el afiliado no existe. "A cobrar" según `settlementFrequency`: por mes, lo confirmado el mes anterior con los dos meses; si no, el total confirmado sin meses. Mantener los casos de `quickstart.md`; `sales-generator.js` cambia solo si lo exigen los ids (depende de T054; D14, FR-015, FR-017, FR-033)
- [X] T057 Reescribir `src/features/dashboard/api/dashboard.api.js`: `GET /portal-afiliados/{id}/alcance` y `GET /portal-afiliados/{id}/panel`, con los filtros como `period`, `date_from`, `date_to`, `group_by`, `venue_id`, `event_id` y `origin`, sin enviar los vacíos; mocks y API pasan por `unwrap` y el esquema (depende de T054 y T056; D10, FR-008 a FR-011)
- [X] T058 En `src/features/dashboard/hooks/useDashboard.js`, reemplazar `errorCode` por el estado HTTP del error, informar cuándo llegaron las cifras (`dataUpdatedAt`, sin valor mientras se ven las anteriores) y, ante un 403 con `codigo` 19028 del resumen o de los resultados, invalidar `affiliate-access` (depende de T057; D11, D13, FR-002, FR-034)
- [X] T059 En `src/features/dashboard/hooks/useDashboardFilters.js`, pasar a número el texto que entregan los selectores (vacío: todos) y leer `venue_id` del alcance; en `src/features/dashboard/components/DashboardFilters.jsx`, filtrar los eventos por `venue_id` y dar los ids como texto al selector (depende de T054; D10, FR-008)
- [X] T060 [P] [US1] Ajustar `src/features/dashboard/components/DashboardKpis.jsx` (nombres nuevos; sin dato secundario si llega `null`), `SalesChart.jsx` (`group_by`) y `ResultsStatus.jsx` (la hora de llegada en milisegundos), en la misma carpeta (depende de T054; D11, FR-015, FR-016, FR-034)
- [X] T061 [P] [US2] Ajustar `src/features/dashboard/components/MainLinkCard.jsx` (`discount` en `null`; link completo, sin recortar parámetros ni desplazar la página a 320 px) y `DashboardHeading.jsx` (`link_sales_this_month` en `null`) (depende de T054 y T055; FR-003, FR-005)
- [X] T062 [P] [US4] Ajustar `src/features/dashboard/components/PaymentsCard.jsx`: nombres nuevos, meses en `null` → "A cobrar" sin aclaración, y año actual del país con `getToday` (depende de T054; D12, FR-017, FR-018)
- [X] T063 Ajustar `src/features/dashboard/pages/DashboardPage.jsx`: `main_link`, `payments`, `has_sales` y `link_sales_this_month` del resumen; 404 por estado para volver a pedir el alcance; filas de venues y eventos con `link_url`, un solo día por evento y sin botón de copiar con `status` `past`; hora de llegada a `ResultsStatus` (depende de T058 a T062; D11, D13, FR-004, FR-008, FR-019, FR-020)
- [X] T064 Buscar en `src/features/dashboard/` restos del contrato propuesto (`/affiliates/`, `/scope`, `mainLink`, `collectedThisYear`, `isFinished`, `linkUrl` fuera de las filas de `LinkList`, `NOT_FOUND`); correr `npm run lint` y `npm run build`, y revisar que el build no contenga mocks (depende de T063; FR-030, Constitución VI)
- [X] T065 Con `VITE_USE_MOCKS=true`, recorrer E1 a E32 de `quickstart.md`, con los tres roles y a 320, 375, 768 y 1440 px, y confirmar que Mis links, Eventos, Ventas y Pagos siguen igual (depende de T064; FR-001, FR-027, FR-028, FR-033)
- [X] T066 Contra el backend local con la Phase 18, solo con consultas, recorrer E33 a E39 de `quickstart.md`; anotar las mediciones de SC-001 y SC-006, corregir el contrato si algo difiere y actualizar el estado de `spec.md` y `MEMORY.md` (depende de T065; FR-001, FR-002, FR-031, FR-032)
  - Cierre (2026-12-22): el usuario probó el panel contra el backend real con el afiliado 21 de develop, con datos de prueba; las cifras del backend dan lo esperado. E37 y E38 se probaron con una API simulada. Sin comprobar con datos reales: valor generado, ticket promedio y clicks por venue (el 21 no los tiene). SC-001 y SC-006 no se midieron: contra la base de develop cada consulta tarda unos 370 ms de red y el panel hace unas 30; se miden antes de publicar.

**Punto de control**: el panel funciona igual con mocks y con el backend local.

**Orden**: T054 y T055 → T056 → T057 → T058. T059 a T062 pueden ir en paralelo después de T054. T063 a T066, una después de otra.

## Fase 15: Porcentajes del backend (2026-12-22)

**Objetivo**: leer las variaciones y la tasa de registro en %, como las envía el backend desde `77072789`. Lo que se ve no cambia.

- [X] T067 En `src/utils/results-format.js`, `formatPercent` y `formatChange` reciben el valor en %; en `src/features/dashboard/`, ajustar `mocks/dashboard.mock.js` y el JSDoc de `schemas/dashboard.schema.js` (FR-015)
- [X] T068 `npm run lint`, `npm run build` y, con mocks y con la API simulada, comprobar los porcentajes de Mi panel y los descuentos de Mi panel y Mis links (depende de T067; FR-005, FR-015)
