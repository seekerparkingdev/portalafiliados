# Contrato: API de Mi panel

**Estado**: acordado el 2026-12-22. Es el contrato del backend (`backoffice-backend`, rama `feature-portal-afiliados`, `specs/001-portal-afiliado/contracts/portal-api.md`). El portal usa sus nombres tal cual. Lo marcado con **(+)** se sumó en la Phase 18 del backend (2026-12-22).

Todas las respuestas vienen en `{ status, data, codigo }`, bajo `/api/admin/v1/portal-afiliados/{id_afiliado}`.

## Operaciones

| Operación | Ruta | Envía | Recibe |
|-----------|------|-------|--------|
| Configuración | `GET /me` | | Ya conectada (spec 001) |
| Alcance | `GET /alcance` | | `venues[]`, `events[]` (y `parkings[]`, `spot_types[]`, que esta pantalla no usa) |
| Panel | `GET /panel` | `date_from`, `date_to`, `group_by`, `venue_id?`, `event_id?`, `origin?`, `period?` **(+)** | Ver "Panel" |

- `group_by`: `week` o `month`. `origin`: `all` o `links`, solo si `can_choose_origin`. `period` **(+)**: `week`, `month` o `custom`; solo define contra qué se compara.
- Los ids son números.

## Alcance

- `venues[]`: `{ id, name, link_url }`
- `events[]`: `{ id, name, date, venue_id, link_url }`
- `date` es fecha y hora (`AAAA-MM-DD HH:mm:ss`), una sola por evento y siempre presente. `link_url` es `null` sin link vigente.

## Panel

| Campo | Tipo | Regla |
|-------|------|-------|
| `main_link` | `{ url, discount, code }` o `null` | `null` si no comparte links o no tiene. `discount` es `{ type, value }` (`type`: `percentage` o `fixed`) o `null` (sin descuento o en pausa). Hasta que haya acortador, `url` es la dirección completa con sus parámetros (`?afi=…&afi_link=…`), que son los que atribuyen la venta |
| `indicators.clicks`, `registrations`, `sales` | entero | |
| `indicators.value`, `commission` | número | No vienen si la configuración los oculta |
| `indicators.clicks_change`, `sales_change` **(+)** | número o `null` | En %: 12.5 = +12,5 %. `null` si el período anterior no tuvo datos |
| `indicators.registration_rate` **(+)** | número o `null` | Registros sobre clicks, en %: 30 = 30 %. `null` con cero clicks |
| `indicators.average_ticket` **(+)** | número o `null` | Solo viene si viene `value`. `null` sin ventas |
| `chart` | `{ group_by, points[] }` | `points`: `{ start, sales, registrations }`, con ceros |
| `payments` | objeto o `null` | `to_collect`, `pending`, `cancelled`, `collected_year` (`null` hasta Finanzas), `collect_month` **(+)** y `sales_month` **(+)** (`AAAA-MM`, o `null` si no cobra por mes). `sales_month` es el mes en que se confirmaron, no el de la venta |
| `venues[]` | `{ id, name, link_url }` | Suma `clicks`, `sales` y `value` (si se ve) **(+)** |
| `events[]` | `{ id, name, date, venue_id, link_url }` | Suma `status` (`upcoming`, `ongoing`, `past`), `sales` y `value` (si se ve) **(+)** |
| `link_sales_this_month` **(+)** | entero o `null` | Ventas por links del mes en curso. `null` si no comparte links |
| `has_sales` **(+)** | sí/no | Si tuvo alguna venta sin anular, en cualquier fecha y sin contar las de eventos cancelados |
| `updated_at` **(+)** | `AAAA-MM-DD HH:mm:ss` o `null` | Hasta cuándo están al día los clicks. `null` si hay acortador y todavía no se pidieron. El panel no lo usa (D11) |

Reglas:

- No dependen de los filtros: `main_link`, `payments`, `link_sales_this_month` y `has_sales`.
- **Comparación (+)**: semana, los mismos días de la semana anterior; mes, los mismos días del mes anterior; personalizado o sin `period`, la misma cantidad de días justo antes. Las dos fechas van juntas; sin fechas, `null`.
- **Listas (+)**: usan los mismos filtros que los indicadores y con un venue o evento elegido traen solo lo que corresponde. Los venues van de más a menos ventas. Los eventos, primero los que no terminaron, después más ventas y después fecha más cercana. Incluyen los que no tienen ventas.
- **"A cobrar" (+)**: si cobra por mes, comisiones confirmadas o ajustadas cuya confirmación es del mes anterior; si no, todas las confirmadas o ajustadas. Es la misma tarjeta que `GET /pagos`.
- Lo que la configuración oculta no viene, ni en `null`.

## Errores

| HTTP | `codigo` | Cuándo | Qué hace la pantalla |
|------|----------|--------|----------------------|
| 403 | 19028 (`AFILIADO_PORTAL_SIN_ACCESO`) | Sin vínculo activo con el afiliado | Lo definido en la spec 001 |
| 404 | (ninguno) | Venue o evento fuera del alcance | Vuelve a pedir el alcance y el filtro pasa a "todos" |
| 422 | (ninguno) | Filtro inválido, rango de más de 12 meses o una sola fecha **(+)** | La pantalla lo evita antes de enviar |
| 500 | (ninguno) | Error inesperado | Error con "Reintentar" |
