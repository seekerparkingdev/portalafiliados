# Modelo de datos: Mi panel

Lo que recibe y guarda la pantalla. "Ausente" significa que el campo no viene en la respuesta. Un `0` sí se muestra.

## AffiliateAccess

Configuración del afiliado elegido. La define Seeker.

| Campo | Tipo | Regla |
|-------|------|-------|
| `affiliateId`, `affiliateName` | texto | No vacíos |
| `country` | `mx` \| `ar` | Formato y zona horaria |
| `currency` | `MXN` \| `ARS` | |
| `sharesLinks` | sí/no | |
| `isPaused` | sí/no | |
| `sections.links`, `sections.payments` | sí/no | `links` solo puede ser "sí" si `sharesLinks` lo es |
| `commissionMode` | `amount` \| `amount_and_value` \| `none` | Ver la tabla siguiente |
| `canChooseOrigin` | sí/no | Solo "sí" si comparte links y alguna regla le da todas las ventas |

| `commissionMode` | Comisión | Valor generado | "Tus pagos" |
|------------------|----------|----------------|-------------|
| `amount` | Sí | No | Si `sections.payments` |
| `amount_and_value` | Sí | Sí | Si `sections.payments` |
| `none` | No | Sí | No |

La pantalla decide qué mostrar según los campos que llegan. `commissionMode` solo se usa para los textos del saludo y de la pausa.

## AffiliateScope

Opciones de los filtros; no depende de ellos.

| Campo | Tipo | Regla |
|-------|------|-------|
| `venues` | lista de `{ id, name }` | Solo los del alcance |
| `events` | lista de `{ id, name, venueId }` | Próximos, en curso y los que ya tienen ventas suyas |

## DashboardFilters

Estado de la página. Vuelve al valor inicial al salir o cambiar de afiliado.

| Campo | Tipo | Inicial | Regla |
|-------|------|---------|-------|
| `period` | `week` \| `month` \| `custom` | `week` | |
| `dateFrom`, `dateTo` | `AAAA-MM-DD` | Del lunes a hoy | Calculadas salvo en `custom` |
| `groupBy` | `week` \| `month` | `week` | Solo cambia el gráfico |
| `venueId`, `eventId` | texto o vacío | Vacío: todos | Al cambiar el venue, un evento que no le pertenece se descarta. Si dejan de estar en el alcance, vuelven a "todos" |
| `origin` | `all` \| `links` | `all` | Solo se envía si `canChooseOrigin` |

**CustomRangeForm**: `dateFrom` y `dateTo` obligatorias; `dateFrom` ≤ `dateTo` ≤ hoy; 12 meses como máximo. Elegir "Personalizado" no cambia los resultados hasta "Aplicar".

## Dashboard

### No depende de los filtros

| Campo | Tipo | Regla |
|-------|------|-------|
| `mainLink` | `{ url, code, discount? }` | Ausente si no comparte links. Sin `discount` en pausa o si no tiene |
| `mainLink.discount` | `{ type: 'percentage' \| 'amount', value }` | Es el descuento del cliente, no la comisión |
| `linkSalesThisMonth` | entero ≥ 0 | Ausente si no comparte links; con `0` no se muestra la frase |
| `hasSales` | sí/no | Si alguna vez tuvo ventas |
| `payments` | `Payments` | Ausente sin la sección o sin comisión visible |
| `updatedAt` | fecha y hora ISO | |

**Payments**

| Campo | Tipo | Regla |
|-------|------|-------|
| `toCollect`, `pending`, `cancelled` | número ≥ 0 | `cancelled` llega positivo y se muestra en negativo |
| `collectedThisYear` | número ≥ 0 o `null` | `null` se muestra como "—" |
| `year` | entero | |
| `collectMonth`, `salesMonth` | `AAAA-MM` | Ausentes: "A cobrar", sin mes ni aclaración |

### Depende de los filtros

| Campo | Tipo | Regla |
|-------|------|-------|
| `indicators.clicks`, `registrations`, `sales` | entero ≥ 0 | |
| `indicators.value`, `commission` | número ≥ 0 | Ausentes si la configuración los oculta |
| `indicators.clicksChange`, `salesChange` | número | 0.12 = +12 %. Ausentes sin datos para comparar |
| `indicators.registrationRate` | número ≥ 0 | Ausente con cero clicks |
| `indicators.averageTicket` | número ≥ 0 | Ausente sin ventas o sin `value` |
| `chart.groupBy` | `week` \| `month` | |
| `chart.points` | lista de `{ start, sales, registrations }` | `start` es `AAAA-MM-DD`; un punto por período, con ceros |
| `venues` | lista de `VenueRow` | Ya ordenada |
| `events` | lista de `EventRow` | Ya ordenada: vigentes antes que terminados |

**VenueRow**: `id`, `name`, `clicks`, `sales`, `value?`, `linkUrl?`

**EventRow**: `id`, `name`, `venueName`, `dateFrom?`, `dateTo?`, `isFinished`, `sales`, `value?`, `linkUrl?`. Sin fechas, se muestra el venue, como "Temporada Grande 2026" en el diseño.

## Nunca vienen

Porcentaje o monto fijo de la comisión, base, tipo de regla, service charge, datos de clientes y datos fuera del alcance (FR-030). Los esquemas descartan los campos no previstos, para que un agregado del backend no rompa el panel. Los mocks son más exigentes: si su respuesta trae un campo no previsto, la validación falla.
