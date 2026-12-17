# Modelo de datos: Vista compartida de resultados

Lo que recibe y guarda la página. La configuración del link y el registro de accesos son del backend: ver la sección 4 de [spec.md](./spec.md).

## SharedView

Respuesta al consultar un link vigente.

| Campo | Tipo | Regla |
|-------|------|-------|
| `affiliateName` | texto | No vacío |
| `requiresPin` | sí/no | |

## PinForm

| Campo | Tipo | Regla |
|-------|------|-------|
| `pin` | texto | Exactamente 6 dígitos; texto, para conservar los ceros iniciales |

## SharedAccess

Permiso que se obtiene con el PIN correcto. Se guarda en `sessionStorage`, uno por link.

| Campo | Tipo | Regla |
|-------|------|-------|
| `accessToken` | texto | No vacío |
| `expiresAt` | fecha y hora ISO | 12 horas como máximo; vencido, se descarta |

## SharedResults

| Campo | Tipo | Regla |
|-------|------|-------|
| `affiliateName` | texto | No vacío |
| `country` | `mx` \| `ar` | Define el nombre del país y el formato de las cifras |
| `currency` | `MXN` \| `ARS` | |
| `period` | `Period` | |
| `updatedAt` | fecha y hora ISO | |
| `totals.clicks` | entero ≥ 0 | |
| `totals.registeredPeople` | entero ≥ 0 | |
| `totals.reservations` | entero ≥ 0 | |
| `totals.generatedValue` | número ≥ 0 | Ausente si el link no lo muestra |
| `totals.commission` | `{ confirmed, pending }`, números ≥ 0 | Ausente si el link no la muestra |
| `breakdown` | lista de `BreakdownRow` | Solo venues y eventos con reservas; vacía si no hubo ninguna |

"Ausente" significa que el campo no viene en la respuesta. Un `0` sí se muestra.

### Period

| Campo | Tipo | Regla |
|-------|------|-------|
| `type` | `current_month` \| `last_30_days` \| `fixed_range` | |
| `from`, `to` | fecha `AAAA-MM-DD` | `from` ≤ `to` |

| Tipo | Cómo se lee |
|------|-------------|
| `current_month` | "Octubre 2026" |
| `last_30_days` | "Últimos 30 días" |
| `fixed_range` | "1 oct – 15 nov 2026" |

### BreakdownRow

| Campo | Tipo | Regla |
|-------|------|-------|
| `id` | texto | Único en la lista |
| `name` | texto | Venue o evento |
| `detail` | texto | "Auditorio Nacional · 8 nov", "Otros eventos" o "Venue"; lo arma el backend |
| `reservations` | entero ≥ 1 | |

El esquema descarta cualquier campo que no esté en esta lista. Eso no reemplaza a FR-019: los datos de clientes no deben salir del backend.

## Estados del acceso

```text
Link público ────────────────────────────► Resultados
Link con PIN ──► Ingreso con PIN ──PIN correcto──► Resultados
                    │      ▲                           │
              PIN incorrecto                PIN regenerado, permiso
              o bloqueado (sigue ahí)       vencido o PIN agregado
                           └───────────────────────────┘
Cualquiera ──vence, se revoca o se regenera el link──► No disponible
```
