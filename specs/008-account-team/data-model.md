# Modelo de datos: Cuenta y equipo

Formas que recibe y envía el navegador. Los esquemas Zod viven en `src/features/account/schemas/account.schema.js`. Nada de esto incluye porcentajes, bases de comisión, datos de clientes finales ni cuentas completas (FR-007, FR-024).

## Company (datos de la empresa y cobro)

`GET /affiliates/:id/company`. Solo con «Comisión y pagos» (FR-005).

| Campo | Tipo | Regla |
|-------|------|-------|
| `legalName` | texto o null | null solo con `account.status === 'pending'` |
| `taxId` | texto o null | RFC o CUIT tal como lo entregue el servidor (FR-007); null con `pending` |
| `taxRegime` | código o null | Régimen fiscal (México, `TAX_REGIMES`) o condición frente al IVA (Argentina, `VAT_CONDITIONS`); null con `pending` |
| `taxCertificateName` | texto o null | Nombre del archivo; null con `pending` |
| `account` | `PayoutAccount` | Misma forma que Pagos (spec 007): `status` (`pending` \| `active` \| `awaiting_confirmation` \| `on_hold`), `kind` (`clabe` \| `cbu`), `lastDigits` (4 dígitos o null con `pending`), `holdUntil` (fecha y hora ISO o null) |

Regla: con `pending`, `legalName`, `taxId`, `taxRegime` y `taxCertificateName` son null; con otro estado, ninguno es null. Un código de régimen que no esté en el catálogo se muestra tal cual.

## TeamMember (miembro del equipo)

`GET /affiliates/:id/team` → `{ items: TeamMember[] }`, solo para Admin, ya ordenado (D8).

| Campo | Tipo | Regla |
|-------|------|-------|
| `id` | texto | Único en la lista |
| `name` | texto | Lo que se escribió al invitar |
| `email` | email | Único en la lista (sin distinguir mayúsculas) |
| `role` | `admin` \| `finance` \| `viewer` | Se muestra "Admin", "Finanzas" o "Lectura" (diseño) |
| `status` | `active` \| `invitation_pending` \| `invitation_expired` \| `deactivated` | Texto y color en la tabla de "Qué se muestra" del plan |
| `isCurrentUser` | booleano | Verdadero en una sola fila, siempre `active` |

Acciones según la fila (FR-017 a FR-019):

| Fila | Rol | Acciones |
|------|-----|----------|
| `isCurrentUser` | Texto | Ninguna |
| `active` | Selector | "Quitar" |
| `invitation_pending`, `invitation_expired` | Texto | "Reenviar" |
| `deactivated` | Texto | Ninguna |

### Transiciones

```text
(invitar) ─► invitation_pending ─(7 días)─► invitation_expired
                    ▲                               │
                    └───────────(Reenviar)──────────┘
invitation_pending ─(activa su cuenta, spec 001)─► active ─(Quitar)─► deactivated
```

## Formularios

| Formulario | Campos y reglas |
|------------|-----------------|
| Invitar (`inviteFormSchema`) | `name` obligatorio, 1 a 80 caracteres, sin espacios en los extremos ("Escribí el nombre."); `email` con formato de email, en minúsculas ("Escribí un email válido."); `role` obligatorio, uno de los tres ("Elegí un rol.") |
| Cambiar rol | `{ role }` |
| Aviso | Uno de `weeklySummary`, `paymentAlerts`, `expiringLinks` con su valor booleano |

## NotificationPreferences (avisos)

`GET` y `PATCH /affiliates/:id/notification-preferences`. De la persona de la sesión en ese afiliado.

| Campo | Tipo | Texto |
|-------|------|-------|
| `weeklySummary` | booleano | "Resumen semanal de resultados" · "Los lunes por email." |
| `paymentAlerts` | booleano | "Avisos de pagos y facturas" |
| `expiringLinks` | booleano | "Links por vencer" · "7 días antes." |

## Contexto que recibe la página

De `AffiliateAccessGate` (spec 003) más `role` (D2): `affiliateId`, `affiliateName`, `country`, `sections.payments` y `role`.

| Rol | Datos de la empresa | "Editar datos" y "Completar datos para cobrar" | Equipo | Avisos |
|-----|---------------------|------------------------------------------------|--------|--------|
| `admin` | Sí | Sí | Sí, con acciones | Sí |
| `finance` | Sí | Sí | No se pide | Sí |
| `viewer` | Sí | No | No se pide | Sí |

"Datos de la empresa" solo con `sections.payments`.

## Formas reales (2026-12-22)

Reemplazan a `Company`, `TeamMember` y `NotificationPreferences` de arriba.

- **Datos de la empresa**: `PayoutDataResponse` de `src/utils/payout-data.schema.js` (spec 007): `legal_name`, `tax_id`, `tax_condition`, `tax_conditions`, `bank_account` (enmascarada), `tax_certificate` (`{ uploaded_at }`) y `pending_bank_change`. Pendiente es que falte `tax_condition`, `bank_account` o `tax_certificate`.
- **`TeamRow`**: `id` (número, del vínculo), `user` (`id`, `first_name`, `last_name`, `email`), `role` (`admin` | `finance` | `read`) y `status` (`active` | `pending` | `expired` | `disabled`). El backend manda además `phone` y fechas; Zod los descarta.
- **`TeamMember`** (lo que usa la pantalla): `id`, `name` (nombre y apellido), `email`, `role`, `status` e `isCurrentUser` (`user.id` es el de la sesión).
- **`NotificationPreferences`**: `weekly_summary`, `payment_alerts` y `expiring_links`, booleanos. Empiezan en sí, sí y no, como el diseño.
- **Editar datos**: `tax_condition` obligatorio; `bank_account` y `tax_certificate`, solo si se completan.
