# Contrato: API de la vista compartida

**Estado**: contrato del backend, revisado y ajustado el 2026-12-21 (`backoffice-backend`, rama `feature-portal-afiliados`: `specs/001-portal-afiliado/contracts/portal-api.md` y `storage/api-docs/afiliados.json`). Reemplaza la propuesta del 2026-12-17 (`/shared-views`, `/verify`, `/results`). Los mocks responden con esta misma forma.

Los datos están en [data-model.md](../data-model.md); las reglas de negocio, en la sección 4 de [spec.md](../spec.md).

## Operaciones

Base: `VITE_API_URL` (incluye `/api/admin/v1`). Respuestas envueltas en `{ status, data, codigo }`; la página usa `unwrap` y, en los errores, `status` y `codigo`.

| Operación | Método y ruta | Envía | Recibe |
|-----------|---------------|-------|--------|
| Consultar el link y sus resultados | `GET /vistas-compartidas/{token}` | Cabecera `X-Vista-Acceso: <access>`, si esta pestaña tiene permiso | `SharedResults` |
| Validar el PIN | `POST /vistas-compartidas/{token}/desbloquear` | `{ pin }` en el cuerpo, nunca en la dirección | `SharedAccess` |

Reglas para las dos:

- Nunca llevan la sesión del portal (`skipSession`). El 401 de esta API no la cierra: el cliente solo la cierra si el pedido llevaba su token.
- Todas las respuestas, también los errores, traen `X-Robots-Tag: noindex` y `Cache-Control: no-store, private`.
- Lo que el link no permite ver no viene en la respuesta (`generated_value`, `average_ticket`, `commission`).
- Límite: 60 pedidos por minuto por IP.

## Errores y qué ve la persona

| HTTP | `codigo` | Cuándo | En la página |
|------|----------|--------|--------------|
| 401 | 19006 | Link con PIN sin permiso vigente: falta, venció (12 h) o cambió el PIN. `data`: `{ affiliate: { name } }` | Ingreso con PIN, con ese nombre; se borra el permiso guardado |
| 422 | 19007 | PIN incorrecto, del 1.º al 4.º fallo seguido | "El código no es correcto." |
| 422 | — | PIN con formato inválido (la página no lo envía) | "El código no es correcto." |
| 429 | 19008 | 5.º fallo seguido o cualquier intento durante los 15 minutos | "Demasiados intentos. Probá de nuevo en 15 minutos" |
| 429 | — | Límite de pedidos por IP | Al validar el PIN, igual que el anterior; al pedir resultados, error con reintento |
| 404 | 19005 | Vencido, revocado, reemplazado, inexistente o de un afiliado en pausa, eliminado o en borrador | «Este link ya no está disponible» |
| 500, sin conexión u otro | — | | "No pudimos conectarnos. Probá de nuevo."; al validar el PIN se conservan los dígitos |

## Preguntas abiertas

Ver la sección 4 de la spec: dominio de `/r/` (choca con los links de cupones), conservación del registro de accesos y zona horaria del vencimiento en México.
