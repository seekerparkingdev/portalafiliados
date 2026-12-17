# Contrato propuesto: API de la vista compartida

**Estado**: propuesta del frontend para construir los mocks. **No está acordada con el backend.** Las operaciones del backoffice están en la sección 4 de [spec.md](../spec.md).

Los datos están definidos en [data-model.md](../data-model.md) y el formato de error es el de la spec 001.

## Operaciones

| Operación | Método y ruta | Envía | Recibe | Errores |
|-----------|---------------|-------|--------|---------|
| Consultar el link | `GET /shared-views/:token` | | `SharedView` | `SHARED_VIEW_UNAVAILABLE` (404) |
| Validar el PIN | `POST /shared-views/:token/verify` | `pin` | `SharedAccess` | `PIN_INVALID` (403), `PIN_LOCKED` (429), `SHARED_VIEW_UNAVAILABLE` (404) |
| Consultar resultados | `GET /shared-views/:token/results` | `Authorization: Bearer <accessToken>`, si el link pide PIN | `SharedResults` | `PIN_REQUIRED` (403), `SHARED_VIEW_UNAVAILABLE` (404) |

Reglas para las tres:

- Nunca llevan la sesión del portal, aunque la persona tenga una abierta.
- Ningún error usa 401, que en el portal significa "sesión vencida".
- Las respuestas no se guardan en caché intermedia (`Cache-Control: no-store`).
- Los datos que el link no permite ver no vienen en la respuesta.
- `PIN_LOCKED` llega con el quinto fallo seguido por IP y por link, y con cualquier intento durante los 15 minutos. Esos intentos no alargan el bloqueo, y un PIN correcto vuelve la cuenta a cero.
- `breakdown` trae solo filas con reservas.

## Textos por código

| Código | Qué ve la persona |
|--------|-------------------|
| `PIN_INVALID` | "El código no es correcto." bajo las casillas, que se vacían |
| `PIN_LOCKED` | "Demasiados intentos. Probá de nuevo en 15 minutos" bajo las casillas, que se vacían y siguen activas |
| `PIN_REQUIRED` | Vuelve al ingreso con PIN |
| `SHARED_VIEW_UNAVAILABLE` | «Este link ya no está disponible» y "Pedile a quien te lo compartió uno nuevo." |
| `NETWORK_ERROR` y desconocidos | "No pudimos conectarnos. Probá de nuevo."; al validar el PIN, se conservan los dígitos |

## Preguntas para el backend

Además de las cinco de la sección 4 de la spec:

6. ¿El permiso del PIN dura 12 horas, va en `Authorization` y deja de servir al regenerar el PIN?
7. ¿El período llega con las fechas ya resueltas, según la zona horaria del país del afiliado?
8. ¿El desglose trae todas las filas con reservas, y su suma coincide con el total de reservas?
9. ¿El límite de intentos se calcula con la IP real del visitante y no con la del proxy o CDN? Si no, un bloqueo afectaría a todos.
10. ¿Los intentos durante el bloqueo no lo alargan? La página lo supone.
