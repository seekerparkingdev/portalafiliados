# Modelo de datos: Mi panel

Lo que recibe y guarda la pantalla. "Ausente" significa que el campo no viene en la respuesta. Un `0` sí se muestra.

## AffiliateAccess

Configuración del afiliado elegido. La define Seeker y ya llega de `GET /me` ([contrato de la spec 001](../001-portal-access/contracts/api.md)). El panel usa `affiliate` (`id`, `name`, `currency`, `shares_links`, `paused`), `sections`, `commission_mode`, `can_choose_origin` y `country`, que es el de la publicación.

| `commission_mode` | Comisión | Valor generado | "Tus pagos" |
|------------------|----------|----------------|-------------|
| `amount` | Sí | No | Si `sections.payments` |
| `amount_and_value` | Sí | Sí | Si `sections.payments` |
| `none` | No | Sí | No |

La pantalla decide qué mostrar según los campos que llegan. `commission_mode` solo se usa para los textos del saludo y de la pausa.

## AffiliateScope

Opciones de los filtros; no depende de ellos.

| Campo | Tipo | Regla |
|-------|------|-------|
| `venues` | lista de `{ id, name }` | Solo los del alcance. `id` numérico |
| `events` | lista de `{ id, name, venue_id }` | Próximos, en curso y los que ya tienen ventas suyas |

Lo demás que trae la operación (`date`, `link_url`, `parkings`, `spot_types`) no se usa y el esquema lo descarta.

## DashboardFilters

Estado de la página. Vuelve al valor inicial al salir o cambiar de afiliado.

| Campo | Tipo | Inicial | Regla |
|-------|------|---------|-------|
| `period` | `week` \| `month` \| `custom` | `week` | |
| `dateFrom`, `dateTo` | `AAAA-MM-DD` | Del lunes a hoy | Calculadas salvo en `custom` |
| `groupBy` | `week` \| `month` | `week` | Solo cambia el gráfico |
| `venueId`, `eventId` | número o vacío | Vacío: todos | Al cambiar el venue, un evento que no le pertenece se descarta. Si dejan de estar en el alcance, vuelven a "todos" |
| `origin` | `all` \| `links` | `all` | Solo se envía si `can_choose_origin` |

Se envían como `period`, `date_from`, `date_to`, `group_by`, `venue_id`, `event_id` y `origin`; los vacíos no viajan.

**CustomRangeForm**: `dateFrom` y `dateTo` obligatorias; `dateFrom` ≤ `dateTo` ≤ hoy; 12 meses como máximo. Elegir "Personalizado" no cambia los resultados hasta "Aplicar".

## Dashboard

Nombres y formas del backend (D10). "`null`": no hay dato y no se muestra.

### No depende de los filtros

| Campo | Tipo | Regla |
|-------|------|-------|
| `main_link` | `{ url, code, discount }` o `null` | `null` si no comparte links o no tiene ninguno |
| `main_link.code` | texto | No vacío: quien comparte links tiene código |
| `main_link.discount` | `{ type: 'percentage' \| 'fixed', value }` o `null` | Descuento del cliente, no la comisión. `null` en pausa o si no tiene |
| `link_sales_this_month` | entero ≥ 0 o `null` | Con `null` o `0` no se muestra la frase |
| `has_sales` | sí/no | Si alguna vez tuvo ventas |
| `payments` | `Payments` o `null` | `null` sin la sección o sin comisión visible |

**Payments**

| Campo | Tipo | Regla |
|-------|------|-------|
| `to_collect`, `pending`, `cancelled` | número ≥ 0 | `cancelled` llega positivo y se muestra en negativo |
| `collected_year` | número ≥ 0 o `null` | `null` se muestra como "—". El año es el actual (D12) |
| `collect_month`, `sales_month` | `AAAA-MM` o `null` | En `null`: "A cobrar", sin mes ni aclaración |

### Depende de los filtros

| Campo | Tipo | Regla |
|-------|------|-------|
| `indicators.clicks`, `registrations`, `sales` | entero ≥ 0 | |
| `indicators.value`, `commission` | número ≥ 0 | Ausentes si la configuración los oculta |
| `indicators.clicks_change`, `sales_change` | número o `null` | En %: 12.5 = +12,5 % |
| `indicators.registration_rate` | número ≥ 0 o `null` | En %: 30 = 30 %. `null` con cero clicks |
| `indicators.average_ticket` | número ≥ 0 o `null` | Ausente sin `value`; `null` sin ventas |
| `chart.group_by` | `week` \| `month` | |
| `chart.points` | lista de `{ start, sales, registrations }` | `start` es `AAAA-MM-DD`; un punto por período, con ceros |
| `venues` | lista de `VenueRow` | Ya ordenada |
| `events` | lista de `EventRow` | Ya ordenada: vigentes antes que terminados |

**VenueRow**: `id`, `name`, `clicks`, `sales`, `value?`, `link_url` (dirección o `null`)

**EventRow**: `id`, `name`, `date` (`AAAA-MM-DD HH:mm:ss`; se muestra el día), `status` (`upcoming`, `ongoing`, `past`), `sales`, `value?`, `link_url` (dirección o `null`). Con `past` no hay botón de copiar.

`updated_at` (puede ser `null`) y el `venue_id` de cada evento también llegan, pero el panel no los usa y el esquema los descarta (D11).

## Nunca vienen

Porcentaje o monto fijo de la comisión, base, tipo de regla, service charge, datos de clientes y datos fuera del alcance (FR-030). Los esquemas descartan los campos no previstos, para que un agregado del backend no rompa el panel. Los mocks arman solo los campos de este documento y se validan con más exigencia: uno no previsto es un error.
