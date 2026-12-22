# Plan de implementación: Pagos y facturas

**Rama**: `007-affiliate-payments` | **Fecha**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

**Entrada**: `specs/007-affiliate-payments/spec.md`

> **2026-12-22**: lo que sigue describe la etapa 2 (con Finanzas), ya construida con datos simulados. Lo que se hace ahora está en "Conexión con el backend", al final, y manda si algo se contradice.

## Resumen

Reemplazar el aviso provisional de `/pagos` por la sección Pagos y facturas (4.5) con datos simulados: la tarjeta de la liquidación con su barra de pasos, los datos para facturar con "Copiar datos", la subida de la factura, la cuenta de cobro, el historial en páginas de 12 y una página para completar los datos para cobrar. Va en una feature nueva, `src/features/payments`. Suma un punto de aviso en "Pagos" de la navegación. El formulario de datos para cobrar de la activación y la paginación de Ventas pasan a `src/` porque ahora los usan dos features.

### Qué se construye y qué no

| Parte | En este plan |
|-------|--------------|
| Tarjeta, barra, estados, datos para facturar y copiar | Sí |
| Subir y reemplazar la factura, con sus errores | Sí; la validación de RFC/CUIT y monto la hace el servidor y el mock la imita (D5, D6) |
| Historial, páginas y comprobantes | Sí |
| Cuenta de cobro: ver, actualizar y completar datos | Sí (D7, D8, D10) |
| Punto de aviso en la navegación | Sí (D9) |
| Estados de carga, error y sin liquidaciones | Sí |
| Versión para celular | Sí, la definimos nosotros (no hay diseño) |
| Emails y recordatorios | **No**: los envía Seeker |
| Pantalla de Finanzas de Seeker, archivo bancario, retenciones | **No** |
| Ajuste al contrato real del backend | **No**: se hace junto con las specs 001 a 006, cuando cierre |

## Contexto técnico

**Lenguaje/Versión**: JavaScript ES2022+ (`.js`/`.jsx`) con JSDoc; React 19.3

**Dependencias principales**: las ya instaladas (React Router 8, TanStack Query 5, React Hook Form, Zod 4, Axios 1, Tailwind CSS 4). **No se agrega ninguna**

**Almacenamiento**: ninguno; la liquidación elegida va en la dirección (D1); los archivos y la cuenta nueva no se guardan en el navegador

**Pruebas**: sin test runner; `npm run lint`, `npm run build` y validación manual con [quickstart.md](./quickstart.md)

**Plataforma**: navegadores modernos de escritorio y móvil, desde 320 px

**Tipo de proyecto**: aplicación web, solo frontend (SPA)

**Rendimiento**: la tarjeta en menos de 3 s con una conexión móvil normal (SC-001); dos pedidos en paralelo en la primera carga (D3)

**Restricciones**: sin «Comisión y pagos» no llegan datos; cuenta, RFC y CUIT nunca completos (FR-021, FR-025); los montos y estados los calcula el servidor; nada de porcentajes ni bases (FR-028); Lectura no ve acciones (FR-003)

**Alcance**: 2 pantallas (Pagos y Completar datos para cobrar); decenas de liquidaciones por afiliado, en páginas de 12

No quedan puntos por aclarar.

## Verificación de la constitución

*Puerta: debe cumplirse antes de la investigación y revisarse después del diseño.*

| Principio | Antes | Después | Cómo se cumple |
|-----------|-------|---------|----------------|
| I. Stack | ✅ | ✅ | Sin dependencias nuevas; las dos páginas con `React.lazy`; consultas, subida y descargas con TanStack Query y el `apiClient` (D3, D5, D12) |
| II. JavaScript y JSDoc | ✅ | ✅ | Esquemas Zod y `@typedef` en `payments/schemas/` y en `src/utils/payout-data.schema.js` |
| III. Solo Tailwind | ✅ | ✅ | Los colores de estado que ya usan Eventos y Ventas; la zona punteada reutiliza los tokens de `FileField` |
| IV. Features aisladas | ✅ | ✅ | `payments` no importa de otras features. Lo que comparte con `auth` y `sales` pasa a `src/` (D7, D13). `src/app` usa el hook del aviso, como ya usa los de `auth` (D9) |
| V. Estado | ✅ | ✅ | Liquidaciones, cuenta, aviso, subida, cambios y descargas en hooks de `payments/hooks/` con TanStack Query; la liquidación elegida en la dirección y la página del historial en la página |
| VI. Mocks | ✅ | ✅ | En `payments/mocks/`, validados con `parseExact`; el estado de cada afiliado en `src/mocks/affiliates.js` (D14) |
| VII. UI y rutas | ✅ | ✅ | Carga, error y vacío; las dos rutas dentro de `ProtectedRoute`, `DashboardLayout` y `AffiliateAccessGate`; el punto con texto para lectores de pantalla; la zona para subir con `<label>` |

Sin excepciones. La constitución no se modifica.

## Estructura del proyecto

### Documentación

```text
specs/007-affiliate-payments/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── api.md                  # Operaciones que simulan los mocks, errores y pedidos al backend
│   └── routes.md               # /pagos, /pagos/datos-para-cobrar y ?liquidacion=
├── checklists/requirements.md
└── tasks.md                    # Lo crea /speckit-tasks
```

### Código

```text
src/
├── app/
│   ├── AffiliateAccessGate.jsx     # la sección se reconoce por el comienzo de la dirección (D8)
│   ├── CurrentNavigation.jsx       # pide el aviso y marca "Pagos" (D9)
│   ├── pages.js, router.jsx        # /pagos y /pagos/datos-para-cobrar
├── components/
│   ├── MainNavigation.jsx          # punto de aviso por sección (D9)
│   ├── Pagination.jsx              # viene de sales/SalesPagination (D13)
│   └── PayoutDataFields.jsx        # campos del paso 2 de la activación (D7)
├── config/payout-country.js        # viene de auth/components (D7)
├── utils/payout-data.schema.js     # viene de auth/schemas (D7)
├── mocks/affiliates.js             # estados de pagos por afiliado y afiliados nuevos (D14, A20)
└── features/
    ├── auth/                       # PayoutDataStep, DoneStep y mocks importan desde src/ (D7)
    ├── sales/                      # usa Pagination desde src/ (D13)
    └── payments/
        ├── api/payments.api.js         # liquidaciones, factura, comprobante, cuenta, datos, aviso
        ├── components/
        │   ├── SettlementCard.jsx      # período, monto, etiqueta, barra y lo de cada estado
        │   ├── SettlementSteps.jsx     # "Liquidado → Subí la factura → Revisión de Seeker → Pagado"
        │   ├── SettlementStatusLabel.jsx
        │   ├── InvoiceUpload.jsx       # zona para subir, archivos elegidos y errores (A11)
        │   ├── BillingData.jsx         # "Datos para facturar" y "Copiar datos"
        │   ├── PayoutAccountCard.jsx   # "Tu cuenta de cobro", espera de 24 h, datos pendientes
        │   ├── BankAccountForm.jsx     # "Actualizar datos bancarios"
        │   ├── SettlementsHistory.jsx  # tabla desde 768 px
        │   ├── SettlementsCards.jsx    # tarjetas debajo de 768 px
        │   └── NoSettlements.jsx
        ├── hooks/
        │   ├── useSettlements.js, useSettlement.js, usePayoutAccount.js, usePaymentsAttention.js
        │   ├── useUploadInvoice.js, useUpdateBankAccount.js, useSavePayoutData.js
        │   ├── useDownloadReceipt.js, useMarkPaymentsSeen.js
        │   ├── useSelectedSettlement.js # ?liquidacion= (D1)
        │   └── useCopyText.js          # (D11)
        ├── mocks/payments.mock.js
        ├── pages/PaymentsPage.jsx, PayoutDataPage.jsx
        ├── schemas/payments.schema.js
        └── utils/settlement-format.js  # período, etiquetas y medio de pago
```

**Decisión de estructura**: no se crean carpetas globales nuevas. `settlement-format.js` va en la feature porque solo lo usa Pagos.

## Qué se muestra

En este orden; la primera condición que se cumple decide.

| # | Condición | Vista |
|---|-----------|-------|
| 1 | Reglas de `AffiliateAccessGate` (spec 003): sin configuración, persona sin acceso o sin «Comisión y pagos» | Lo que define la spec 003; sin «Comisión y pagos», `/panel` |
| 2 | Alguna consulta responde `SECTION_DISABLED` | Se vuelve a consultar la configuración y la regla 1 lleva a `/panel` |
| 3 | Fallan las liquidaciones sin datos anteriores | Título y error con "Reintentar" (A9) |
| 4 | Carga inicial | Título e indicador de carga |
| 5 | Sin ninguna liquidación (`featured` vacío) | Título, "Todavía no tenés liquidaciones" (A8) y la cuenta de cobro |
| 6 | Cualquier otro caso | Título; tarjeta de la liquidación (la elegida o `featured`) con lo de su estado; a la derecha, "Datos para facturar" si corresponde y "Tu cuenta de cobro"; abajo, "Historial" |

La cuenta de cobro tiene su propia carga y error dentro de su recuadro, sin tapar lo demás. Si falla un cambio de página del historial, la tarjeta sigue y el error reemplaza la tabla.

### La tarjeta según el estado

| Estado | Barra | Debajo de la barra | Datos para facturar |
|--------|-------|--------------------|---------------------|
| `awaiting_invoice` | Paso "Subí la factura" | Zona para subir (solo `canManage`) y nota del diseño | Sí |
| `rejected` | Paso "Subí la factura" | Motivo (A3), zona para subir (solo `canManage`) y nota | Sí |
| `in_review` | Paso "Revisión de Seeker" | Factura subida (A2) y "Reemplazar factura" (solo `canManage` y `canReplace`) | Sí |
| `ready` | Paso "Pagado" pendiente | Texto de A4 | No |
| `paid` | Completa | Fecha, medio, referencia y "Descargar comprobante" (A5) | No |
| `accumulated` | Sin barra | Texto de A6 | No |

Sin factura obligatoria, la barra tiene "Liquidado" y "Pagado". Con más abiertas, el aviso de A7 va debajo del monto. Con los datos para cobrar pendientes y la zona a la vista, el aviso de A15 va encima de la zona.

## Comportamiento responsivo

| Ancho | Navegación | Contenido |
|-------|------------|-----------|
| Menos de 768 px | Barra inferior con "Pagos" y su punto | Todo en una columna: tarjeta, datos para facturar, cuenta de cobro, historial como tarjetas (A18) y páginas. "Copiar datos" y los botones a todo el ancho |
| 768 a 1023 px | Encabezado | Tarjeta a todo el ancho; datos para facturar y cuenta lado a lado debajo; historial como tabla, con texto que pasa de línea |
| Desde 1024 px | Encabezado | Como el diseño: tarjeta a la izquierda (2/3) y la columna de datos y cuenta a la derecha (1/3); historial debajo, a todo el ancho |

- Botones, enlaces, la zona para subir y cada tarjeta del historial miden al menos 44 px de alto (FR-031).
- Nombres de archivo, conceptos y eventos largos pasan de línea; la página nunca se desplaza hacia los lados.
- El orden del HTML es el visual: título, tarjeta, datos para facturar, cuenta, historial y páginas.

## Cambios en lo ya construido

| Qué | Dónde | Efecto en lo actual |
|-----|-------|---------------------|
| `/pagos` muestra la página nueva y se suma `/pagos/datos-para-cobrar` | `router.jsx`, `pages.js` | Sale el aviso provisional de Pagos |
| La sección se reconoce por el comienzo de la dirección | `AffiliateAccessGate.jsx` | Ninguno visible en las demás secciones (D8) |
| Punto de aviso en "Pagos" | `CurrentNavigation.jsx`, `MainNavigation.jsx` | Un pedido más al abrir el portal, solo con «Comisión y pagos» (D9) |
| El formulario de datos para cobrar pasa a `src/` | `auth` (`PayoutDataStep`, `DoneStep`, `payout-data.mock.js`, `payout-data.api.js`, `useSavePayoutData.js`) | Ninguno visible; se borran los tres originales (D7) |
| `SalesPagination` pasa a `src/components/Pagination.jsx` | `sales` | Ninguno visible; se borra el original (D13) |
| Estados de pagos y afiliados simulados nuevos | `affiliates.js` | Aparecen en la cuenta `panel@seeker.test` (A20) |

Al cerrar se repiten la activación en México y Argentina (spec 001), la navegación y "Tus pagos" de Mi panel (spec 003) y las páginas de Ventas (spec 006).

## Orden de construcción

1. **Base**: lo que pasa a `src/`, esquemas, API, mocks y afiliados, rutas, `AffiliateAccessGate` y la página con carga y error.
2. **Historia 1**: tarjeta, barra, etiquetas y lo de cada estado, aviso de otras abiertas y el punto en la navegación. Es la primera entrega; al cerrarla se mide la velocidad.
3. **Historia 2**: datos para facturar, copiar, subir y reemplazar, con sus errores.
4. **Historia 3**: historial, páginas, elegir una abierta y comprobantes.
5. **Historia 4**: cuenta de cobro, actualizarla y completar datos para cobrar.
6. **Historia 5**: sin liquidaciones, error, sección apagada, pausa y sin comisión.
7. **Cierre**: accesibilidad, anchos, velocidad, privacidad, comparación con Figma, roles y regresiones.

## Agregados

No están en el diseño ni en el pedido con estas palabras, y son visibles. Aprobados por el usuario el 2026-12-18, junto con mover archivos a `src/` (D7, D13, que borra los originales) y la propuesta de contrato ([contracts/api.md](./contracts/api.md)).

| # | Agregado | Por qué |
|---|----------|---------|
| A1 | Etiquetas: "Falta tu factura" / "Falta factura" (diseño), "En revisión", "Factura rechazada" / "Rechazada", "Lista para pagar", "Pagado" (diseño) y "Acumulada" (tabla en data-model.md) | FR-005 |
| A2 | En revisión: "Recibimos tu factura <nombre>. Finanzas la está revisando." y "Reemplazar factura" | FR-010 |
| A3 | Rechazada: "Finanzas rechazó tu factura" con el motivo en el texto que escribió, y "Subí una nueva factura." | FR-009 |
| A4 | Lista para pagar: "Tu factura fue aprobada. El pago sale dentro de los 10 días hábiles siguientes."; sin factura obligatoria: "Tu liquidación está lista. El pago sale dentro de los 10 días hábiles siguientes." | FR-005; plazo tomado de la nota del diseño |
| A5 | Pagada: "Pagado el 20 oct 2026 · Transferencia · Ref. 4471-2210" y "Descargar comprobante" | FR-011 |
| A6 | Acumulada: "No llegó al mínimo de pago ($500.00 MXN). Se suma a tu próxima liquidación." | FR-012 |
| A7 | Otras abiertas: "Tenés 2 liquidaciones más por facturar. Elegilas en el historial."; si alguna solo espera el pago, "por cobrar" | FR-008 |
| A8 | Sin liquidaciones: "Todavía no tenés liquidaciones" y "La primera se genera al cierre del período con tus comisiones confirmadas." | FR-026 |
| A9 | Error: "No pudimos cargar tus pagos", "Revisá tu conexión y probá de nuevo." y "Reintentar"; lo mismo en el recuadro de la cuenta ("No pudimos cargar tu cuenta de cobro") | FR-026 |
| A10 | Errores de la factura: "Falta el XML (CFDI) de tu factura.", "Subí tu factura en PDF.", "El CFDI tiene que ser un archivo XML.", "El archivo supera los 10 MB.", "El RFC de la factura no coincide." (CUIT en Argentina), "El monto de la factura no coincide con la liquidación (<monto>)." (catálogo), "Finanzas ya aprobó esta factura; no se puede reemplazar." y "No pudimos subir tu factura. Revisá tu conexión y probá de nuevo." | FR-015 a FR-017 |
| A11 | Zona para subir: en México se pueden soltar o elegir los dos archivos juntos o de a uno; debajo, la lista de elegidos con "Quitar" y el botón "Enviar factura" (con "Enviando…") | FR-015 y FR-017; el diseño no muestra qué pasa después de elegir |
| A12 | "Copiar datos" dice "¡Copiado!" 2 segundos; si no se puede: "No pudimos copiar. Seleccioná los datos y copialos a mano." | FR-014 |
| A13 | Cuenta: el formulario de "Actualizar datos bancarios" se abre en el mismo recuadro con "Nueva CLABE" (o "Nuevo CBU / CVU"), "Guardar" y "Cancelar"; después, el texto `BANK_CHANGE` del catálogo. En espera: "Pagos en espera hasta el 19 dic, 14:00. Confirmá la cuenta nueva desde el email que te enviamos." | FR-022, FR-023 |
| A14 | Datos pendientes: "Faltan tus datos para cobrar. Sin ellos no podemos pagarte." y "Completar datos para cobrar", que abre `/pagos/datos-para-cobrar` con el título "Datos para cobrar tu comisión", los campos de la activación, "Guardar" y "Cancelar"; al guardar vuelve a Pagos con "Guardamos tus datos. Finanzas revisa tu constancia antes de tu primer pago.", que se muestra una sola vez (no vuelve al recargar ni al volver atrás) | FR-024 |
| A15 | Junto a la zona para subir, con datos pendientes: "Podés subir tu factura, pero el pago sale cuando completes tus datos para cobrar." | FR-024 |
| A16 | Punto de aviso: un círculo de color junto a "Pagos"; para lectores de pantalla, "Pagos, tenés novedades" | FR-033 |
| A17 | En el historial, el período de una liquidación abierta es un botón que la muestra arriba; la que está arriba dice "En pantalla" | FR-008 |
| A18 | En el celular, una tarjeta por liquidación: período y estado; ventas y monto; factura; fecha de pago y "Descargar" | FR-030; no hay diseño |
| A19 | Páginas del historial: "Mostrando 1–12 de 40", "Anterior" y "Siguiente", como Ventas | FR-027 |
| A20 | Afiliados simulados nuevos (tabla del quickstart) en la cuenta de prueba | FR-032 |
| A21 | Comprobante: "Descargando…" y, si falla, "No pudimos descargar el comprobante." con "Reintentar". Archivo `comprobante-<afiliado>-<período>.<pdf/jpg/png>` | FR-020 |

## Diferencias con el diseño

| Diseño | Se usa | Motivo |
|--------|--------|--------|
| Solo "Falta tu factura" | Seis estados | FR-005 |
| "Datos para facturar" siempre | Solo mientras haga falta facturar | FR-013 |
| "Cobrado en 2026" siempre arriba del historial | Igual, también con $0 | FR-018 |
| CLABE y RFC de México | CBU / CVU y CUIT en Argentina, sin uso de CFDI | FR-013, FR-021 |
| Historial sin paginación | Páginas de 12 | FR-027 |
| Sin punto en "Pagos" | Punto cuando hay novedades | FR-033 |
| Tarjeta de 815 px y columna de 340 px a 1440 px (unos 70/30) | 777 y 379 px: 2/3 y 1/3 desde 1024 px | Grilla de "Comportamiento responsivo"; se compararon capturas (T037), el plugin de `figma-mcp-rs` no estaba conectado |
| Filas del historial de 51 px | 52 px | "Descargar" con área táctil de 44 px (FR-031) |
| "Actualizar datos bancarios" pegado a la cuenta | Con área táctil de 44 px; la columna derecha queda unos 60 px más alta | FR-031 |
| Navegación sin "Eventos" | Con "Eventos" | Spec 005 |

## Antes de publicar

No frenan la construcción, pero sí la salida a producción:

- El contrato real y los pedidos de [contracts/api.md](./contracts/api.md).
- Los datos fiscales de Seeker por país (pendiente en el documento funcional).
- La compresión de archivos en el servidor, pendiente desde la spec 002.

## Complejidad

Sin desviaciones de la constitución.

## Conexión con el backend (2026-12-22)

Etapa 1 de la spec: Pagos deja de usar rutas inventadas y muestra los montos, la cuenta de cobro y los datos para cobrar del backend real. Se suma la página que abre el email para confirmar la cuenta. Lo de Finanzas queda en el código sin mostrarse. **El código del backend no cambia**: ya tiene las cinco operaciones; solo se ajusta un requisito de su spec (FR-023a).

### Qué se muestra en `/pagos`

| Persona | Ve su comisión | No ve su comisión |
|---------|----------------|-------------------|
| Admin, Finanzas | Montos y "Tu cuenta de cobro" | Solo "Tu cuenta de cobro" |
| Lectura | Solo montos | Sin Pagos en la navegación; `/pagos` lleva a `/panel` |

Siempre con `sections.payments`. Cada recuadro tiene su carga y su error (FR-026). Desde 1024 px, montos a la izquierda (2/3) y cuenta a la derecha (1/3); si hay uno solo, ocupa el lugar principal. En el celular, uno debajo del otro.

### Cambios en el código

| Qué | Dónde |
|-----|-------|
| La tarjeta "Tus pagos" y su esquema pasan a `src/`, porque los usan Mi panel y Pagos (Constitución IV) | `src/components/PaymentsCard.jsx`, `src/utils/payments-summary.schema.js`; se borran los de `dashboard` |
| Pagos se habilita según sección, comisión y rol | `src/app/sections.js` |
| El punto de aviso deja de pedirse | `src/app/CurrentNavigation.jsx` |
| Lo de Finanzas se separa, sin usarse: `settlements.api.js`, `settlements.mock.js`, `settlements.schema.js` y `SettlementsPage.jsx`, sin ruta | `src/features/payments/` |
| Página, API, esquemas, hooks y datos simulados de la etapa 1 | `src/features/payments/` |
| Página pública para confirmar la cuenta, con `React.lazy` | `ConfirmBankAccountPage.jsx`, `src/app/pages.js`, `router.jsx` |
| `PayoutDataFields` pierde `withCompanyFields`, que ya no usa nadie | `src/components/PayoutDataFields.jsx` y los esquemas de razón social, RFC y CUIT que solo servían para eso |
| `sees_billing_data` simulado depende solo del rol, como el backend | `src/features/auth/mocks/affiliate-access.mock.js` |

Cuenta y equipo (spec 008) sigue con datos simulados y comparte `src/mocks/payout-accounts.js`: tiene que seguir mostrando lo que se cambie en Pagos.

### Agregados de esta etapa

No están en el diseño. Aprobados por el usuario el 2026-12-22.

| # | Agregado | Por qué |
|---|----------|---------|
| A22 | En Pagos, la misma tarjeta "Tus pagos" de Mi panel, sin "Ver detalle de pagos" ni "Cobrado en <año>" | FR-034, FR-035 |
| A23 | Página "Confirmá tu nueva cuenta de cobro", con el logo y el aspecto del ingreso, "Confirmar cuenta" ("Confirmando…"), "Listo, tu cuenta quedó actualizada", "Este link ya no sirve…" e "Ir a Pagos" | FR-036, FR-037 |
| A24 | Con un cambio pedido antes: "Hay un cambio de cuenta sin confirmar. Se puede confirmar hasta el <fecha y hora> desde el email que recibió quien lo pidió; mientras tanto sigue vigente la anterior." | FR-023; el email le llega solo a quien pidió el cambio |
| A25 | Cuenta que Seeker rechaza: "La CLABE no es válida" o "El CBU no es válido", en el campo, como en la activación | FR-022 |
| A26 | Si otra persona completó datos mientras tanto: "Otra persona de tu equipo ya cargó alguno de estos datos. Revisá lo que falta."; si no falta nada, vuelve a Pagos | FR-024, caso límite |
| A27 | Al confirmar: "No pudimos confirmar la cuenta. Revisá tu conexión y probá de nuevo." y "Hiciste muchos intentos. Esperá un minuto y probá de nuevo." | FR-037 |
| A28 | Error de los montos: "No pudimos cargar tus pagos" con "Reintentar", dentro de su recuadro | FR-026 |

Reemplaza a A13 (texto de las 24 h) y a A14 en que ya no se piden la razón social ni el RFC o CUIT. A1 a A12, A15 a A19 y A21 quedan para la etapa 2.

### Verificación de la constitución

Sin excepciones: sin dependencias nuevas (I), JSDoc y Zod (II), solo Tailwind (III), lo compartido pasa a `src/` (IV), consultas con TanStack Query y `apiClient` (V), datos simulados con la forma del backend (VI), rutas privadas dentro de los tres contenedores y `/confirmar-cuenta` pública (VII). El contrato cambia con aprobación del usuario (decisiones del 2026-12-22).
