# Contrato de la API de Ventas

**Estado**: acordado con el backend el 2026-12-22 (`backoffice-backend`, `specs/001-portal-afiliado/contracts/portal-api.md` › Ventas, Phase 24). Reemplaza la propuesta del 2026-12-18.

Todas las rutas cuelgan de `/portal-afiliados/:id`, salvo las de exportaciones. Responden `{ status, data, codigo }`. Los campos están en [data-model.md](../data-model.md).

| Operación | Método y ruta | Envía | Recibe |
|-----------|---------------|-------|--------|
| Reservas | `GET /ventas` | `date_from`, `date_to`, `venue_id`, `event_id`, `origin`, `commission_status`, `page`, `per_page` | `{ data, summary, pagination }` |
| Eventos del filtro | `GET /ventas/eventos` | `event_id` (el de la dirección) | `[{ id, name, venue_id }]` |
| Venues del filtro | `GET /alcance` | | Se usa solo `venues` |
| CSV | `GET /ventas/exportar` | Los filtros, sin página | Hasta 1.000 filas, el archivo; con más, 202 y la exportación |
| Estado del CSV | `GET /exportaciones/:idExportacion` | | `{ id, estado }` |
| Archivo del CSV | `GET /exportaciones/:idExportacion/descargar` | | El archivo |

- Lo que la configuración oculta no llega, tampoco en el CSV (FR-009, FR-010).
- `origin` y `commission_status` se envían solo si el afiliado los puede usar; si no, el backend responde 422.

| Error | Qué hace la pantalla |
|-------|----------------------|
| 403 con `codigo` 19028 o 19029 | Vuelve a consultar la configuración |
| 404 | El venue o el evento ya no están a su alcance: vuelve a pedir los filtros y quita el que ya no está |
| Conexión u otro, sin datos | "No pudimos cargar tus ventas", con "Reintentar" |
| Conexión u otro, con otros filtros u otra página | Conserva filtros y totales; el error reemplaza la lista |
| Falla el CSV, o pasan 5 minutos sin estar listo | "No pudimos descargar el CSV.", con "Reintentar" |
