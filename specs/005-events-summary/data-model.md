# Modelo de datos: Resumen de eventos

Datos que la pantalla recibe. Se validan con Zod en `src/features/events/schemas/events.schema.js`, con `@typedef` en JSDoc. Los campos opcionales faltan cuando la configuración los oculta (D6).

## Configuración del afiliado (cambia)

Ya existe (`src/features/auth/schemas/affiliate-access.schema.js`). Suma un campo (D2):

| Campo | Tipo | Regla |
|-------|------|-------|
| `sections.events` | booleano | Si Seeker habilitó "Resumen de eventos" (FR-001) |

## `EventsQuery` (lo que se pide)

| Campo | Tipo | Regla |
|-------|------|-------|
| `status` | `upcoming` \| `ongoing` \| `finished` | Empieza en `upcoming`. `upcoming` trae próximos y en curso (FR-013) |
| `venueId` | texto o nada | Nada es "Todos mis venues" |

## `EventsSummary` (lo que se recibe)

| Campo | Tipo | Regla |
|-------|------|-------|
| `updatedAt` | fecha y hora ISO | Cuándo se calcularon las cifras (FR-022) |
| `includesServiceCharge` | booleano | Cambia la nota y "sin service charge" (FR-010) |
| `venues` | lista de `{ id, name }` | Venues del alcance, para el filtro; no depende de los filtros |
| `totals` | `EventsTotals` | Para los filtros elegidos |
| `events` | lista de `AffiliateEvent` | Ya filtrada y ordenada (FR-009) |

## `EventsTotals`

| Campo | Tipo | Regla |
|-------|------|-------|
| `events` | entero ≥ 0 | Eventos del venue elegido en todos los estados: próximos, en curso y terminados en los últimos 12 meses (FR-013) |
| `upcoming` | entero ≥ 0 | Cuántos de esos son próximos o en curso |
| `reservations` | entero ≥ 0 | |
| `linkReservations` | entero ≥ 0, opcional | Solo si comparte links y ve todas las ventas (FR-006) |
| `value` | monto ≥ 0, opcional | Salvo con "Solo comisión" (`commissionMode: amount`), como Mi panel (FR-008) |
| `commission` | monto ≥ 0, opcional | Salvo con "No ver comisión" (FR-008) |
| `pendingCommission` | monto ≥ 0, opcional | Parte por confirmar; llega con `commission` (FR-012) |

## `AffiliateEvent`

| Campo | Tipo | Regla |
|-------|------|-------|
| `id` | texto | Se usa en `/ventas?evento=<id>` |
| `name` | texto | |
| `dateFrom`, `dateTo` | fecha AAAA-MM-DD | `dateTo` ≥ `dateFrom`; iguales en un evento de un día |
| `venueName` | texto | |
| `parkingLots` | lista de `{ id, name }`, al menos 1 | Solo los visibles para el afiliado (FR-003, D9) |
| `status` | `upcoming` \| `ongoing` \| `finished` | Lo decide el servidor (D5) |
| `reservations` | entero ≥ 0 | |
| `linkReservations` | entero ≥ 0, opcional | Igual que en los totales |
| `value` | monto ≥ 0, opcional | Igual que en los totales |
| `commission` | monto ≥ 0, opcional | Igual que en los totales |

Reglas de la lista:

- Los identificadores no se repiten.
- Con `linkReservations`, `value` o `commission` ausentes en los totales, faltan también en todos los eventos, y al revés.
- Nunca llegan porcentajes, bases, tipo de regla, service charge por reserva ni datos de clientes (FR-020): el esquema rechaza campos de más en los mocks (`parseExact`).

## Textos que arma la pantalla

| Dato | Texto |
|------|-------|
| Fecha | `formatDateRange` de `src/utils/results-format.js`: "8 nov 2026" o "24 – 26 oct 2026" |
| Estacionamientos | "Plaza de Toros · Estac. A y B"; con 3 o más, "Auditorio Nacional · 3 estacionamientos" (D9) |
| Reservas | "1,204 (201)" con `linkReservations`; si no, "1,204" |
| Estado | "Próximo", "En curso" o "Finalizado" |
| Montos | Completos con `formatMoney` debajo de un millón; abreviados ("$1.68M") desde un millón, con el monto completo para lectores de pantalla (D10) |
