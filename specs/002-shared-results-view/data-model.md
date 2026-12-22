# Modelo de datos: Vista compartida de resultados

Lo que recibe y guarda la página, con los nombres del backend (decisión del 2026-12-21: sin capa de traducción; solo se desenvuelve `{ status, data, codigo }`). La configuración del link y el registro de accesos son del backend: ver la sección 4 de [spec.md](./spec.md).

## SharedResults

`data` de `GET /vistas-compartidas/{token}` con acceso válido o link público.

| Campo | Tipo | Regla |
|-------|------|-------|
| `affiliate.name` | texto | No vacío |
| `currency` | `MXN` \| `ARS` | Define el país ("México" o "Argentina"), el idioma (`es-MX` o `es-AR`) y la moneda de las cifras |
| `period` | `Period` | |
| `updated_at` | `AAAA-MM-DD HH:MM:SS` o `null` | Hasta cuándo están al día los clicks. Se valida el formato pero no se usa: no trae zona horaria (D11) |
| `kpis.clicks`, `kpis.registrations`, `kpis.sales` | entero ≥ 0 | Siempre. En pantalla: Clicks, Personas registradas y Reservas |
| `kpis.generated_value` | número ≥ 0 | Ausente si el link no lo muestra |
| `kpis.average_ticket` | número ≥ 0 | Ausente como el anterior. El esquema lo descarta: no se muestra |
| `kpis.commission` | número ≥ 0 | Un solo monto. Ausente si el link no la muestra |
| `by_venue_event` | lista de `VenueEventRow` | Puede venir vacía |

"Ausente" significa que el campo no viene en la respuesta. Un `0` sí se muestra. El esquema descarta cualquier campo que no esté en esta lista; eso no reemplaza a FR-019: los datos de clientes no deben salir del backend.

### Period

| Campo | Tipo | Regla |
|-------|------|-------|
| `type` | `current_month` \| `last_30_days` \| `fixed` | |
| `date_from`, `date_to` | fecha `AAAA-MM-DD` | `date_from` ≤ `date_to` |

| Tipo | Cómo se lee |
|------|-------------|
| `current_month` | "Octubre 2026" |
| `last_30_days` | "Últimos 30 días" |
| `fixed` | "1 oct – 15 nov 2026" |

### VenueEventRow

| Campo | Tipo | Regla |
|-------|------|-------|
| `venue` | `{ id, name }` o `null` | |
| `event` | `{ id, name, date }` o `null` | `date`: fecha y hora del evento |
| `other_events` | sí/no | El venue tiene además filas de eventos |
| `sales` | entero ≥ 0 | Reservas de la fila |

`generated_value` y `commission` por fila llegan si el link los muestra, pero el esquema los descarta: el diseño no los usa.

Cómo se lee cada fila (D10):

| Caso | Nombre | Detalle |
|------|--------|---------|
| Con `event` | `event.name` | "<venue> · 8 nov" |
| Sin `event` y con `other_events` | `venue.name` | "Otros eventos" |
| Sin `event` ni `other_events` | `venue.name` | "Venue" |

La página deja afuera las filas con `sales` en 0 y las ordena de mayor a menor por `sales`.

## PinRequired

`data` del 401 con `codigo` 19006.

| Campo | Tipo | Regla |
|-------|------|-------|
| `affiliate.name` | texto | No vacío. Ninguna cifra |

## PinForm

| Campo | Tipo | Regla |
|-------|------|-------|
| `pin` | texto | Exactamente 6 dígitos; texto, para conservar los ceros iniciales |

## SharedAccess

`data` de `POST /vistas-compartidas/{token}/desbloquear`. Se guarda en `sessionStorage`, uno por link.

| Campo | Tipo | Regla |
|-------|------|-------|
| `access` | texto | No vacío en un link con PIN. Se envía en `X-Vista-Acceso` |
| `expires_at` | `AAAA-MM-DD HH:MM:SS` | No se usa: el vencimiento de 12 h lo controla el backend con el 401 (D3) |

## Estados del acceso

```text
Link público ──────────────────────────────────────► Resultados
Link con PIN ──401──► Ingreso con PIN ──PIN correcto──► Resultados
                         │      ▲                          │
                   422 o 429    └──401 (PIN regenerado     │
                  (sigue ahí)      o 12 h) ────────────────┘
Cualquiera ──404 (vence, se revoca, se regenera o afiliado en pausa)──► No disponible
```
