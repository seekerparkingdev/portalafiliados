# Contrato propuesto: API de Mi panel

**Estado**: propuesta del frontend para construir los mocks, basada en el contrato del backend al commit `26b91265` (2026-12-17). **No está acordada.** Se ajusta junto con las specs 001 y 002 cuando el backend cierre.

Los datos están definidos en [data-model.md](../data-model.md) y el formato de error es el de la spec 001.

## Operaciones

| Operación | Método y ruta | Envía | Recibe | Errores |
|-----------|---------------|-------|--------|---------|
| Configuración | `GET /affiliates/:id/me` | | `AffiliateAccess` | `AFFILIATE_FORBIDDEN` (403) |
| Alcance | `GET /affiliates/:id/scope` | | `AffiliateScope` | `AFFILIATE_FORBIDDEN` (403) |
| Panel | `GET /affiliates/:id/dashboard` | `period`, `dateFrom`, `dateTo`, `groupBy`, `venueId?`, `eventId?`, `origin?` | `Dashboard` | `AFFILIATE_FORBIDDEN` (403), `NOT_FOUND` (404, venue o evento fuera del alcance) |

Reglas:

- Todo se recorta según el afiliado y su alcance antes de responder.
- Lo que la configuración oculta no viene, ni siquiera vacío.
- El origen cambia ventas, valor y comisión; no cambia clicks ni registros.
- Con `NOT_FOUND` se vuelve a consultar el alcance y el filtro que ya no existe vuelve a "todos".

## Equivalencia con el backend

| Aquí | Backend |
|------|---------|
| `/affiliates/:id/me`, `/scope`, `/dashboard` | `/api/admin/v1/portal-afiliados/{id}/me`, `/alcance`, `/panel` |
| `isPaused`, `sharesLinks` | `affiliate.paused`, `affiliate.shares_links` |
| `commissionMode`, `canChooseOrigin` | `commission_mode`, `can_choose_origin` |
| `mainLink`, `linkUrl` | `main_link`, `link_url` |
| `payments.collectedThisYear` | `payments.collected_year` |

El resto cambia solo de camelCase a snake_case. La respuesta del backend viene dentro de `{ status, data, codigo }`.

## Pedidos al backend

Conviene enviarlos antes de que construya el panel (sus tareas T030 a T034).

**Datos que faltan**

1. `clicksChange` y `salesChange`, contra los mismos días del período anterior. Necesita recibir `period`, porque las fechas no alcanzan para distinguir una semana de un rango personalizado.
2. `registrationRate` y `averageTicket`.
3. `linkSalesThisMonth`, para el saludo.
4. `collectMonth` y `salesMonth`, para "A cobrar en noviembre" y "Comisión de tus ventas confirmadas de octubre".
5. `hasSales`, para distinguir "nunca vendió" de "sin ventas en este período".
6. `updatedAt`.
7. `country` del afiliado; hoy solo viene la moneda.
8. En cada evento: fechas de inicio y fin, y si ya terminó.

**Preguntas**

9. ¿La tarjeta de pagos ignora los filtros? El panel lo supone.
10. ¿Las listas llegan ordenadas por ventas, con los eventos vigentes primero?
11. ¿Las listas incluyen los venues y eventos sin ventas? Hacen falta para copiar sus links.
12. ¿Qué forma tiene `discount`, y viene ausente si el afiliado está en pausa?
13. ¿Qué zona horaria define el día, la semana (desde el lunes) y el mes?
14. ¿Acepta 12 meses agrupados por semana, y rechaza rangos mayores?
15. ¿`sections.links` es siempre falso si el afiliado no comparte links?
16. ¿Puede estar activa `sections.payments` si el afiliado no ve comisión? En ese caso la navegación muestra Pagos, pero el panel no muestra la tarjeta.
