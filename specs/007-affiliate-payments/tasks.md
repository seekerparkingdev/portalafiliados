# Tareas: Pagos y facturas

**Entrada**: documentos de `specs/007-affiliate-payments/`

**Requisitos previos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Pruebas**: no hay tareas de pruebas automáticas, porque la spec no las pide y el proyecto no tiene test runner. Cada fase se valida con los escenarios 1 a 12 de `quickstart.md` y los afiliados simulados de su tabla.

## Formato: `[ID] [P?] [Historia?] Descripción`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin depender de tareas sin terminar de su fase)
- **[US1] a [US5]**: historia de usuario de la spec
- **A1 a A21**: agregados del plan, aprobados por el usuario el 2026-12-18
- **D1 a D15**: decisiones de `research.md`

**Reglas para todas las tareas**: textos exactos de la spec, el diseño o los agregados; estilos solo con clases de Tailwind y tokens (un valor arbitrario lleva un comentario que lo justifica); imports con `@/`; `features/payments` no importa nada de otra feature (salvo la configuración de `auth`, como las demás secciones); contratos con JSDoc; comentarios en español; ningún dato falso en `.jsx`; nunca porcentajes, bases ni forma de cálculo de la comisión; CLABE, CBU / CVU, RFC y CUIT completos nunca se guardan en el navegador ni se escriben en la consola.

---

## Fase 1: Preparación

**Objetivo**: lo que comparten la activación, Ventas y Pagos está en `src/`, y los afiliados simulados conocen los estados de pagos, sin cambiar nada de lo que se ve.

- [X] T001 [P] Mover `src/features/auth/schemas/payout-data.schema.js` a `src/utils/payout-data.schema.js` sin cambiar reglas ni mensajes; exportar además los campos de cuenta como `clabeSchema` ("La CLABE tiene 18 dígitos") y `cbuSchema` ("El CBU o CVU tiene 22 dígitos"), que usan los esquemas de México y Argentina; actualizar los imports y los `import(...)` de JSDoc en `src/features/auth/components/payout-country.js`, `PayoutDataStep.jsx`, `DoneStep.jsx`, `src/features/auth/mocks/payout-data.mock.js`, `src/features/auth/api/payout-data.api.js` y `src/features/auth/hooks/useSavePayoutData.js`; borrar el original (aprobado, D7, D10)
- [X] T002 Mover `src/features/auth/components/payout-country.js` a `src/config/payout-country.js`, importando el esquema desde `@/utils/payout-data.schema`; actualizar los imports de `PayoutDataStep.jsx` y `DoneStep.jsx`; borrar el original. Va después de T001 (aprobado, D7)
- [X] T003 Crear `src/components/PayoutDataFields.jsx` con los campos del paso 2 de la activación tal como están hoy en `PayoutDataStep.jsx` (razón social; RFC/CUIT y régimen/condición en dos columnas desde `sm`; CLABE o CBU / CVU con "Debe estar a nombre de la razón social."; constancia con `FileField` y su validación al elegir), recibiendo el objeto de `useForm` por props; `PayoutDataStep.jsx` lo usa y conserva su título, `Alert`, "Guardar y continuar", "Completar después" y la nota. Va después de T002 (aprobado, D7, FR-024)
- [X] T004 [P] Mover `src/features/sales/components/SalesPagination.jsx` a `src/components/Pagination.jsx` con una prop `label` para el `aria-label` del `<nav>` (Ventas pasa "Páginas de reservas"); actualizar `src/features/sales/pages/SalesPage.jsx`; borrar el original (aprobado, D13, FR-027)
- [X] T005 [P] En `src/app/AffiliateAccessGate.jsx`, reconocer la sección por el comienzo de la dirección (`/pagos` y `/pagos/datos-para-cobrar`), sin que `/panel` o `/mis-links` cambien su comportamiento (D8, FR-001)
- [X] T006 En `src/mocks/affiliates.js`: documentar en `MockBehavior` `settlement` (`awaiting_invoice` | `in_review` | `rejected` | `ready` | `paid` | `accumulated` | `none`), `settlementFrequency` (`month` | `fortnight` | `event`), `requiresInvoice`, `addsVat`, `extraOpenSettlements`, `payoutDataPending`, `accountOnHold`, `invoiceMismatch` (`amount` | `tax_id`), `paymentsFail` y `receiptFails`; Liverpool con `settlement: 'awaiting_invoice'` (el diseño, CLABE terminada en 4821); agregar los afiliados nuevos del quickstart: "Factura en revisión", "Factura rechazada", "Lista para pagar", "Pago nuevo", "Acumulada", "Sin factura obligatoria", "Sin IVA", "Quincenal", "Por evento" (2 abiertas más), "Datos para cobrar pendientes", "Cuenta en espera" y "Factura que no coincide"; `paymentsFail: true` en "Sin conexión" y `receiptFails: true` en "Falla la descarga"; sumar la spec 007 al comentario de cabecera (A20, FR-032)

**Punto de control**: `npm run lint` y `npm run build` pasan; la activación en México y Argentina se ve igual (pasos 2 y 3); Ventas pagina igual; `/pagos` sigue con el aviso provisional; "Secciones apagadas" escribiendo `/pagos/datos-para-cobrar` termina en `/panel`.

---

## Fase 2: Base común

**Objetivo**: esquemas, mocks, API, consultas, rutas y página con carga y error.

**⚠️ Ninguna historia puede empezar hasta terminar esta fase.**

- [X] T007 [P] Crear `src/features/payments/schemas/payments.schema.js` con Zod y `@typedef` según `data-model.md`: `Period` (`month` con `month` AAAA-MM; `fortnight` con `from` y `to` AAAA-MM-DD; `event` con `eventName`); `SettlementStatus` (`awaiting_invoice` | `in_review` | `rejected` | `ready` | `paid` | `accumulated`); `SettlementRow` (`id`, `period`, `salesCount` entero ≥ 0, `amount` monto ≥ 0, `status`, `invoiceName` texto o null, `paidAt` fecha o null, `hasReceipt`, `isOpen` "verdadero solo con `awaiting_invoice`, `in_review`, `rejected` o `ready`"); `Settlement` (lo de la fila más `closedAt`, `requiresInvoice`, `invoice` `{ name, uploadedAt, canReplace }` o null, `rejectionReason` texto o null "solo con `rejected`", `payment` `{ paidAt, method, reference, hasReceipt }` o null "solo con `paid`", `minimumAmount` o null "solo con `accumulated`", `billingData` o null); `BillingData` (`legalName`, `taxId`, `concept`, `amount`, `addsVat`, `cfdiUse` opcional "solo México"); `SettlementsPage` (`canManage`, `featured` o null, `otherOpenCount` entero ≥ 0, `hasUnseenPayment`, `collectedThisYear` monto, `year`, `items`, `page` ≥ 1, `pageSize` = 12, `totalRows` ≥ 0) con `superRefine` "ids únicos" e "`items.length` ≤ `pageSize`"; `PayoutAccount` (`status` `pending` | `active` | `awaiting_confirmation` | `on_hold`, `kind` `clabe` | `cbu`, `lastDigits` 4 dígitos o null "null con `pending`", `holdUntil` fecha y hora ISO o null); `PaymentsAttention` (`hasAttention`); y el formulario de factura: `pdf` "Subí tu factura en PDF." (tipo `application/pdf`), `xml` "El CFDI tiene que ser un archivo XML." (extensión `.xml`) obligatorio en México con "Falta el XML (CFDI) de tu factura.", cada uno "El archivo supera los 10 MB." sobre 10 MB; y el de cuenta con `clabeSchema` o `cbuSchema` de `@/utils/payout-data.schema`. Sin campos de porcentaje, base ni cuenta completa (D5, D10, FR-005, FR-015, FR-021, FR-028)
- [X] T008 [P] Crear `src/features/payments/utils/settlement-format.js`: período ("Octubre 2026", "1–15 oct 2026" con `formatDateRange`, o el nombre del evento), etiquetas de tarjeta e historial de A1, medio de pago ("Transferencia") y nombre del comprobante `comprobante-<afiliado>-<período>.<pdf|jpg|png>` según el tipo del archivo; montos con `formatMoney` del país y la moneda del afiliado (2 decimales con el código en la tarjeta, sin decimales en el historial y "Cobrado en") y fechas en la zona horaria del país (`TIME_ZONES`) (A1, A21, D15, FR-019, FR-029)
- [X] T009 Crear `src/features/payments/mocks/payments.mock.js` según `contracts/api.md` y D14: arma por afiliado (de `src/mocks/affiliates.js`) la liquidación de la tarjeta según `behavior.settlement` (`featured`: la abierta más antigua o, sin abiertas, la más reciente, pagada o acumulada; "Acumulada" muestra la acumulada) y el historial (5 meses para Liverpool como el diseño: octubre $20,855 con 640 ventas, septiembre $18,200 / 588, agosto $12,940 / 402, julio $16,310 / 515, junio $11,780 / 377; "Cobrado en 2026: $118,400"; varias páginas para "Listas largas"; ninguna para "Sin ventas"), los datos de Seeker por país (`[RAZÓN SOCIAL SEEKER MX]`, `[RFC SEEKER]`, `[USO CFDI]` como en el diseño; CUIT sin uso de CFDI en Argentina) y la cuenta; `canManage` según el rol de la persona en ese afiliado; responde `SECTION_DISABLED`, `AFFILIATE_FORBIDDEN`, `NOT_FOUND`, `FORBIDDEN_ROLE`, `INVOICE_*` (con `invoiceMismatch`), `INVOICE_LOCKED` y `NETWORK_ERROR` (sin conexión o `paymentsFail`); guarda en memoria la factura subida, la cuenta nueva (`awaiting_confirmation` con `holdUntil` 24 h después) y el pago visto; nunca guarda ni registra la cuenta completa; valida cada respuesta con `parseExact` y usa `simulateLatency`. Va después de T006 y T007 (FR-032)
- [X] T010 Crear `src/features/payments/api/payments.api.js` con `getSettlements`, `getSettlement`, `uploadInvoice` (`postForm`), `getReceipt` (archivo), `getPayoutAccount`, `updatePayoutAccount`, `savePayoutData` (`postForm`, la operación de la spec 001), `getPaymentsAttention` y `markPaymentsSeen`, alternando mocks y `apiClient` con `VITE_USE_MOCKS`, y validando las respuestas con los esquemas de T007. Va después de T009 (D3, D5, D9, D10, D12)
- [X] T011 Crear en `src/features/payments/hooks/` `useSettlements.js` (`['settlements', affiliateId, page]`, `keepPreviousData`, conserva los últimos datos si falla un cambio de página), `useSettlement.js` (`['settlement', affiliateId, settlementId]`, solo con un id elegido) y `usePayoutAccount.js` (`['payout-account', affiliateId]`); con `SECTION_DISABLED` invalidan `['affiliate-access', affiliateId]`, como Ventas. Va después de T010 (D3, FR-002)
- [X] T012 [P] Crear `src/features/payments/hooks/useSelectedSettlement.js`: lee `?liquidacion=<id>`, cambia la elegida con `replace` (sin sumar pasos al historial) y la quita con `NOT_FOUND` (D1, contracts/routes.md)
- [X] T013 En `src/app/pages.js` y `src/app/router.jsx`: `/pagos` muestra `PaymentsPage` y `/pagos/datos-para-cobrar` muestra `PayoutDataPage`, los dos con `React.lazy`, dentro de `AffiliateAccessGate`; sale el aviso provisional de Pagos (contracts/routes.md)
- [X] T014 Crear `src/features/payments/pages/PaymentsPage.jsx` con el título "Pagos", el indicador de carga y el error "No pudimos cargar tus pagos", "Revisá tu conexión y probá de nuevo." y "Reintentar" (reglas 1 a 4 de "Qué se muestra" del plan), con la grilla del plan (tarjeta 2/3 y columna 1/3 desde 1024 px, una columna debajo de 768 px); y `src/features/payments/pages/PayoutDataPage.jsx` vacío por ahora (A9, FR-026, FR-030)

**Punto de control**: Liverpool abre `/pagos` con el título y la carga; "Sin conexión" muestra el error con "Reintentar"; "Secciones apagadas" lleva a `/panel`.

---

## Fase 3: Historia 1 - Saber cuánto cobra y en qué paso está (P1) 🎯 Primera entrega

**Objetivo**: la tarjeta de la liquidación con su estado, la barra y el punto de aviso.

**Prueba independiente**: escenario 1 y 7 del quickstart con los afiliados de cada estado.

- [X] T015 [P] [US1] Crear `src/features/payments/components/SettlementStatusLabel.jsx`: etiqueta con texto y color por estado (A1), con una variante para la tarjeta y otra para el historial, usando los colores de estado que ya usan Eventos y Ventas (FR-005)
- [X] T016 [P] [US1] Crear `src/features/payments/components/SettlementSteps.jsx`: cuatro pasos "Liquidado", "Subí la factura", "Revisión de Seeker" y "Pagado" con raya completa, actual o pendiente como el diseño; solo "Liquidado" y "Pagado" sin factura obligatoria; el paso actual dicho en texto para lectores de pantalla (`aria-current="step"`); sin barra para `accumulated` (FR-006, FR-031)
- [X] T017 [US1] Crear `src/features/payments/components/SettlementCard.jsx`: "Liquidación de <período>", el monto con 2 decimales y el código de moneda ("$20,855.00 MXN"), "<n> ventas confirmadas · cierre <fecha>", la etiqueta y la barra; debajo, según el estado (tabla "La tarjeta según el estado" del plan): factura en revisión (A2), motivo de rechazo (A3), lista para pagar con y sin factura obligatoria (A4), pagada con fecha, medio y referencia (A5; "Descargar comprobante" llega en US3), acumulada con el mínimo (A6); y el aviso de otras abiertas "Tenés <n> liquidaciones más por facturar. Elegilas en el historial." o "por cobrar" (A7). Deja un lugar para la zona para subir (US2). Va después de T015 y T016 (FR-004 a FR-012)
- [X] T018 [P] [US1] Crear `src/features/payments/hooks/usePaymentsAttention.js` (`['payments-attention', affiliateId]`, solo con `sections.payments`; si falla, sin punto) y `useMarkPaymentsSeen.js` (`useMutation`; al terminar invalida el aviso) (D9, FR-033)
- [X] T019 [US1] En `src/components/MainNavigation.jsx`, aceptar una marca por sección y dibujar un círculo de color junto al nombre, en el encabezado y en la barra inferior, con el texto "Pagos, tenés novedades" para lectores de pantalla; en `src/app/CurrentNavigation.jsx`, usar `usePaymentsAttention` del afiliado elegido y marcar `/pagos`. Va después de T018 (A16, FR-033)
- [X] T020 [US1] En `PaymentsPage.jsx`, mostrar la tarjeta con `featured` o la elegida (`useSelectedSettlement` + `useSettlement`) y, si la lista trae `hasUnseenPayment` (esté o no esa liquidación en la tarjeta), enviar `useMarkPaymentsSeen` una vez. Va después de T017 y T019 (FR-007, FR-008, FR-033)

**Punto de control**: escenario 1 completo con los siete afiliados de estado; Liverpool contra el Figma; el punto en "Pagos" con Liverpool, "Factura rechazada" y "Pago nuevo" (se apaga al abrir Pagos) y no con "Lista para pagar"; con `varios@seeker.test` (Lectura), sin punto. Medir la velocidad (SC-001).

---

## Fase 4: Historia 2 - Subir la factura (P1)

**Objetivo**: datos para facturar, copiar, subir y reemplazar la factura.

**Prueba independiente**: escenario 2 del quickstart, en México y Argentina.

- [X] T021 [P] [US2] Crear `src/features/payments/hooks/useCopyText.js` (copia un texto, "¡Copiado!" 2 segundos, falla si no hay `navigator.clipboard`) y `src/features/payments/components/BillingData.jsx`: "Datos para facturar" con Razón social, RFC o CUIT, Concepto, Monto ("<monto> + IVA" solo con `addsVat`) y Uso CFDI (solo México), y "Copiar datos", que copia un dato por línea ("Razón social: …"); si no se puede, "No pudimos copiar. Seleccioná los datos y copialos a mano." (A12, D11, FR-013, FR-014)
- [X] T022 [P] [US2] Crear `src/features/payments/hooks/useUploadInvoice.js` (`useMutation`; al terminar invalida `settlements`, `settlement` y el aviso; con `INVOICE_LOCKED` o `FORBIDDEN_ROLE` también) (D5, D6, FR-016)
- [X] T023 [US2] Crear `src/features/payments/components/InvoiceUpload.jsx`: la zona punteada del diseño ("Arrastrá tu factura o hacé click para subirla", "PDF + XML (CFDI) · hasta 10 MB"; en Argentina "PDF · hasta 10 MB") que también se abre con teclado y tiene `<label>`; acepta soltar o elegir los archivos juntos o de a uno; lista de elegidos con "Quitar"; "Enviar factura" con "Enviando…" y sin poder enviar otra vez; los errores de A10 antes de enviar (con el esquema de T007) y los del servidor; con `pending` en la cuenta, el aviso de A15. Va después de T022 (A10, A11, A15, FR-015 a FR-017, FR-024, FR-031)
- [X] T024 [US2] En `SettlementCard.jsx` y `PaymentsPage.jsx`: `InvoiceUpload` en `awaiting_invoice` y `rejected`, y "Reemplazar factura" en `in_review` con `canReplace` (abre la misma zona), solo con `canManage`; la nota del diseño "Te avisamos por email cuando Finanzas la apruebe. El pago sale dentro de los 10 días hábiles siguientes." en esos estados; `BillingData` en la columna derecha mientras la liquidación tenga `billingData`. Va después de T021 y T023 (FR-003, FR-009, FR-010, FR-013)

**Punto de control**: escenario 2 completo; "Factura que no coincide" muestra el aviso del monto y no cambia de estado; con Lectura, sin zona ni "Reemplazar factura".

---

## Fase 5: Historia 3 - Ver el historial y descargar comprobantes (P2)

**Objetivo**: historial con páginas, elegir una abierta y comprobantes.

**Prueba independiente**: escenario 3 del quickstart.

- [X] T025 [P] [US3] Crear `src/features/payments/components/SettlementsHistory.jsx`: "Historial" con "Cobrado en <año>: <monto>" y la tabla del diseño (Período, Ventas, Monto, Factura, Estado, Fecha de pago, Comprobante), "—" donde no hay dato y "Descargar" con comprobante; el período de una abierta es un botón que la muestra arriba y la que está arriba dice "En pantalla"; desde 768 px (A17, FR-018, FR-019)
- [X] T026 [P] [US3] Crear `src/features/payments/components/SettlementsCards.jsx`: debajo de 768 px, una tarjeta por liquidación con período y estado, ventas y monto, factura, fecha de pago y "Descargar", con el mismo botón para las abiertas (A18, FR-030)
- [X] T027 [P] [US3] Crear `src/features/payments/hooks/useDownloadReceipt.js`: pide el comprobante y lo guarda con `saveFile` y el nombre de T008; "Descargando…" mientras tanto y, si falla, "No pudimos descargar el comprobante." con "Reintentar" (A21, D12, FR-020)
- [X] T028 [US3] En `PaymentsPage.jsx` y `SettlementCard.jsx`: el historial con `Pagination` ("Páginas del historial", "Mostrando 1–12 de 40"); elegir una abierta cambia la tarjeta y la dirección; "Descargar comprobante" en la tarjeta pagada y "Descargar" en el historial; si falla un cambio de página, la tarjeta sigue y el error con "Reintentar" reemplaza la tabla. Va después de T025 a T027 (A19, FR-008, FR-011, FR-027)

**Punto de control**: escenario 3 completo con "Listas largas", "Por evento" y "Falla la descarga".

---

## Fase 6: Historia 4 - Mantener la cuenta de cobro (P2)

**Objetivo**: ver, actualizar y completar la cuenta de cobro.

**Prueba independiente**: escenario 4 del quickstart.

- [X] T029 [P] [US4] Crear `src/features/payments/components/PayoutAccountCard.jsx`: "Tu cuenta de cobro" con "CLABE terminada en <4>" o "CBU / CVU terminado en <4>" y "Actualizar datos bancarios" (solo con `canManage`); en espera, "Pagos en espera hasta el <fecha y hora>. Confirmá la cuenta nueva desde el email que te enviamos."; con `pending`, "Faltan tus datos para cobrar. Sin ellos no podemos pagarte." y "Completar datos para cobrar" (solo con `canManage`) a `/pagos/datos-para-cobrar`; su propia carga y "No pudimos cargar tu cuenta de cobro" con "Reintentar" (A9, A13, A14, FR-021, FR-023, FR-024)
- [X] T030 [US4] Crear `src/features/payments/hooks/useUpdateBankAccount.js` (`useMutation` con `gcTime: 0`; invalida `payout-account`) y `src/features/payments/components/BankAccountForm.jsx` en el mismo recuadro: "Nueva CLABE" o "Nuevo CBU / CVU" con el esquema de T007, "Guardar" ("Guardando…") y "Cancelar"; se vacía al guardar o cancelar; al guardar, "Te enviamos un email para confirmar la nueva cuenta. Los pagos quedan en espera 24 h."; errores de conexión y `FORBIDDEN_ROLE` del plan. Va después de T029 (A13, D10, FR-022, FR-025)
- [X] T031 [US4] Crear `src/features/payments/hooks/useSavePayoutData.js` (`useMutation` con `gcTime: 0`; invalida `payout-account` y `settlements`) y completar `PayoutDataPage.jsx`: "Datos para cobrar tu comisión", `PayoutDataFields` con el esquema del país (`@/config/payout-country`), "Guardar" y "Cancelar" (vuelve a `/pagos`); al guardar vuelve a `/pagos` con "Guardamos tus datos. Finanzas revisa tu constancia antes de tu primer pago."; sin `canManage` o con la cuenta que no está `pending`, lleva a `/pagos`. Va después de T003 (A14, FR-024, FR-025)
- [X] T032 [US4] En `PaymentsPage.jsx`, `PayoutAccountCard` debajo de "Datos para facturar" (o solo, si no hay datos para facturar), con `BankAccountForm` al pulsar "Actualizar datos bancarios", y el aviso de datos guardados al volver de `PayoutDataPage`. Va después de T030 y T031 (FR-021 a FR-024)

**Punto de control**: escenario 4 completo; con Lectura, ni "Actualizar datos bancarios" ni "Completar datos para cobrar", y `/pagos/datos-para-cobrar` lleva a `/pagos`.

---

## Fase 7: Historia 5 - Entender estados sin datos (P3)

**Objetivo**: sin liquidaciones, errores, sección apagada, pausa y sin comisión.

**Prueba independiente**: escenario 5 del quickstart.

- [X] T033 [P] [US5] Crear `src/features/payments/components/NoSettlements.jsx` ("Todavía no tenés liquidaciones" y "La primera se genera al cierre del período con tus comisiones confirmadas.") y mostrarlo en `PaymentsPage.jsx` sin `featured`, con la cuenta de cobro a la vista (A8, FR-026)
- [X] T034 [US5] Verificar y ajustar en `PaymentsPage.jsx` los casos límite de la spec: sección apagada durante el uso (lleva a `/panel`), cambio de afiliado (todo del nuevo, sin la elegida del anterior), factura aprobada mientras se reemplaza (`INVOICE_LOCKED`), subida sin conexión (no cambia el estado), ajuste negativo, quincenal, por evento, sin IVA, nombres largos que pasan de línea; "En pausa" y "Sin comisión" ven Pagos igual (FR-001, FR-002, US5)

**Punto de control**: escenario 5 completo.

---

## Fase 8: Cierre

**Objetivo**: accesibilidad, anchos, diseño, privacidad, velocidad, roles y lo ya construido.

- [X] T035 [P] Accesibilidad con teclado y lector de pantalla: orden de foco tarjeta → zona para subir → datos para facturar → cuenta → historial → páginas; la zona se abre con teclado; el paso actual y el punto de "Pagos" se anuncian; los errores se asocian a su campo; áreas táctiles de 44 px (escenario 10, FR-031)
- [X] T036 [P] Anchos de 320, 375, 767, 768, 1024, 1280 y 1440 px con Liverpool, "Listas largas", "Por evento" y Argentina: sin desplazamiento horizontal, columnas como el plan, historial como tabla o tarjetas (escenario 9, FR-030, SC-006)
- [X] T037 [P] Comparar con el diseño (nodo 5357:26369, por `figma-mcp-rs`) a 1440 px: espaciados, tipografías, colores, barra y zona punteada; anotar en `plan.md` → "Diferencias con el diseño" lo que no coincida y no esté ya listado
- [X] T038 [P] Privacidad: build de producción sin mocks (`npm run build` y buscar `factura-en-revision` en `dist/`, debe dar 0 archivos); en el build con mocks, después de actualizar la cuenta y completar datos, buscar CLABE, CBU, RFC y CUIT completos en `localStorage`, `sessionStorage` y la consola; las respuestas sin porcentajes ni bases (escenario 8, FR-025, FR-028, SC-004)
- [X] T039 Velocidad con 4G normal (8,1 Mb/s, 165 ms), sin caché, build con mocks servido aparte: la tarjeta de Liverpool en menos de 3 s; si no, revisar el tamaño del bloque de `payments` (escenario 11, SC-001)
- [X] T040 Roles y regresión: con `panel@seeker.test` (Admin), `cuenta@seeker.test` (Finanzas) y `varios@seeker.test` (Lectura), lo del escenario 6; la activación en México y Argentina (spec 001), la navegación y "Tus pagos" de Mi panel (spec 003) y las páginas de Ventas (spec 006) siguen igual (escenarios 6 y 12, FR-003, SC-005)
- [X] T041 `npm run lint` y `npm run build` sin errores; sin imports entre features (salvo la configuración de `auth`), sin `../../`, sin TypeScript ni CSS nuevo; actualizar `MEMORY.md` con el estado de la feature 007 y la decisión sobre `payout-country.js` (Constitución, `AGENTS.md`)

---

## Dependencias

```text
Fase 1 ─► Fase 2 ─► Historia 1 ─┬─► Historia 2 ─┐
                                ├─► Historia 3 ─┼─► Historia 5 ─► Cierre
                                └─► Historia 4 ─┘
```

- **Historia 1**: solo necesita la base.
- **Historias 2, 3 y 4**: independientes entre sí, pero las tres tocan `PaymentsPage.jsx` (T024, T028, T032) y `SettlementCard.jsx` (T024, T028): esas tareas van una después de otra.
- **Historia 4**: T031 necesita `PayoutDataFields` (T003).
- **Historia 5**: usa la tarjeta, la cuenta y el historial.
- `PaymentsPage.jsx` lo tocan T014, T020, T024, T028, T032, T033 y T034: van una después de otra.

## Ejemplos de trabajo en paralelo

- **Fase 1**: T001, T004 y T005 en paralelo; después T002, T003 y T006 (T006 puede ir junto con T002).
- **Fase 2**: T007, T008 y T012; después T009, T010 y T011, en ese orden; después T013 y T014.
- **Historia 1**: T015, T016 y T018; después T017 y T019; después T020.
- **Historias 2, 3 y 4**: T021, T022, T025, T026, T027 y T029 en paralelo.
- **Cierre**: T035 a T038 en paralelo; T039 a T041 al final.

## Estrategia

1. **Primera entrega**: fases 1 a 3. Pagos muestra la liquidación con su estado y el punto de aviso.
2. **Segunda entrega**: historia 2. Subir la factura.
3. **Tercera entrega**: historias 3 y 4. Historial, comprobantes y cuenta de cobro.
4. **Cuarta entrega**: historia 5 y cierre.

## Fuera de estas tareas

- Conexión con la API real y los pedidos de `contracts/api.md`: cuando cierre el backend.
- Emails y recordatorios: los envía Seeker.
- SC-002 (subir una factura en menos de 2 minutos) se observa en el escenario 2; SC-003 con datos reales, con el backend.

---

## Fase 9: Convergencia

- [X] T042 En `src/mocks/affiliates.js`, agregar el afiliado simulado "RFC que no coincide" con `invoiceMismatch: 'tax_id'` (el comportamiento ya existe en `payments.mock.js`, pero ningún afiliado lo usa) y sumarlo a la tabla de afiliados de `quickstart.md` con "Al subir: El RFC de la factura no coincide." (CUIT con `VITE_COUNTRY=ar`) según FR-032 (partial)
- [ ] T043 En `src/features/payments/components/SettlementCard.jsx`, decidir "por facturar" o "por cobrar" del aviso de otras abiertas según el estado de esas otras liquidaciones ("por cobrar" si alguna solo espera el pago), no según `requiresInvoice` de la liquidación de la tarjeta; hoy el contrato solo trae `otherOpenCount`, así que antes de implementar hay que consultar al usuario si se suma un dato a `SettlementsPage` (cambio de contrato) según plan A7 y FR-008 (partial). **En espera**: el usuario decidió el 2026-12-21 hacerla cuando cierre el backend (pedido 8 de `contracts/api.md`)

## Fase 10: Correcciones de la revisión del PR

- [X] T044 En `src/features/payments/pages/PaymentsPage.jsx`, mostrar "Guardamos tus datos…" una sola vez: tomarlo del estado de la navegación al entrar y limpiarlo del historial (conservando la liquidación elegida en la dirección), para que no vuelva al recargar ni al volver atrás, según plan A14 y FR-024 (partial). Mismo arreglo que T046 de la spec 008

## Fase 11: Conexión con el backend, etapa 1 (2026-12-22)

**Objetivo**: Pagos muestra los montos, la cuenta y los datos para cobrar del backend real, y la cuenta nueva se confirma desde el email. Lo de Finanzas queda guardado sin mostrarse. Plan › "Conexión con el backend".

**Prueba independiente**: E1 a E11 de "Etapa 1" en quickstart.md, con datos simulados; E12 con el backend.

- [X] T045 Separar lo de Finanzas sin cambiarlo: `api/settlements.api.js`, `mocks/settlements.mock.js`, `schemas/settlements.schema.js` y `pages/SettlementsPage.jsx` en `src/features/payments/`, sin ruta ni quien los importe; quitar el aviso de `src/app/CurrentNavigation.jsx` (Etapas, D19)
- [X] T046 [P] Pasar `PaymentsCard` a `src/components/` y su esquema a `src/utils/payments-summary.schema.js`, con el enlace y "Cobrado en" opcionales; Mi panel no cambia (FR-034, FR-035, A22)
- [X] T047 `src/features/payments/schemas/payments.schema.js`, `api/payments.api.js` y `utils/`: las cinco operaciones del contrato y la fecha límite en la zona del país (depende de T045 y T046; D17, D18, D20, FR-038)
- [X] T048 `src/features/payments/mocks/payments.mock.js`, `src/mocks/payout-accounts.js`, `src/mocks/affiliates.js` y `sees_billing_data` en `affiliate-access.mock.js`, con los casos de la etapa 1 (depende de T047; FR-032)
- [X] T049 `src/features/payments/hooks/`: montos, datos para cobrar, cambio de cuenta, completar y confirmar, y volver a consultar la configuración con 19028, 19029 o 19030 (depende de T047; FR-002, FR-003, FR-025)
- [X] T050 [US5] [US6] `src/app/sections.js` y `PaymentsPage.jsx`: quién ve qué, con carga y error por recuadro (depende de T046 y T049; D16, FR-001, FR-003, FR-026, FR-030, FR-034, A28)
- [X] T051 [US4] `PayoutAccountCard.jsx` y `BankAccountForm.jsx`: cuenta, datos que faltan, cambio sin confirmar y errores del campo (depende de T049; FR-021 a FR-024, A24, A25)
- [X] T052 [US4] `PayoutDataPage.jsx` y `src/components/PayoutDataFields.jsx`: solo lo que falta, el resto sin editar; quitar `withCompanyFields` y los esquemas que solo usaba (depende de T049; FR-024, A26)
- [X] T053 [US4] `ConfirmBankAccountPage.jsx`, `src/app/pages.js` y `router.jsx` (depende de T049; FR-036, FR-037, A23, A27)
- [X] T054 `npm run lint`, `npm run build` y revisar que la publicación no tenga datos simulados ni lo de Finanzas (depende de T050 a T053; Constitución VI, Etapas)
- [X] T055 Recorrer E1 a E11, incluidas las regresiones (depende de T054; SC-001, SC-004, SC-006 a SC-008)
- [ ] T056 E12 con el backend, con OK para escribir en develop; actualizar el estado de `spec.md` y `MEMORY.md` (depende de T055; SC-007)

**Orden**: T045 y T046 → T047 → T048 y T049 → T050 a T053 → T054 → T055 → T056.

## Fase 12: Convergence (2026-12-22)

- [X] T057 En `useCompletePayoutData.js` y `PayoutDataPage.jsx`: usar la respuesta al guardar, para que Pagos no muestre "Faltan tus datos" junto a "Guardamos tus datos" per FR-024 (partial)
- [X] T058 En `useRequestBankChange.js`: una consulta anterior al pedido no borra el aviso del cambio pedido per FR-022, FR-023 (partial)
- [X] T059 En los dos hooks: si la persona ya salió, la respuesta no deja los datos para cobrar en la caché per FR-025 (partial)
