# Investigación: Pagos y facturas

Decisiones técnicas tomadas para el plan. No quedan puntos por aclarar.

## D1. Feature `payments` en `/pagos`

- **Decisión**: feature nueva `src/features/payments`, en la ruta `/pagos`, que ya existe con el aviso provisional. La liquidación elegida viaja en la dirección como `/pagos?liquidacion=<id>`.
- **Motivo**: sigue `/panel`, `/mis-links`, `/eventos` y `/ventas`. Con la liquidación en la dirección, los emails de Seeker ("Cada uno lleva a la pantalla correspondiente del portal") pueden abrir una liquidación puntual, y "Atrás" del navegador funciona.
- **Alternativas**: `/partners/pagos` (ninguna sección usa ese prefijo); la liquidación elegida solo en el estado de la página (un email no podría abrirla).

## D2. Qué puede hacer la persona lo dice la API: `canManage`

- **Decisión**: la respuesta de liquidaciones trae `canManage` (verdadero para Admin y Finanzas). La pantalla muestra subir, reemplazar, "Actualizar datos bancarios" y "Completar datos para cobrar" solo con `canManage`. El punto de aviso tampoco llega para Lectura (D9).
- **Motivo**: regla del proyecto: la UI oculta lo que el rol no puede hacer y el permiso real lo valida la API. Así `payments` no necesita el rol de la persona, que vive en `auth` (Constitución IV).
- **Alternativas**: pasar el rol por el contexto de `Outlet` desde `AffiliateAccessGate` (la pantalla repetiría la regla de permisos del backend).

## D3. Tres consultas: liquidaciones, liquidación elegida y cuenta de cobro

- **Decisión**:
  - `useSettlements(affiliateId, page)`: `GET /affiliates/:id/settlements?page=N` con el historial, el cobrado en el año, `canManage`, cuántas abiertas hay y la liquidación que va en la tarjeta (`featured`, completa). Clave `['settlements', affiliateId, page]` con `keepPreviousData`.
  - `useSettlement(affiliateId, settlementId)`: `GET /affiliates/:id/settlements/:sid`, solo si la persona eligió otra en el historial o llegó con `?liquidacion=`. Clave `['settlement', affiliateId, settlementId]`.
  - `usePayoutAccount(affiliateId)`: `GET /affiliates/:id/payout-account` con la cuenta enmascarada y su estado. Clave `['payout-account', affiliateId]`.
- **Motivo**: la primera carga necesita dos pedidos en paralelo (liquidaciones y cuenta), no tres. La cuenta cambia por su cuenta (actualizar, completar datos) y se invalida sola. Cambiar de página del historial no vuelve a pedir la tarjeta.
- **Alternativas**: una sola respuesta con todo (cada cambio de cuenta recargaría el historial); pedir siempre la liquidación de la tarjeta aparte (un pedido más en cada carga).

## D4. El servidor elige la liquidación de la tarjeta, ordena, pagina y suma

- **Decisión**: `featured` es la abierta más antigua (`awaiting_invoice`, `in_review`, `rejected` o `ready`) o, sin abiertas, la más reciente, pagada o acumulada (FR-007). `otherOpenCount` cuenta las demás abiertas (FR-008). El historial llega de la más nueva a la más vieja, en páginas de 12, con `totalRows` (FR-027). `collectedThisYear` y `year` llegan calculados.
- **Motivo**: las cifras y los estados los calcula la API (regla del proyecto).
- **Alternativas**: elegir la de la tarjeta en el navegador (habría que traer todas las abiertas).

## D5. Subir la factura: un solo envío con los archivos

- **Decisión**: `useUploadInvoice` (`useMutation`) envía `POST /affiliates/:id/settlements/:sid/invoice` como `multipart/form-data` con `pdf` y, en México, `xml`. Antes de enviar, un esquema Zod revisa que estén los archivos, el tipo (PDF por tipo; XML por extensión `.xml`, porque los navegadores informan tipos distintos) y el tamaño (10 MB cada uno). Si responde bien, se invalidan `settlements` y `settlement`. Reemplazar usa la misma operación.
- **Motivo**: FR-015 a FR-017. La validación de RFC/CUIT y monto es del servidor (FR-016) y llega como error con código.
- **Alternativas**: subir cada archivo por separado (dos pedidos y estados a medias).

## D6. Errores de la factura con código

- **Decisión**: el servidor responde 422 con `INVOICE_AMOUNT` (con el monto esperado, como el catálogo `INVOICE_AMOUNT` del documento funcional), `INVOICE_TAX_ID`, `INVOICE_XML_MISSING` o `INVOICE_FILE` (tipo o tamaño), y 409 con `INVOICE_LOCKED` si ya fue aprobada. La pantalla muestra el texto de cada uno (A10). Con `INVOICE_LOCKED` se vuelven a pedir los datos.
- **Motivo**: FR-016 y el caso límite "factura aprobada mientras la persona está en la pantalla".
- **Alternativas**: un mensaje genérico (la persona no sabría qué corregir).

## D7. El formulario de datos para cobrar pasa a `src/`

- **Decisión**: los campos del paso 2 de la activación pasan a `src/components/PayoutDataFields.jsx`; `payout-country.js`, a `src/config/payout-country.js`; y `payout-data.schema.js`, a `src/utils/payout-data.schema.js` (como `createCustomRangeSchema` en la spec 006). `auth` los importa desde ahí; `PayoutDataStep` conserva su título, sus botones y "Completar después".
- **Motivo**: FR-024 pide el mismo formulario en Pagos, y la Constitución IV obliga a promover a `src/` lo que usan dos features. Cierra la duda de `MEMORY.md` sobre dónde va `payout-country.js`.
- **Cambio en lo construido**: mueve tres archivos de `auth` (se borran los originales): se pide aprobación.
- **Alternativas**: copiar el formulario en `payments` (dos formularios que se desalinean); llevar a la persona a la activación (necesita una invitación vigente).

## D8. Completar datos para cobrar: `/pagos/datos-para-cobrar`

- **Decisión**: una página propia dentro de Pagos, con `PayoutDataFields`, "Guardar" y "Cancelar". Guarda con `POST /affiliates/:id/payout-data` (la operación de la spec 001) desde `payments/api`, invalida `payout-account` y vuelve a `/pagos` con un aviso. `AffiliateAccessGate` pasa a comparar la sección por prefijo para que la subpágina también lleve a `/panel` sin «Comisión y pagos».
- **Motivo**: el formulario tiene cinco campos y un archivo; dentro de la tarjeta de la cuenta no entra en el celular. La dirección propia permite volver con "Atrás".
- **Alternativas**: abrirlo en un diálogo (no hay diálogos en la app); reemplazar el contenido de `/pagos` sin cambiar la dirección ("Atrás" saldría de Pagos).

## D9. El punto de aviso en la navegación

- **Decisión**: `usePaymentsAttention(affiliateId)` en `payments/hooks` pide `GET /affiliates/:id/payments/attention` (`{ hasAttention }`), solo si el afiliado tiene `sections.payments`. `CurrentNavigation` (en `src/app`) lo usa y pasa a `MainNavigation` una marca por sección; `MainNavigation` dibuja el punto y agrega el texto para lectores de pantalla. Al abrir Pagos con un pago no visto (`hasUnseenPayment` de la lista, esté o no en la tarjeta), la página envía `POST /affiliates/:id/payments/seen` y se invalida el aviso.
- **Motivo**: FR-033. El aviso es por persona (un pago "no visto") y lo decide el servidor, que también lo apaga para Lectura. `src/app` ya importa de las features (páginas, `auth`); `MainNavigation` sigue sin saber de pagos.
- **Alternativas**: sumar el aviso a la configuración del afiliado (`/access` es del afiliado, no de la persona, y se volvería a pedir más seguido); marcar el pago como visto en el `GET` (un pedido de lectura que cambia datos).

## D10. Actualizar la CLABE / CBU

- **Decisión**: `useUpdateBankAccount` envía `PUT /affiliates/:id/payout-account` con `{ clabe }` o `{ cbu }`, validado con el mismo campo del esquema compartido (D7). Responde la cuenta con estado `awaiting_confirmation`; se muestra el texto `BANK_CHANGE` del catálogo y se invalida `payout-account`. La mutación usa `gcTime: 0` y el formulario se vacía al guardar o cancelar.
- **Motivo**: FR-022, FR-023 y FR-025 (la cuenta completa no queda en memoria ni en el almacenamiento).
- **Alternativas**: reenviar todos los datos para cobrar (pediría de nuevo la constancia).

## D11. Copiar los datos para facturar

- **Decisión**: un hook `useCopyText` en `payments/hooks` copia un texto con un dato por línea ("Razón social: …"), dice "¡Copiado!" 2 segundos y, si el navegador no deja copiar, avisa. Usa `navigator.clipboard` como `useCopyLink`.
- **Motivo**: FR-014. `useCopyLink` (en `src/hooks`) está pensado para links (comparte y guarda la dirección que falló); sumarle textos lo complica para un solo uso.
- **Alternativas**: generalizar `useCopyLink` (cambia Mi panel y Mis links sin necesidad).

## D12. Comprobante de pago

- **Decisión**: `useDownloadReceipt` pide `GET /affiliates/:id/settlements/:sid/receipt` como archivo y lo guarda con `saveFile` (`src/utils/download-file.js`) como `comprobante-<afiliado>-<período>.<pdf|jpg|png>`, según el tipo que llega. Si falla, un aviso con "Reintentar" junto al botón.
- **Motivo**: FR-011 y FR-020; `saveFile` ya existe para esto.
- **Alternativas**: abrirlo en otra pestaña (los PDF con sesión no se abren con una dirección pública).

## D13. Paginación compartida

- **Decisión**: `SalesPagination` pasa a `src/components/Pagination.jsx` con el nombre de la lista como dato (`label`: "Páginas de reservas", "Páginas del historial"). Ventas y Pagos la usan.
- **Motivo**: FR-027 pide el mismo "Mostrando…, Anterior, Siguiente"; la Constitución IV obliga a promoverla.
- **Cambio en lo construido**: se borra `SalesPagination.jsx`; Ventas no cambia a la vista.
- **Alternativas**: copiarla.

## D14. Mocks por afiliado y por estado

- **Decisión**: `payments/mocks/payments.mock.js` arma las liquidaciones de cada afiliado simulado según `behavior.settlement` (`awaiting_invoice`, `in_review`, `rejected`, `ready`, `paid`, `accumulated`, `none`) y otros datos de `MockBehavior` (frecuencia, sin IVA, sin factura obligatoria, varias abiertas, datos pendientes, cuenta en espera, factura que no coincide, fallas). Valida con `parseExact`. El estado que cambia (factura subida, cuenta nueva, pago visto) vive en memoria mientras la pestaña está abierta. `canManage` sale del rol de la persona en ese afiliado (`createMockMembership`).
- **Motivo**: FR-032 y Constitución VI.
- **Alternativas**: un solo afiliado que cambia de estado con un selector (agrega UI que no existe).

## D15. Formato

- **Decisión**: montos con `formatMoney` y `cents: 'always'` (2 decimales), con el código de moneda en el monto de la tarjeta ("$20,855.00 MXN", FR-004); en el historial y "Cobrado en", sin decimales como el diseño ("$20,855", "$118,400"). Fechas con la zona del país (`TIME_ZONES`). El período de una quincena, con `formatDateRange` ("1–15 oct 2026").
- **Motivo**: FR-004, FR-019 y FR-029, y lo que ya usan Mi panel y Ventas.
- **Alternativas**: 2 decimales también en el historial (no es lo del diseño).

## Conexión con el backend (2026-12-22)

D2, D8, D9 y D10 quedan reemplazadas para la etapa 1.

### D16. Quién ve qué sale de `me`

- **Decisión**: Pagos se habilita con `sections.payments && (commission_mode !== 'none' || sees_billing_data)`. Los montos se piden solo si `commission_mode !== 'none'`; los datos para cobrar, solo con `sees_billing_data`.
- **Motivo**: el backend responde 403 en los otros casos; pedirlos igual mostraría errores a quien no tiene nada que ver.
- **Alternativas**: pedir todo y ocultar según el error (pedidos de más y errores falsos).

### D17. La hora del backend

- **Decisión**: `expires_at` llega como `AAAA-MM-DD HH:mm:ss` en hora de Argentina, sin zona. Se le agrega `-03:00` (Argentina no cambia la hora) y se muestra en la zona del país de la publicación.
- **Motivo**: FR-038. Mostrarla tal cual en México daría 3 horas de más, y la persona creería que el link vive más de lo real.
- **Alternativas**: que el backend mande la zona (cambia el formato que usan los demás endpoints; se deja anotado).

### D18. Confirmar la cuenta no usa la sesión

- **Decisión**: `POST portal-afiliados/datos-cobro/cuenta/confirmar` con `skipSession`, solo al pulsar el botón y sin reintento automático. El código del link no va a la clave de ninguna consulta. Al confirmar se invalidan los datos para cobrar.
- **Motivo**: FR-025, FR-036. La persona puede abrir el email en otro dispositivo o con otra cuenta.
- **Alternativas**: confirmar al abrir (descartada por el usuario).

### D19. Lo de Finanzas, sin ruta

- **Decisión**: sus archivos quedan en `features/payments`, sin que nada los importe. No entran en la publicación.
- **Motivo**: el usuario pidió conservarlos. Sin ruta no hay forma de verlos ni de que pidan direcciones que no existen.
- **Alternativas**: un interruptor en la configuración (alguien podría encenderlo sin backend); borrarlos (descartada por el usuario).

### D20. Montos: `GET pagos`, no los de Mi panel

- **Decisión**: Pagos pide `portal-afiliados/{id}/pagos`, que devuelve la misma tarjeta.
- **Motivo**: Mi panel trae además indicadores, gráfico y listas que Pagos no usa.
