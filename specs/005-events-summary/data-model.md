# Modelo de datos: Resumen de eventos

Datos que la pantalla recibe, con los nombres del backend. Se validan con Zod en `src/features/events/schemas/events.schema.js`, con `@typedef` en JSDoc. Los campos opcionales faltan cuando la configuración los oculta (D6).

## Configuración del afiliado (cambia)

`src/features/auth/schemas/affiliate-access.schema.js`:

| Campo | Tipo | Regla |
|-------|------|-------|
| `sections.events` | booleano | Si Seeker habilitó "Resumen de eventos" (FR-001) |
| `with_service_charge` | booleano | Sus montos incluyen service charge (FR-010, D17) |
| `with_extras` | booleano | Sus montos incluyen extras, con los seguros (FR-010, D17) |

## `EventsQuery` (lo que elige la persona)

| Campo | Tipo | Se envía como | Regla |
|-------|------|---------------|-------|
| `when` | `upcoming` \| `ongoing` \| `past` | `when` | Empieza en `upcoming` (FR-013) |
| `venueId` | entero o nada | `venue_id` | Nada es "Todos mis venues" |
| `page` | entero ≥ 1 | `page` | Vuelve a 1 al cambiar un filtro (FR-024) |

## `EventsSummary` (lo que se recibe)

| Campo | Tipo | Regla |
|-------|------|-------|
| `events` | lista de `AffiliateEvent` | La página pedida, ya filtrada y ordenada (FR-009) |
| `summary` | `EventsTotals` | |
| `pagination` | `{ current_page, last_page, per_page, total }`, enteros | `total` cuenta los eventos de los filtros (FR-024) |

## `EventsTotals`

| Campo | Tipo | Regla |
|-------|------|-------|
| `counts.all` | entero ≥ 0 | Eventos del venue elegido en todos los estados (FR-013) |
| `counts.upcoming` | entero ≥ 0 | Cuántos de esos no empezaron |
| `sales` | entero ≥ 0 | De los filtros elegidos, todas las páginas; igual que los siguientes |
| `link_sales` | entero ≥ 0, opcional | Solo si comparte links y ve todas las ventas (FR-006) |
| `value` | monto ≥ 0, opcional | Salvo con "Solo comisión", como Mi panel (FR-008) |
| `commission` | monto ≥ 0, opcional | Salvo con "No ver comisión" (FR-008) |
| `pending` | monto ≥ 0, opcional | Parte por confirmar; llega con `commission` (FR-012) |

## `AffiliateEvent`

| Campo | Tipo | Regla |
|-------|------|-------|
| `id` | entero | Se usa en `/ventas?evento=<id>` |
| `name` | texto | |
| `date` | `AAAA-MM-DD HH:mm:ss` | Se muestra solo el día (D15) |
| `venue` | `{ id, name }` | |
| `parkings` | lista de `{ id, name }`, puede estar vacía | Solo los visibles para el afiliado (FR-003, FR-005) |
| `status` | `upcoming` \| `ongoing` \| `past` | Lo decide el servidor (D5) |
| `sales` | entero ≥ 0 | |
| `link_sales`, `value`, `commission` | opcionales | Igual que en los totales |

Reglas de la lista:

- Los identificadores no se repiten.
- Con `link_sales`, `value` o `commission` ausentes en los totales, faltan también en todos los eventos, y al revés.
- El backend manda además `parking_stay`, que la pantalla no usa: el esquema lo descarta (D15).
- Nunca llegan porcentajes, bases, tipo de regla, service charge por reserva ni datos de clientes (FR-020): el esquema rechaza campos de más en los mocks (`parseExact`).

## Venues del filtro

`GET /alcance` trae más datos; se usan solo los venues: lista de `{ id, name }` (D16).

## Textos que arma la pantalla

| Dato | Texto |
|------|-------|
| Fecha | `formatDateRange` de `src/utils/results-format.js`: "8 nov 2026" |
| Estacionamientos | "Plaza de Toros · Estac. A y B"; con 3 o más, "Auditorio Nacional · 3 estacionamientos"; sin ninguno, "Auditorio Nacional · 0 estacionamientos" (D9) |
| Reservas | "1,204 (201)" con `link_sales`; si no, "1,204" |
| Estado | "Próximo", "En curso" o "Finalizado" |
| Montos | Completos con `formatMoney` debajo de un millón; abreviados ("$1.68M") desde un millón, con el monto completo para lectores de pantalla (D10) |
| Nota de los montos | Según `with_service_charge` y `with_extras` (A8) |
