# Contrato propuesto: API de Ventas

**Estado**: propuesta del frontend para construir los mocks. **No está acordada.** Se ajusta junto con las specs 001 a 005 cuando el backend cierre.

Los datos están definidos en [data-model.md](../data-model.md) y el formato de error es el de la spec 001.

## Operaciones

| Operación | Método y ruta | Envía | Recibe | Errores |
|-----------|---------------|-------|--------|---------|
| Configuración del afiliado | `GET /affiliates/:id/access` (ya existe) | | Suma `sections.sales` | Los de la spec 003 |
| Venues y eventos | `GET /affiliates/:id/scope` (ya existe, spec 003) | | `SalesScope` | Los de la spec 003 |
| Reservas | `GET /affiliates/:id/sales` | `dateFrom`, `dateTo`, `venueId`, `eventId`, `origin`, `status`, `page` (ver `SalesQuery`) | `SalesPage` | `AFFILIATE_FORBIDDEN` (403), `SECTION_DISABLED` (403), `VALIDATION_ERROR` (422: fechas inválidas, más de 12 meses, venue o evento fuera del alcance, página inexistente) |
| Descarga | `GET /affiliates/:id/sales/export.csv` | Los mismos filtros, sin `page` | Archivo CSV | Los mismos de Reservas |

Reglas:

- Sin «Detalle por reserva» nada responde con datos: `SECTION_DISABLED` (FR-003).
- El afiliado sale de la sesión: un `affiliateId` ajeno responde `AFFILIATE_FORBIDDEN` (documento funcional, QA-17).
- Solo reservas del alcance, con el recorte por estacionamiento, evento y tipo de vehículo.
- De la más nueva a la más vieja, en páginas de 50 (FR-006, FR-017).
- Los montos siguen las reglas de montos del afiliado; nunca extras, seguros, traslados ni otros cargos (FR-012).
- `amount`, `value`, `commission`, `commissionStatus`, `pendingCommission`, `origin` y `linkReservations` faltan si la configuración no los permite (FR-009, FR-010).
- El cliente llega enmascarado; el nombre completo nunca sale del servidor (FR-007).
- Liquidada, pagada y ajustada llegan como `confirmed` (FR-011).
- Con el afiliado en pausa responde igual.

### CSV

- Las columnas que el afiliado ve, en el orden de la tabla: Fecha, Reserva, Evento, Venue, Cliente, Origen, Monto, Tu comisión, Estado (las ocultas no van).
- Montos como números sin símbolo ni separador de miles (punto decimal); fechas `AAAA-MM-DD HH:MM` en la hora del país.
- UTF-8 con BOM, separado por comas, con encabezados en español.
- Nombre sugerido en `Content-Disposition`: `ventas-<afiliado>-<desde>-<hasta>.csv` (la pantalla usa ese nombre igual).

## Qué hace la pantalla con cada error

| Error | Qué ve la persona |
|-------|-------------------|
| `SECTION_DISABLED` | Se vuelve a consultar la configuración; `AffiliateAccessGate` lleva a `/panel` |
| `AFFILIATE_FORBIDDEN` | Como en la spec 003: se vuelve a consultar la persona |
| Conexión u otro, sin datos anteriores | "No pudimos cargar tus ventas", con "Reintentar" |
| Conexión u otro, con datos a la vista | Se conservan los filtros y los totales anteriores y el error reemplaza la lista, con "Reintentar" |
| Falla la descarga | Aviso "No pudimos descargar el CSV." con "Reintentar"; la lista sigue igual |

## Pedidos al backend

1. `sections.sales` en la configuración del afiliado.
2. La operación de reservas con los filtros, la página, los totales (con anuladas, vía links y por confirmar) y `totalRows`.
3. `createdAt` con zona, y el estado de la comisión reducido a `pending`, `confirmed` y `cancelled`.
4. El CSV con las reglas de arriba.
5. `updatedAt` de las cifras.
6. Error 403 sin «Detalle por reserva», con un código que permita distinguirlo, también en el CSV.

## Equivalencia con el backend

Se completa cuando el backend publique el contrato de Ventas.
