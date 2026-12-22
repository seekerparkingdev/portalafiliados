# Modelo de datos: Ventas

## Forma del backend (vigente desde el 2026-12-22)

Reemplaza a `SalesQuery`, `SalesPage`, `SalesTotals`, `Sale` y `SalesScope` de más abajo, que quedan como referencia de las reglas.

| Antes | Ahora |
|-------|-------|
| `dateFrom`, `dateTo`, `venueId`, `eventId`, `status` | `date_from`, `date_to` (los dos o ninguno), `venue_id`, `event_id`, `commission_status`; ids numéricos; `per_page` 50 |
| `sales[]` | `data[]` |
| `code`, `createdAt` | `reservation { id, code }` (`code` puede ser null: se muestra `id`), `date` (`AAAA-MM-DD HH:mm:ss`) |
| `event`, `venue` opcionales | `event` y `venue` pueden ser null |
| `origin` | `attributed` (sí/no), solo con `can_choose_origin` |
| `amount`, `commissionStatus` | `value`, `commission_status` |
| `totals.reservations`, `linkReservations`, `cancelledReservations`, `pendingCommission` | `summary.sales`, `link_sales`, `cancelled_sales`, `pending`; `value` y `commission` igual |
| `page`, `pageSize`, `totalRows` | `pagination { current_page, last_page, per_page, total }` |
| `updatedAt` | No llega: se usa la hora de llegada (D18) |
| `SalesScope.events` | `ventas/eventos`: `[{ id, name, venue_id }]` |
| Período inicial con `?evento=` | `all`: sin fechas (D15) |

Exportación preparada aparte: `{ id, estado }` con `estado` `pending`, `processing`, `completed`, `failed` o `expired`; el resto se descarta.

Lo que la pantalla recibe y envía. Los esquemas Zod y los `@typedef` van en `src/features/sales/schemas/sales.schema.js`. Ningún dato de esta lista se calcula en el navegador.

## Configuración del afiliado (cambia)

La de las specs 001, 003 y 005 suma un dato:

| Campo | Valores | Regla |
|-------|---------|-------|
| `sections.sales` | sí/no | «Detalle por reserva». Sin él, Ventas no aparece y nada de esta feature se pide (FR-001) |

Se usan los que ya existen: `sharesLinks`, `canChooseOrigin`, `commissionMode` (`amount`: solo comisión; `amount_and_value`: comisión y valor; `none`: sin comisión), `country`, `currency` e `isPaused`.

**Qué columnas y filtros se ven**:

| Dato | Se ve si |
|------|----------|
| Columna Origen, filtro "Origen" y "<n> vía tus links" | `canChooseOrigin` (comparte links y ve todas las ventas) |
| Columna Monto y total "Valor de las reservas" | `commissionMode` ≠ `amount` |
| Columna "Tu comisión", columna Estado, filtro "Estado" y total "Tu comisión" | `commissionMode` ≠ `none` |

## SalesQuery (lo que pide la pantalla)

| Campo | Valores | Regla |
|-------|---------|-------|
| `dateFrom`, `dateTo` | AAAA-MM-DD | Según el período; "Personalizado" con las reglas de Mi panel (hasta 12 meses, sin fechas futuras) |
| `venueId` | id o vacío | Vacío: "Todos mis venues" |
| `eventId` | id o vacío | Solo eventos del venue elegido |
| `origin` | `all`, `links`, `event` | Solo si `canChooseOrigin`; si no, no se envía |
| `status` | `all`, `pending`, `confirmed`, `cancelled` | Solo si se ve la comisión; si no, no se envía |
| `page` | entero ≥ 1 | No va en el CSV |

## SalesPage (lo que recibe)

| Campo | Valores | Regla |
|-------|---------|-------|
| `totals` | `SalesTotals` | De todas las reservas de los filtros, no solo de la página |
| `sales` | lista de `Sale`, hasta `pageSize` | De la más nueva a la más vieja; ids únicos |
| `page` | entero ≥ 1 | La pedida |
| `pageSize` | entero ≥ 1 | 50 |
| `totalRows` | entero ≥ 0 | Todas las filas de los filtros, incluidas las anuladas (FR-017) |
| `updatedAt` | fecha y hora | Última actualización de las cifras (FR-019) |

## SalesTotals

| Campo | Valores | Regla |
|-------|---------|-------|
| `reservations` | entero ≥ 0 | Sin las anuladas |
| `cancelledReservations` | entero ≥ 0 | Para "<n> anuladas no se cuentan"; si es 0 no se muestra |
| `linkReservations` | entero ≥ 0, opcional | Solo con `canChooseOrigin` |
| `value` | monto ≥ 0, opcional | Falta con "Solo comisión" |
| `commission` | monto ≥ 0, opcional | Falta con "No ver comisión" |
| `pendingCommission` | monto ≥ 0, opcional | Con `commission`; "<monto> por confirmar" si es mayor que 0 |

## Sale (una reserva)

| Campo | Valores | Regla |
|-------|---------|-------|
| `id` | texto | Único |
| `code` | texto | Número de reserva ("SK-884120"); la pantalla le agrega "#" |
| `createdAt` | fecha y hora con zona | Se muestra en la hora del país (D10) |
| `event` | `{ id, name }`, opcional | Falta si la reserva no tiene evento |
| `venue` | `{ id, name }` | Siempre |
| `customer` | texto | Ya enmascarado por el servidor ("J*** M."); la pantalla no lo transforma ni lo guarda |
| `origin` | `links`, `event`, opcional | Solo con `canChooseOrigin`. `links`: atribuida al afiliado por link o cupón ("Vía tu link"); `event`: otra venta del evento ("Venta del evento") |
| `amount` | monto ≥ 0, opcional | Falta con "Solo comisión" |
| `commission` | monto ≥ 0, opcional | Falta con "No ver comisión"; anulada = 0 |
| `commissionStatus` | `pending`, `confirmed`, `cancelled`, opcional | Con `commission`. El servidor manda `confirmed` también para liquidada, pagada o ajustada (FR-011) |

**Prohibido en cualquier respuesta** (FR-022): porcentaje, monto fijo o tipo de regla, base de cálculo, service charge por reserva, datos de otros afiliados, venues o eventos fuera del alcance y datos personales del cliente sin enmascarar. El esquema usa `parseExact` en los mocks: un campo de más hace fallar la respuesta simulada.

**Validaciones del esquema**:

- `totals` y cada `Sale` tienen o no `value`/`amount`, `commission`/`commissionStatus` y `origin`/`linkReservations` en forma pareja.
- `sales.length` ≤ `pageSize` y `totalRows` ≥ la cantidad de filas de la página.
- `commission` es 0 si `commissionStatus` es `cancelled`.

## SalesScope (venues y eventos para los filtros)

La misma operación que Mi panel (`/scope`), con su propio esquema en esta feature: `venues` (`{ id, name }`) y `events` (`{ id, name, venueId }`).

## Filtros en la página

| Campo | Inicial | Inicial al llegar con `?evento=` |
|-------|---------|----------------------------------|
| `period` | `month` ("Este mes") | `custom`, de hoy menos 12 meses a hoy |
| `venueId` | vacío | El venue del evento |
| `eventId` | vacío | El evento |
| `origin` | `all` | `all` |
| `status` | `all` | `all` |
| `page` | 1 | 1; vuelve a 1 con cada cambio de filtro |

No se guardan: al salir de la sección o cambiar de afiliado vuelven los iniciales.
