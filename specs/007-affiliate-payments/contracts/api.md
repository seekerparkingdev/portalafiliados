# Contrato propuesto: API de Pagos y facturas

**Estado**: propuesta del frontend para construir los mocks. **No está acordada.** Se ajusta junto con las specs 001 a 006 cuando el backend cierre.

Los datos están en [data-model.md](../data-model.md) y el formato de error es el de la spec 001.

## Operaciones

| Operación | Método y ruta | Envía | Recibe | Errores |
|-----------|---------------|-------|--------|---------|
| Liquidaciones | `GET /affiliates/:id/settlements` | `page` (desde 1) | `SettlementsPage` | `AFFILIATE_FORBIDDEN` (403), `SECTION_DISABLED` (403), `VALIDATION_ERROR` (422: página inexistente) |
| Una liquidación | `GET /affiliates/:id/settlements/:sid` | | `Settlement` | Los de arriba y `NOT_FOUND` (404) |
| Subir o reemplazar factura | `POST /affiliates/:id/settlements/:sid/invoice` (`multipart/form-data`) | `pdf` y, en México, `xml` | `Settlement` | Los de arriba, `FORBIDDEN_ROLE` (403), `INVOICE_FILE`, `INVOICE_XML_MISSING`, `INVOICE_TAX_ID`, `INVOICE_AMOUNT` (422, con `expectedAmount`) e `INVOICE_LOCKED` (409) |
| Comprobante de pago | `GET /affiliates/:id/settlements/:sid/receipt` | | Archivo PDF, JPG o PNG | Los de arriba |
| Cuenta de cobro | `GET /affiliates/:id/payout-account` | | `PayoutAccount` | `AFFILIATE_FORBIDDEN`, `SECTION_DISABLED` |
| Cambiar la cuenta | `PUT /affiliates/:id/payout-account` | `{ clabe }` o `{ cbu }` | `PayoutAccount` con `awaiting_confirmation` | Los de arriba, `FORBIDDEN_ROLE` (403), `VALIDATION_ERROR` (422) |
| Completar datos para cobrar | `POST /affiliates/:id/payout-data` (ya existe, spec 001) | Los del paso 2 | El resumen enmascarado | Los de la spec 001 y `FORBIDDEN_ROLE` |
| Aviso | `GET /affiliates/:id/payments/attention` | | `{ hasAttention }` | `AFFILIATE_FORBIDDEN`, `SECTION_DISABLED` |
| Pago visto | `POST /affiliates/:id/payments/seen` | | Vacío (204) | Los de arriba |

Reglas:

- Sin «Comisión y pagos» nada responde con datos: `SECTION_DISABLED` (FR-001, FR-002). Que no vea su comisión no cambia nada (FR-001).
- Siempre del afiliado de la sesión: un `affiliateId` ajeno responde `AFFILIATE_FORBIDDEN`.
- Subir, reemplazar, cambiar la cuenta y completar datos: `FORBIDDEN_ROLE` para Lectura (FR-003). `canManage` lo anticipa.
- Con los datos para cobrar pendientes, la factura se acepta igual (FR-024).
- La cuenta, el RFC y el CUIT completos nunca salen del servidor (FR-021, FR-025).
- Nada de porcentajes, bases ni forma de cálculo de la comisión (FR-028).
- Con el afiliado en pausa responde igual.

## Qué hace la pantalla con cada error

| Error | Qué ve la persona |
|-------|-------------------|
| `SECTION_DISABLED` | Se vuelve a consultar la configuración; `AffiliateAccessGate` lleva a `/panel` |
| `AFFILIATE_FORBIDDEN` | Como en la spec 003: se vuelve a consultar la persona |
| `NOT_FOUND` de una liquidación (p. ej. `?liquidacion=` viejo) | Se quita de la dirección y se ve la de la tarjeta |
| `INVOICE_FILE`, `INVOICE_XML_MISSING`, `INVOICE_TAX_ID`, `INVOICE_AMOUNT` | El texto de A10 junto a la zona para subir; la factura no se envía |
| `INVOICE_LOCKED` | "Finanzas ya aprobó esta factura; no se puede reemplazar." y se vuelven a pedir los datos |
| `FORBIDDEN_ROLE` | "No tenés permiso para hacer esto." y se vuelven a pedir los datos |
| Conexión u otro al subir o guardar | "No pudimos <subir tu factura / guardar la cuenta>. Revisá tu conexión y probá de nuevo." Nada cambia |
| Conexión u otro al cargar, sin datos | "No pudimos cargar tus pagos", con "Reintentar" |
| Conexión u otro al cambiar de página | Se conserva la tarjeta; el error reemplaza el historial, con "Reintentar" |
| Falla el comprobante | "No pudimos descargar el comprobante." con "Reintentar" |
| Falla el aviso | No se muestra el punto; la navegación sigue igual |

## Pedidos al backend

1. Las operaciones de arriba, con `featured`, `otherOpenCount`, `collectedThisYear` y `canManage`.
2. El período de cada liquidación según la frecuencia (mes, quincena o evento).
3. Los datos de Seeker para facturar por país, con concepto, monto y si lleva IVA.
4. Los códigos de error de la factura, con el monto esperado en `INVOICE_AMOUNT`.
5. La cuenta de cobro con su estado y `holdUntil`, y la confirmación por email del cambio.
6. El aviso por persona y la marca de pago visto.
7. Error 403 sin «Comisión y pagos» y para Lectura en las operaciones que cambian datos.
8. Además de `otherOpenCount`, cuántas de esas otras abiertas esperan factura y cuántas solo esperan el pago, para decir "por facturar" o "por cobrar" (plan A7, tarea T043; decidido el 2026-12-21 hacerlo cuando cierre el backend).

## Equivalencia con el backend

Se completa cuando el backend publique el contrato de Pagos (el documento funcional nombra `/api/partners/settlements`).

## Contrato real de la etapa 1 (2026-12-22)

Acordado: es lo que el backend ya tiene en `feature-portal-afiliados` (`storage/api-docs/portal-afiliados.json`). Respuestas `{ status, data, codigo }`. Lo de arriba sigue siendo la propuesta para la etapa 2.

| Operación | Método y ruta (`portal-afiliados/…`) | Quién | Respuesta |
|-----------|--------------------------------------|-------|-----------|
| Montos | `GET {id}/pagos` | Todos, si ven la comisión | `PaymentsSummary` |
| Datos para cobrar | `GET {id}/datos-cobro` | Admin y Finanzas | `PayoutDataResponse` |
| Pedir cambio de cuenta | `POST {id}/datos-cobro/cuenta` | Admin y Finanzas | 202, `PayoutDataResponse` con `pending_bank_change` |
| Completar datos | `POST {id}/datos-cobro/activacion` (multipart) | Admin y Finanzas | `PayoutDataResponse` |
| Confirmar la cuenta | `POST datos-cobro/cuenta/confirmar` | Pública | `null` |

| Error | Qué hace la pantalla |
|-------|----------------------|
| 403, `codigo` 19028, 19029 o 19030 | Vuelve a consultar la configuración, que quita la sección o la cuenta |
| 422 en `bank_account` | Error en el campo (A25) |
| 409, `codigo` 19034 | Vuelve a pedir los datos (A26) |
| 410, `codigo` 19032, o 422 al confirmar | "Este link ya no sirve…" (FR-037) |
| 429 al confirmar | "Hiciste muchos intentos…" (A27) |
| Conexión u otro | El mensaje de esa parte, con "Reintentar" |

El backend también permite editar el régimen y reemplazar o descargar la constancia (`PUT datos-cobro`, `POST` y `GET datos-cobro/constancia`). Pagos no los usa: se definen con la spec 008.
