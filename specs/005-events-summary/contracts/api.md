# Contrato propuesto: API de Resumen de eventos

**Estado**: propuesta del frontend para construir los mocks. **No está acordada.** Se ajusta junto con las specs 001 a 004 cuando el backend cierre.

Los datos están definidos en [data-model.md](../data-model.md) y el formato de error es el de la spec 001.

## Operaciones

| Operación | Método y ruta | Envía | Recibe | Errores |
|-----------|---------------|-------|--------|---------|
| Configuración del afiliado | `GET /affiliates/:id/access` (ya existe) | | Suma `sections.events` | Los de la spec 003 |
| Resumen de eventos | `GET /affiliates/:id/events` | `status`: `upcoming` \| `ongoing` \| `finished`; `venueId` (opcional) | `EventsSummary` | `AFFILIATE_FORBIDDEN` (403), `SECTION_DISABLED` (403), `VALIDATION_ERROR` (422, filtro inválido o venue fuera del alcance) |

Reglas:

- Con la sección apagada, nada responde con datos: `SECTION_DISABLED` (FR-021).
- Solo eventos del alcance, con el recorte por estacionamiento, evento y tipo de vehículo (FR-003).
- `upcoming` trae próximos y en curso: primero los próximos, del más cercano al más lejano, y después los en curso; `finished`, solo los de los últimos 12 meses, del más reciente al más antiguo (FR-009, FR-013).
- Las cifras cuentan las ventas que el afiliado puede ver y siguen sus reglas de montos (FR-007).
- `value`, `commission`, `pendingCommission` y `linkReservations` faltan si la configuración no los permite (FR-006, FR-008).
- Con el afiliado en pausa responde igual (FR-017).

## Qué hace la pantalla con cada error

| Error | Qué ve la persona |
|-------|-------------------|
| `SECTION_DISABLED` | Se vuelve a consultar la configuración; `AffiliateAccessGate` lleva a `/panel` |
| `AFFILIATE_FORBIDDEN` | Como en la spec 003: se vuelve a consultar la persona |
| Conexión u otro, sin datos anteriores | "No pudimos cargar tus eventos", con "Reintentar" |
| Conexión u otro, con datos a la vista | Se conservan los datos anteriores y el error reemplaza la tabla, con "Reintentar" (como Mi panel) |

## Pedidos al backend

1. `sections.events` en la configuración del afiliado.
2. La operación con los filtros, los totales y la lista de `AffiliateEvent`, con `status` calculado en la zona horaria del país del afiliado.
3. Los estacionamientos visibles de cada evento, con nombre.
4. `includesServiceCharge` según la configuración de montos del afiliado.
5. `updatedAt` de las cifras.
6. Error 403 con la sección apagada, con un código que permita distinguirlo.

## Equivalencia con el backend

Se completa cuando el backend publique el contrato de Resumen de eventos.
