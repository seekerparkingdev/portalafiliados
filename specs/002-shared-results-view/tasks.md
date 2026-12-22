# Tareas: Vista compartida de resultados

**Entrada**: documentos de `specs/002-shared-results-view/`

**Requisitos previos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/api.md](./contracts/api.md), [quickstart.md](./quickstart.md)

**Pruebas**: no hay tareas de pruebas automáticas, porque la spec no las pide y el proyecto no tiene test runner. Cada fase se valida con los escenarios (E1 a E39) de `quickstart.md`.

## Formato: `[ID] [P?] [Historia?] Descripción`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin depender de tareas sin terminar de su fase)
- **[US1] a [US4]**: historia de usuario de la spec. La historia 5 es del backoffice y el backend, y no tiene tareas aquí

**Reglas para todas las tareas**: textos exactos de la spec o del diseño; estilos solo con clases de Tailwind y tokens; imports con `@/`, sin importar nada de `features/auth`; contratos con JSDoc; comentarios en español.

---

## Fase 1: Preparación

**Objetivo**: adaptar lo compartido sin cambiar cómo se ve ni funciona el acceso al portal.

- [x] T001 [P] Mover `simulateLatency` de `src/features/auth/mocks/mock-state.js` a `src/mocks/simulate-latency.js` y actualizar el import en `auth.mock.js`, `invitations.mock.js`, `payout-data.mock.js` y `password-recovery.mock.js` de `src/features/auth/mocks/` (D8)
- [x] T002 [P] Agregar en `src/lib/api-client.js` la opción `skipSession` por pedido: con ella, el interceptor no agrega el token del portal y respeta el `Authorization` que traiga el pedido (D2, FR-001)
- [x] T003 [P] Agregar en `src/index.css` los tokens del texto del encabezado (`#495564`) y del fondo de la barra y los separadores (`#f0f2f6`)
- [x] T004 [P] Agregar en `src/components/StatusCard.jsx` la propiedad `showLogo`, con valor `true` por defecto

**Punto de control**: `npm run lint` y `npm run build` pasan; login y activación se ven igual que antes.

---

## Fase 2: Base común

**Objetivo**: piezas que necesitan todas las historias.

**⚠️ Ninguna historia puede empezar hasta terminar esta fase.**

- [x] T005 [P] Crear `src/features/shared-view/schemas/shared-view.schema.js` con los esquemas Zod y `@typedef` de `data-model.md`:
  - `SharedView`: `affiliateName` no vacío y `requiresPin` sí/no
  - `SharedResults`: `country` `mx` | `ar`; `currency` `MXN` | `ARS`; `updatedAt` fecha y hora ISO; `period.type` `current_month` | `last_30_days` | `fixed_range`, con `from` y `to` en `AAAA-MM-DD` y `from` ≤ `to`; `totals.clicks`, `registeredPeople` y `reservations` enteros ≥ 0; `totals.generatedValue` número ≥ 0, opcional; `totals.commission` `{ confirmed, pending }` números ≥ 0, opcional; `breakdown` con `id`, `name`, `detail` y `reservations` entero ≥ 1; la lista está vacía si no hubo reservas (D10)
  - Los campos que no están en la lista se descartan (FR-019)
- [x] T006 [P] Crear `src/features/shared-view/components/SharedViewLayout.jsx`: encabezado de 1100 px como máximo con `Logo` chico y "Vista de solo lectura", sin menú ni enlaces; `<main>` con el contenido; y las etiquetas `robots` (`noindex, nofollow`) y `referrer` (`no-referrer`) (D5, FR-021, FR-024)
- [x] T007 Crear `src/features/shared-view/mocks/shared-view.mock.js` con `getSharedView` y `getSharedResults`, latencia de `src/mocks/simulate-latency.js`, respuestas validadas con los esquemas de T005 y `SHARED_VIEW_UNAVAILABLE` (404) para un link desconocido. Links: `demo-publico` (datos del diseño 5.2), `demo-sin-valor` (actualizado hace 3 h), `demo-comision` (más de 10 filas, con algún nombre largo), `demo-argentina` (actualizado hace 2 días), `demo-sin-actividad` y `demo-sin-conexion` (`NETWORK_ERROR`), como en `quickstart.md`. Los clicks suben en 1 por consulta y el desglose trae solo filas con reservas (FR-017). Lo que el link no muestra no viene en la respuesta (FR-016; depende de T001, T005)
- [x] T008 Crear `src/features/shared-view/api/shared-view.api.js` con `getSharedView(token)` y `getSharedResults({ token, accessToken })` según `contracts/api.md`: mocks con `import()` solo si `VITE_USE_MOCKS` es `'true'`; si no, `apiClient` con `skipSession`, token codificado en la dirección, `Authorization` solo si hay `accessToken` y respuesta validada con el esquema (FR-001, FR-019; depende de T002, T007)
- [x] T009 Crear `src/features/shared-view/hooks/useSharedView.js`, que consulta el link con TanStack Query (depende de T008)
- [x] T010 Crear `src/features/shared-view/pages/SharedViewPage.jsx` con `SharedViewLayout`, carga con `Spinner` y error con `StatusCard` sin logo, título "No pudimos conectarnos", texto "Probá de nuevo." y "Reintentar"; agregarla en `src/app/pages.js` con carga diferida y en `src/app/router.jsx` como ruta pública `/r/:token`, fuera de `ProtectedRoute`. Al cambiar de link, la página empieza de cero (FR-001, FR-022; depende de T004, T006, T009)

**Punto de control**: `/r/demo-sin-conexion` muestra el error y permite reintentar; `/r/demo-publico` abre sin sesión.

---

## Fase 3: Historia 1, ver los resultados con un link público (Prioridad: P1) 🎯 MVP

**Objetivo**: abrir un link público y ver los resultados.

**Prueba independiente**: E1 a E7, E22 a E24 y E28.

- [x] T011 [P] [US1] Crear `src/utils/results-format.js` con `Intl`, según el país de los resultados (`es-MX` o `es-AR`) y no `VITE_COUNTRY`: enteros; montos con su moneda, con decimales solo si existen; nombre del país; período ("Octubre 2026", "Últimos 30 días", "1 oct – 15 nov 2026") sin correrse un día por la zona horaria; y "actualizado hace 5 min", con "actualizado hace un momento" antes de 1 minuto, "hace 3 h" desde 1 hora, "hace 2 días" desde 1 día ("hace 1 día" en singular) y nunca tiempos negativos (D6, FR-012, FR-018, FR-020)
- [x] T012 [P] [US1] Crear `src/features/shared-view/hooks/useNow.js`, que devuelve la hora actual y la renueva cada minuto (D4, FR-012)
- [x] T013 [P] [US1] Crear `src/features/shared-view/hooks/useSharedResults.js`: consulta los resultados cuando se le indica, los actualiza cada 5 minutos a la vista y siempre al volver a la pestaña, y conserva los últimos si una actualización falla (D4, FR-030)
- [x] T014 [US1] Crear `src/features/shared-view/components/ResultsBreakdown.jsx`: "Por venue y evento", filas de mayor a menor con nombre, detalle, barra en SVG proporcional a la fila más alta (sin dividir por cero y oculta para lectores de pantalla) y "N reservas" ("1 reserva" en singular); con más de 10 filas, las 10 primeras y "Ver todos", que despliega el resto, lleva el foco a la primera fila nueva y sigue desplegado al actualizar; vacío, y sin filtrar filas por su cuenta, "Todavía no hay reservas en este período." (D7, D10, FR-017, FR-022; depende de T011)
- [x] T015 [US1] Crear `src/features/shared-view/components/ResultsKpis.jsx`: Clicks, Personas registradas y Reservas siempre; Valor generado en azul y Comisión solo si vienen en los datos; la comisión con el monto confirmado y, debajo, "+ $X por confirmar" si es mayor que cero. De 3 a 5 indicadores que ocupan toda la fila en escritorio, con las columnas del plan (FR-013 a FR-015; depende de T011)
- [x] T016 [US1] Crear `src/features/shared-view/components/ResultsView.jsx`: "Afiliado Seeker · <país>", título "Resultados de <afiliado>" que puede recibir el foco, período y actualización, indicadores, desglose y el pie "Esta vista fue compartida por Seeker. No muestra datos personales de clientes." (FR-012; depende de T011, T012, T014, T015)
- [x] T017 [US1] Mostrar los resultados en `src/features/shared-view/pages/SharedViewPage.jsx` cuando el link no pide PIN: carga y error solo si no hay cifras previas; una nueva consulta fallida del link tampoco las tapa, como en la tabla "Qué vista se muestra" del plan (FR-002, FR-022, FR-030; depende de T013, T016)

**Punto de control**: la primera entrega funciona completa con links públicos.

---

## Fase 4: Historia 2, entrar con PIN (Prioridad: P1)

**Objetivo**: pedir el PIN antes de mostrar cualquier cifra.

**Prueba independiente**: E8 a E15, E26 y E27.

- [x] T018 [P] [US2] Agregar en `src/components/CodeField.jsx` una variante centrada: casillas de 48 × 58 px con 8 px de separación y texto de 24 px, error centrado y etiqueta solo para lectores de pantalla; a 320 px se reparten el ancho. La variante actual no cambia (FR-003, FR-023)
- [x] T019 [P] [US2] Agregar en `src/features/shared-view/schemas/shared-view.schema.js` el formulario `pin` (texto de exactamente 6 dígitos, para conservar los ceros iniciales) y `SharedAccess` (`accessToken` no vacío y `expiresAt` fecha y hora ISO) (FR-003, FR-006)
- [x] T020 [US2] Crear `src/features/shared-view/hooks/useSharedAccess.js`: lee, guarda y borra el permiso de cada link en `sessionStorage`, descarta el vencido y, sin almacenamiento disponible, lo conserva en memoria. Nunca recibe ni guarda el PIN (D3, FR-006, FR-007; depende de T019)
- [x] T021 [US2] Agregar en `src/features/shared-view/mocks/shared-view.mock.js` `verifyPin`, con un permiso de 12 horas, y `PIN_INVALID` (403); `getSharedResults` responde `PIN_REQUIRED` (403) sin permiso o con uno vencido. Links: `demo-pin` (`482913`), `demo-pin-ceros` (`004821`) y `demo-pin-cambia`, cuyo permiso deja de servir en la primera actualización, y `demo-pasa-a-pin`, público hasta la primera actualización: desde ahí el link informa que pide PIN y los resultados responden `PIN_REQUIRED` (FR-003, FR-006; depende de T019)
- [x] T022 [US2] Agregar `verifyPin({ token, pin })` en `src/features/shared-view/api/shared-view.api.js`, con `skipSession` y el PIN en el cuerpo del pedido, y crear `src/features/shared-view/hooks/useVerifyPin.js` (FR-001, FR-007; depende de T021)
- [x] T023 [US2] Crear `src/features/shared-view/components/PinForm.jsx` como el diseño 5.1, con tarjeta de 412 px: candado, "Resultados de <afiliado>", "Ingresá el código de 6 dígitos que te compartieron.", casillas, "Ver resultados" inactivo hasta los 6 dígitos y con "Verificando…" al enviar, y el aviso del bloqueo. Con `PIN_INVALID`, "El código no es correcto.", casillas vacías y foco en la primera; el error desaparece al escribir; sin conexión, "No pudimos conectarnos. Probá de nuevo." con los dígitos conservados (FR-003 a FR-005; depende de T018, T019)
- [x] T024 [US2] Conectar el PIN en `src/features/shared-view/pages/SharedViewPage.jsx`: sin permiso vigente muestra `PinForm` y no pide resultados; con el PIN correcto guarda el permiso y lleva el foco al título; con `PIN_REQUIRED` borra el permiso y las cifras, y vuelve a consultar el link (FR-003, FR-006; depende de T020, T022, T023)

**Punto de control**: con un link con PIN, la pestaña de red no muestra ninguna cifra antes de validarlo.

---

## Fase 5: Historia 3, bloqueo por intentos fallidos (Prioridad: P2)

**Objetivo**: reflejar el bloqueo de 15 minutos.

**Prueba independiente**: E16 a E20.

- [x] T025 [US3] Crear `src/features/shared-view/mocks/shared-view-state.js` con los intentos y el fin del bloqueo por link en `localStorage`, sin guardar el PIN, y usarlo en `verifyPin` de `src/features/shared-view/mocks/shared-view.mock.js`: el quinto fallo seguido responde `PIN_LOCKED` (429, `retryAfterSeconds`); durante 15 minutos rechaza también el PIN correcto, sin que esos intentos alarguen el bloqueo; después, la cuenta empieza de cero; un acierto también la reinicia (D9, FR-008, FR-009)
- [x] T026 [US3] Mostrar en `src/features/shared-view/components/PinForm.jsx` "Demasiados intentos. Probá de nuevo en 15 minutos" con `PIN_LOCKED`, con las casillas vacías, activas y el foco en la primera. Sin reloj ni cuenta regresiva: cada intento se envía y a los 15 minutos entra sin recargar (D9, FR-008; depende de T025)

**Punto de control**: el bloqueo sobrevive a la recarga, no afecta a otro link y termina a los 15 minutos del quinto fallo.

---

## Fase 6: Historia 4, link que ya no está disponible (Prioridad: P2)

**Objetivo**: explicar que el link no sirve, sin revelar el motivo.

**Prueba independiente**: E21 y E25.

- [x] T027 [P] [US4] Crear `src/features/shared-view/components/UnavailableNotice.jsx` con `StatusCard` sin logo: «Este link ya no está disponible» y "Pedile a quien te lo compartió uno nuevo.", sin botón, nombre ni motivo (FR-010)
- [x] T028 [P] [US4] Agregar en `src/features/shared-view/mocks/shared-view.mock.js` los links `demo-vencido`, `demo-revocado` y `demo-se-revoca`, que deja de estar disponible en la primera actualización (FR-010, FR-011)
- [x] T029 [US4] Mostrar `UnavailableNotice` en `src/features/shared-view/pages/SharedViewPage.jsx` ante `SHARED_VIEW_UNAVAILABLE` del link, del PIN o de los resultados, antes que cualquier otra vista; en ese caso, borrar las cifras y el permiso guardados y dejar de actualizar (FR-010, FR-011; depende de T027, T028)

**Punto de control**: los tres links no disponibles se ven idénticos.

---

## Fase 7: Cierre

- [x] T030 Revisar teclado y lector de pantalla en todas las vistas de `src/features/shared-view/`: foco, errores y cambios de vista anunciados; las actualizaciones automáticas no interrumpen (E30, FR-023)
- [x] T031 Revisar 320, 390, 768, 1024 y 1440 px, con nombres largos y cifras grandes, y comparar con los nodos `5357:26544`, `5357:26581` y `5357:26733` de Figma (E31, SC-006)
- [x] T032 Comprobar `<head>`, almacenamiento y red: `noindex` y `no-referrer` en cada vista y retirados al salir, sin PIN guardado, sin la sesión del portal en los pedidos y sin mocks en el build; medir además que los resultados se ven en menos de 3 segundos con la red de un celular (E13, E29, E32 a E35; FR-007, FR-016, FR-021, FR-024, SC-001)
- [x] T033 Repetir los escenarios de la spec 001 afectados por T001, T004 y T018: 1, 15 a 17, 22 a 34 y 44 de `specs/001-portal-access/quickstart.md`
- [x] T034 Recorrer los escenarios E1 a E35 de `specs/002-shared-results-view/quickstart.md`, correr `npm run lint` y `npm run build`, revisar las puertas de calidad de la constitución y actualizar `MEMORY.md` (depende de T030 a T033)

---

## Fase 8: Conexión con el backend (2026-12-21)

**Objetivo**: usar el contrato real ([contracts/api.md](./contracts/api.md)) con sus nombres (D12), con los mocks en la misma forma. En pantalla solo cambian la comisión (un solo monto) y el afiliado en pausa (no disponible). Plan › "Conexión con el backend".

- [x] T035 [P] Agregar en `src/lib/api-error.js` el campo `data` de `ApiError`: el `data` del backend cuando es un objeto y no son errores por campo de un 422; `null` en el resto. Los errores que ya existen no cambian (D13, FR-003)
- [x] T036 [P] Reescribir `src/features/shared-view/schemas/shared-view.schema.js` con la forma de [data-model.md](./data-model.md): `sharedResultsSchema` (`affiliate.name`, `currency`, `period` con `fixed`, `date_from` y `date_to`, `updated_at`, `kpis` con `generated_value` y `commission` opcionales y sin `average_ticket`, `by_venue_event` con `sales` ≥ 0 y sin montos por fila), `pinRequiredSchema` (`affiliate.name`) y `sharedAccessSchema` (`access`, `expires_at`), con sus `@typedef`; quitar `sharedViewSchema`, `totals`, `breakdown`, `country` y la comisión `{ confirmed, pending }` (D12, FR-015, FR-016, FR-019)
- [x] T037 Reescribir `src/features/shared-view/mocks/shared-view.mock.js` con `mockResponse` y `mockError(status, data, codigo)` de `src/mocks/backend-response.js`: resultados con la forma del backend (la comisión en un solo monto; `average_ticket` y montos por fila cuando el link los muestra, y alguna fila con `sales` en 0, para comprobar que se descartan), 401 `19006` con `{ affiliate: { name } }`, 422 `19007`, 429 `19008` desde el quinto fallo, 404 `19005` y el link nuevo `demo-pausado`. Un permiso vencido (12 h), revocado o de un PIN regenerado responde 401 `19006`, porque la página ya no mira el vencimiento (E12). Mismos links y cifras de [quickstart.md](./quickstart.md); `shared-view-state.js` no cambia (depende de T036; D9, FR-008, FR-010, FR-015)
- [x] T038 Reescribir `src/features/shared-view/api/shared-view.api.js`: `getSharedView({ token, access })` hace `GET /vistas-compartidas/{token}` con `skipSession` y la cabecera `X-Vista-Acceso` si hay permiso, y devuelve `{ requiresPin: false, results }` o, ante 401 con `codigo` 19006, `{ requiresPin: true, affiliate }` leído de `error.data`; `verifyPin({ token, pin })` hace `POST /vistas-compartidas/{token}/desbloquear` con el PIN en el cuerpo. Mocks y API pasan por `unwrap` y el esquema (depende de T035 a T037; D1, D2, FR-001, FR-003, FR-007)
- [x] T039 Reemplazar en `src/features/shared-view/hooks/` los anteriores `useSharedView` y `useSharedResults` por un `useSharedView({ token, access })` con el permiso en la clave, actualización cada 5 minutos, `refetchOnWindowFocus: 'always'` y `gcTime: 0`; quitar `useRequirePin` y `useSharedResults.js`; en `useSharedAccess.js`, guardar y leer `{ access }` con `sharedAccessSchema` sin mirar su vencimiento (depende de T038; D1, D3, D4, FR-006, FR-030)
- [x] T040 Crear `src/features/shared-view/utils/venue-event-rows.js`: desde `by_venue_event`, deja afuera las filas con `sales` en 0, las ordena de mayor a menor por `sales` y arma nombre, detalle ("<venue> · 8 nov", "Otros eventos" o "Venue") y una clave única por fila. Desviación del principio IV justificada en "Complejidad" del plan (depende de T036; D10, FR-017)
- [x] T041 [P] Ajustar `src/utils/results-format.js` sin cambiar las funciones que usan Ventas, Pagos y Panel: `formatPeriod` (solo la usa esta feature) lee `type` (`fixed` en lugar de `fixed_range`), `date_from` y `date_to`; agregar una función que pasa de `currency` a país (`MXN` → `mx`, `ARS` → `ar`), con la que se eligen nombre, idioma y moneda; `formatUpdatedAt` acepta la fecha como texto, como hoy en Ventas, o como milisegundos (`dataUpdatedAt`) (D4, D6, D11, FR-012, FR-018, FR-020)
- [x] T042 Ajustar `src/features/shared-view/pages/SharedViewPage.jsx` a la tabla "Qué vista se muestra" del plan: 404 `19005` en la consulta o en el PIN → no disponible, sin volver a consultar y sin permiso; falla sin respuesta anterior → error con "Reintentar"; `requiresPin` → ingreso con PIN con `affiliate.name` y sin permiso guardado; resultados aunque falle una actualización; PIN correcto → guardar `access` (depende de T039; D13, FR-003, FR-006, FR-010, FR-011, FR-022)
- [x] T043 Ajustar `src/features/shared-view/components/PinForm.jsx` para elegir el mensaje por estado y `codigo`: 422 con `19007` o sin código → "El código no es correcto."; 429 con o sin código → "Demasiados intentos. Probá de nuevo en 15 minutos"; sin respuesta o 500 → error de conexión con los dígitos conservados (depende de T042; D13, FR-005, FR-008)
- [x] T044 Ajustar `ResultsView.jsx`, `ResultsKpis.jsx` y `ResultsBreakdown.jsx` de `src/features/shared-view/components/` a la forma nueva: `affiliate.name`, país desde `currency`, Clicks (`kpis.clicks`), Personas registradas (`kpis.registrations`), Reservas (`kpis.sales`), Valor generado y Comisión en un solo monto solo si vienen, desglose con `venue-event-rows.js`, y "actualizado hace…" desde la llegada de las cifras (`dataUpdatedAt`), no desde `updated_at` (depende de T040 a T042; D4, D11, FR-012 a FR-017)
- [x] T045 Con `VITE_USE_MOCKS=true`, recorrer los escenarios E1 a E31 de `quickstart.md` (incluidos E3 con un solo monto, E12 y E21 con `demo-pausado`), E33 y E39; correr `npm run lint` y `npm run build` (depende de T035 a T044)
- [x] T046 Contra el backend local con la Phase 17 de `backoffice-backend`, recorrer E32 y E34 a E38 de `quickstart.md`, y actualizar `MEMORY.md` y la línea "Fuera de estas tareas" de este archivo (depende de T045; FR-001, FR-003, FR-008, FR-010, FR-011, FR-021)

**Punto de control**: la página funciona igual con mocks y con el backend local; sin restos del contrato propuesto (`/shared-views`, `PIN_REQUIRED`, `totals`, `breakdown`).

---

## Fase 9: Hora de actualización vacía (2026-12-22)

- [X] T047 Aceptar `updated_at` en `null` en `src/features/shared-view/schemas/shared-view.schema.js` y comprobar, con la API simulada, que los resultados se muestran con `null` y con fecha (D11; aclaración del 2026-12-22)

## Dependencias

```text
Fase 1 ─► Fase 2 ─► Historia 1 ─► Historia 2 ─► Historia 3 ─┐
                             └──► Historia 4 ───────────────┴─► Cierre ─► Conexión (fase 8)
```

- **Historia 1**: solo necesita la base.
- **Historia 2**: necesita la historia 1, porque el PIN lleva a los resultados.
- **Historia 3**: necesita la historia 2.
- **Historia 4**: necesita la historia 1; se prueba completa con el PIN después de la historia 2.
- **Fase 8**: necesita el cierre. T035, T036 y T041 van en paralelo; T040 después de T036; después T037, T038, T039, T042, T043 y T044, en ese orden; al final, T045 y T046.
- `SharedViewPage.jsx` y `shared-view.mock.js` los tocan varias historias: esas tareas van una después de otra.

## Ejemplos de trabajo en paralelo

- **Fase 1**: T001, T002, T003 y T004.
- **Fase 2**: T005 y T006.
- **Historia 1**: T011, T012 y T013; después T014 y T015.
- **Historia 2**: T018 y T019; después T020.
- **Historia 4**: T027 y T028.
- **Fase 8**: T035, T036 y T041; T040 apenas termina T036.

## Estrategia

1. **Primera entrega**: fases 1 a 3. La página de resultados se puede mostrar a diseño y al backend.
2. **Segunda entrega**: historia 2. Cubre los dos tipos de acceso.
3. **Tercera entrega**: historias 3 y 4, y el cierre.

## Fuera de estas tareas

- Historia 5 y FR-025 a FR-029: backoffice y backend.
- Encabezado `X-Robots-Tag` y dominio de `/r/`: servidor donde se publique.
- Conexión con la API real: fase 8 (contrato acordado el 2026-12-21). Con mocks, probada el 2026-12-21; contra el backend local, el link no disponible y la cabecera `X-Vista-Acceso`; el usuario probó el ingreso con PIN y con link público el 2026-12-21.
