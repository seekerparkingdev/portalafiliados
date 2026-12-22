# Modelo de datos: Pagos y facturas

Lo que la pantalla recibe y envía. Los esquemas Zod y los `@typedef` van en `src/features/payments/schemas/payments.schema.js`, salvo los datos para cobrar, que pasan a `src/utils/payout-data.schema.js` (research D7). Ningún monto ni estado se calcula en el navegador. Los montos llegan como números en la moneda del afiliado.

## Configuración del afiliado (no cambia)

Se usan `sections.payments` («Comisión y pagos»), `country`, `currency` e `isPaused`. `commissionMode` **no** se usa: sin ver la comisión, Pagos se ve igual (FR-001).

## SettlementsPage (`GET /affiliates/:id/settlements?page=N`)

| Campo | Valores | Regla |
|-------|---------|-------|
| `canManage` | sí/no | Admin y Finanzas: sí; Lectura: no (FR-003, D2) |
| `featured` | `Settlement` o nada | La abierta más antigua o, sin abiertas, la más reciente (pagada o acumulada) (FR-007). Nada: sin liquidaciones (FR-026) |
| `hasUnseenPayment` | sí/no | Hay una liquidación pagada que la persona todavía no vio, esté o no en la tarjeta (FR-033, D9) |
| `otherOpenCount` | entero ≥ 0 | Abiertas además de `featured` (FR-008) |
| `collectedThisYear`, `year` | monto, año | "Cobrado en <año>" (FR-018) |
| `items` | `SettlementRow[]` | De la más nueva a la más vieja (FR-027) |
| `page`, `pageSize`, `totalRows` | enteros | `pageSize` = 12 |

## SettlementRow (fila del historial)

| Campo | Valores | Regla |
|-------|---------|-------|
| `id` | texto | |
| `period` | `Period` | Mes, quincena o evento (FR-019) |
| `salesCount` | entero ≥ 0 | |
| `amount` | monto | |
| `status` | `SettlementStatus` | |
| `invoiceName` | texto o nada | Nada: "—" |
| `paidAt` | fecha o nada | Nada: "—" |
| `hasReceipt` | sí/no | "Descargar" (FR-018) |
| `isOpen` | sí/no | `awaiting_invoice`, `in_review`, `rejected` o `ready`; `paid` y `accumulated` no (FR-007, FR-008) |

## Settlement (la de la tarjeta; también `GET /affiliates/:id/settlements/:sid`)

Todo lo de `SettlementRow`, más:

| Campo | Valores | Regla |
|-------|---------|-------|
| `closedAt` | fecha | "cierre <fecha>" (FR-004) |
| `requiresInvoice` | sí/no | No: la barra tiene solo "Liquidado" y "Pagado" (FR-006) |
| `invoice` | `{ name, uploadedAt, canReplace }` o nada | `canReplace` solo antes de la aprobación |
| `rejectionReason` | texto o nada | Solo con `rejected`, tal como lo escribió Finanzas (FR-009) |
| `payment` | `{ paidAt, method, reference, hasReceipt }` o nada | Solo con `paid` (FR-011) |
| `minimumAmount` | monto o nada | Solo con `accumulated` (FR-012) |
| `billingData` | `BillingData` o nada | Solo si necesita factura y no está aprobada (FR-013) |

## SettlementStatus

| Valor | Etiqueta en la tarjeta | Etiqueta en el historial | Paso actual de la barra |
|-------|------------------------|--------------------------|-------------------------|
| `awaiting_invoice` | "Falta tu factura" (diseño) | "Falta factura" (diseño) | "Subí la factura" |
| `in_review` | "En revisión" | "En revisión" | "Revisión de Seeker" |
| `rejected` | "Factura rechazada" | "Rechazada" | "Subí la factura" |
| `ready` | "Lista para pagar" | "Lista para pagar" | "Pagado" (pendiente) |
| `paid` | "Pagado" | "Pagado" (diseño) | todos completos |
| `accumulated` | "Acumulada" | "Acumulada" | sin barra |

Transiciones (las hace el servidor): `awaiting_invoice` → `in_review` (sube) → `ready` (aprueba) o `rejected` (rechaza) → `in_review` (sube otra); `in_review` → `in_review` (reemplaza). Sin factura obligatoria: `ready` desde el cierre. `ready` → `paid`. `accumulated` no cambia: su monto se suma a la siguiente.

## Period

| `type` | Campos | Se muestra |
|--------|--------|------------|
| `month` | `month` (AAAA-MM) | "Octubre 2026" |
| `fortnight` | `from`, `to` | "1–15 oct 2026" |
| `event` | `eventName` | El nombre del evento |

## BillingData (datos de Seeker para facturar)

| Campo | México | Argentina |
|-------|--------|-----------|
| `legalName` | Razón social | Razón social |
| `taxId` | RFC | CUIT |
| `concept` | "Comisión por intermediación · octubre 2026" | Igual |
| `amount` | Monto | Monto |
| `addsVat` | "+ IVA" si es verdadero | Igual |
| `cfdiUse` | Uso de CFDI | No llega |

## PayoutAccount (`GET /affiliates/:id/payout-account`)

| Campo | Valores | Regla |
|-------|---------|-------|
| `status` | `pending`, `active`, `awaiting_confirmation`, `on_hold` | `pending`: faltan los datos para cobrar (FR-024) |
| `kind` | `clabe`, `cbu` | Según el país |
| `lastDigits` | 4 dígitos o nada | Nada con `pending`. Nunca llega la cuenta completa (FR-021) |
| `holdUntil` | fecha y hora o nada | Con `awaiting_confirmation` u `on_hold` (FR-023) |

## Lo que envía la pantalla

| Operación | Datos | Validación en la pantalla |
|-----------|-------|---------------------------|
| Subir o reemplazar factura | `pdf` (archivo) y, en México, `xml` (archivo) | PDF por tipo; XML por extensión `.xml`; cada uno hasta 10 MB; los dos obligatorios en México (FR-015) |
| Actualizar la cuenta | `clabe` (18 dígitos) o `cbu` (22 dígitos) | El campo del esquema compartido, con espacios y guiones quitados (FR-022) |
| Completar datos para cobrar | Los del paso 2 de la activación | `payoutDataFormSchema` o `argentinaPayoutDataFormSchema` (FR-024) |
| Pago visto | Nada | |

## PaymentsAttention (`GET /affiliates/:id/payments/attention`)

| Campo | Valores | Regla |
|-------|---------|-------|
| `hasAttention` | sí/no | Factura por subir, rechazada o pago no visto por esta persona; siempre "no" para Lectura (FR-033) |

## Etapa 1: datos del backend (2026-12-22)

Con los nombres del backend. Lo de arriba es de la etapa 2, salvo lo que se envía al cambiar la cuenta y completar datos, que se reemplaza por esto.

### `PaymentsSummary` (`GET pagos`; también `payments` de Mi panel)

| Campo | Valores | Se muestra |
|-------|---------|------------|
| `to_collect` | monto | "A cobrar en <mes>" o "A cobrar" |
| `pending` | monto | "Por confirmar" |
| `cancelled` | monto, positivo | "Anulado (reembolsos)", con signo menos |
| `collected_year` | monto o nada | Hoy siempre nada: no se muestra en Pagos (FR-035) |
| `collect_month`, `sales_month` | AAAA-MM o nada | Nada: no cobra por mes |

### `PayoutDataResponse` (`GET datos-cobro`; el esquema ya existe en `src/utils/payout-data.schema.js`)

| Campo | Uso |
|-------|-----|
| `legal_name`, `tax_id` | Solo en "Completar datos para cobrar", sin editar |
| `tax_condition`, `bank_account`, `tax_certificate` | El que llega vacío es un dato que falta (FR-024) |
| `bank_account` | `•••• 4821`: se muestran los 4 últimos dígitos |
| `pending_bank_change` | Nada, o `{ requested_at, expires_at }` en hora de Argentina (D17) |

### Lo que se envía

| Operación | Datos |
|-----------|-------|
| Cambiar la cuenta | `{ bank_account }`: 18 o 22 dígitos, sin espacios ni guiones |
| Completar datos | Solo los que faltan de `tax_condition`, `bank_account` y `tax_certificate` (PDF, hasta 10 MB) |
| Confirmar la cuenta | `{ token }`, del link del email |
