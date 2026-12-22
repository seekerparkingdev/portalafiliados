# Contrato: API de Resumen de eventos

**Estado**: contrato real del backend (rama `feature-portal-afiliados`), con los ajustes del 2026-12-22 (su Phase 22). Fuente: `specs/001-portal-afiliado/contracts/portal-api.md` de `backoffice-backend`. Datos en [data-model.md](../data-model.md).

Toda respuesta viene como `{ status, data, codigo }`.

## Operaciones

| Operación | Método y ruta | Envía | Recibe (`data`) |
|-----------|---------------|-------|-----------------|
| Configuración del afiliado | `GET /portal-afiliados/{id}/me` (ya existe) | | Suma `with_service_charge` y `with_extras` |
| Resumen de eventos | `GET /portal-afiliados/{id}/eventos` | `when`: `upcoming` \| `ongoing` \| `past`; `venue_id` (opcional); `page` | `EventsSummary` |
| Venues del filtro | `GET /portal-afiliados/{id}/alcance` (ya existe) | | Se usan solo `venues[]` |

Reglas:

- Solo eventos del alcance, con el recorte por estacionamiento, evento y tipo de vehículo, sin cancelados (FR-003).
- `upcoming`: no empezaron. `ongoing`: empezaron y su estacionamiento sigue abierto. `past`: el resto, sin límite de antigüedad (FR-013).
- `summary.counts` cuenta todos los estados del venue; el resto de `summary`, los eventos de los filtros en todas las páginas (FR-013, FR-024).
- `value`, `commission`, `pending` y `link_sales` faltan si la configuración no los permite (FR-006, FR-008).
- Páginas de 25; una que no existe trae `events` vacía (FR-024).
- Con el afiliado en pausa responde igual (FR-017).

## Qué hace la pantalla con cada error

| Error | Qué ve la persona |
|-------|-------------------|
| 403 `19028` (sin acceso) o `19029` (sección apagada) | Se vuelve a consultar la configuración; `AffiliateAccessGate` resuelve |
| 404 (el venue salió del alcance) | Se vuelven a pedir los venues y el filtro pasa a "Todos mis venues" |
| Conexión u otro, sin datos anteriores | "No pudimos cargar tus eventos", con "Reintentar" |
| Conexión u otro, con datos a la vista | Con otros filtros u otra página, se conservan los datos anteriores y el error reemplaza la lista, con "Reintentar". Si falla la actualización de lo que ya se ve, siguen las cifras con la hora en que llegaron (como Mi panel) |
| Fallan solo los venues | El filtro ofrece solo "Todos mis venues" (D16) |

## Notas

- La respuesta no trae la hora de las cifras: "actualizado hace…" cuenta desde que llegaron (spec 003, D11).
- El backend decide el estado con la hora de Argentina fija de su configuración: en México, un evento pasa a "En curso" antes de empezar. Está anotado en el backend como un arreglo aparte.
