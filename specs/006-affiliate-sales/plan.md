# Plan de implementación: Ventas

**Rama**: `006-affiliate-sales` | **Fecha**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

**Entrada**: `specs/006-affiliate-sales/spec.md`

## Resumen

Reemplazar el aviso provisional de `/ventas` por la sección Ventas (4.4) con datos simulados: cinco filtros, tres totales, la lista de reservas en páginas de 50 (tabla desde 768 px, tarjetas debajo) y la descarga en CSV. Va en una feature nueva, `src/features/sales`. La configuración del afiliado suma `sections.sales` («Detalle por reserva»): sin él, Ventas sale de la navegación y Eventos deja de enlazar a Ventas. Tres piezas que ahora usan dos features pasan a `src/`.

### Qué se construye y qué no

| Parte | En este plan |
|-------|--------------|
| Filtros, totales, tabla, tarjetas y páginas | Sí |
| Llegar desde un evento de Eventos | Sí (D12) |
| Descargar CSV | Sí; el archivo lo arma el servidor y el mock lo imita (D8) |
| Estados de carga, error, sin reservas y sin resultados | Sí |
| Versión para celular | Sí, la definimos nosotros (no hay diseño) |
| Ventas y Eventos según «Detalle por reserva» | Sí (D3) |
| Detalle de una reserva, reembolsos o reclamos | **No** |
| Ajuste al contrato real del backend | **No**: se hace junto con las specs 001 a 005, cuando cierre |

## Contexto técnico

**Lenguaje/Versión**: JavaScript ES2022+ (`.js`/`.jsx`) con JSDoc; React 19.3

**Dependencias principales**: las ya instaladas (React Router 8, TanStack Query 5, React Hook Form, Zod 4, Axios 1, Tailwind CSS 4). **No se agrega ninguna**

**Almacenamiento**: ninguno; los filtros y la página viven en la página y no se recuerdan al salir

**Pruebas**: sin test runner; `npm run lint`, `npm run build` y validación manual con [quickstart.md](./quickstart.md)

**Plataforma**: navegadores modernos de escritorio y móvil, desde 320 px

**Tipo de proyecto**: aplicación web, solo frontend (SPA)

**Rendimiento**: reservas en menos de 3 s con una conexión móvil normal; cambiar de filtro o de página en menos de 2 s; CSV de 5.000 reservas en menos de 10 s (SC-001, SC-002, SC-005)

**Restricciones**: sin «Detalle por reserva» no llegan datos; lo que la configuración oculta no llega (FR-010); las cifras no se calculan en la pantalla; el cliente llega enmascarado y no se guarda ni se registra (FR-007); nada de la regla de comisión ni del service charge por reserva (FR-022)

**Alcance**: 1 pantalla; miles de reservas por mes, en páginas de 50

No quedan puntos por aclarar.

## Verificación de la constitución

*Puerta: debe cumplirse antes de la investigación y revisarse después del diseño.*

| Principio | Antes | Después | Cómo se cumple |
|-----------|-------|---------|----------------|
| I. Stack | ✅ | ✅ | Sin dependencias nuevas; la página con `React.lazy`; consultas y descarga con TanStack Query y el `apiClient` (D4, D8) |
| II. JavaScript y JSDoc | ✅ | ✅ | Esquema Zod y `@typedef` en `sales/schemas/` |
| III. Solo Tailwind | ✅ | ✅ | Sin colores nuevos; los estados usan los colores que ya tiene Eventos |
| IV. Features aisladas | ✅ | ✅ | `sales` no importa de otras features; lo que comparten Mi panel, Eventos y Ventas pasa a `src/` (D7). Eventos lee `sections.sales` de la configuración, sin importar de `sales` (D3) |
| V. Estado | ✅ | ✅ | Reservas, alcance y descarga en hooks de `sales/hooks/` con TanStack Query; filtros y página son estado de la página (D4, D6) |
| VI. Mocks | ✅ | ✅ | En `sales/mocks/`, validados con `parseExact`, con el catálogo compartido de `src/mocks/scopes.js` (D11) |
| VII. UI y rutas | ✅ | ✅ | Carga, error y vacío; la ruta ya está dentro de `ProtectedRoute` y `DashboardLayout`; el cliente siempre enmascarado |

Sin excepciones. La constitución no se modifica.

## Estructura del proyecto

### Documentación

```text
specs/006-affiliate-sales/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── api.md                  # Operaciones que simulan los mocks, CSV y pedidos al backend
│   └── routes.md               # /ventas, su acceso y la llegada desde Eventos
├── checklists/requirements.md
└── tasks.md                    # Lo crea /speckit-tasks
```

### Código

```text
src/
├── app/
│   ├── sections.js                 # Ventas con sections.sales (D3)
│   ├── pages.js, router.jsx        # /ventas muestra SalesPage en lugar del aviso provisional
├── components/
│   ├── CustomRangeForm.jsx         # viene de dashboard (D7)
│   └── ShortMoney.jsx              # viene de events (D7)
├── utils/period.js                 # + createCustomRangeSchema y CustomRange, desde dashboard (D7)
├── mocks/affiliates.js             # + sections.sales; "Sin detalle por reserva", "Comisión solo por
│                                   #   sus ventas", "Falla la descarga"; fallas de ventas
└── features/
    ├── auth/schemas/affiliate-access.schema.js  # + sections.sales (D2)
    ├── dashboard/                               # importa CustomRangeForm y el esquema desde src/
    ├── events/
    │   ├── components/EventsTable.jsx, EventCards.jsx  # nombre sin enlace sin sections.sales (D3)
    │   └── pages/EventsPage.jsx                 # nota al pie sin "Clic en un evento…" (D3); ShortMoney desde src/
    └── sales/
        ├── api/sales.api.js            # reservas, alcance y CSV
        ├── components/
        │   ├── SalesFilters.jsx        # cinco filtros; en el celular, período y "Filtros (n)" (D9)
        │   ├── SalesTotals.jsx         # los tres totales
        │   ├── SalesTable.jsx          # desde 768 px
        │   ├── SalesCards.jsx          # menos de 768 px
        │   ├── CommissionStatusLabel.jsx  # "Por confirmar", "Confirmada", "Anulada"
        │   ├── OriginLabel.jsx         # "Vía tu link", "Venta del evento"
        │   ├── SalesPagination.jsx     # "Mostrando…", "Anterior", "Siguiente" (D13)
        │   ├── DownloadSalesButton.jsx # "Descargar CSV" y su aviso de error (D8)
        │   └── NoSales.jsx             # sin reservas y sin resultados
        ├── hooks/
        │   ├── useAffiliateSales.js
        │   ├── useSalesScope.js
        │   ├── useSalesFilters.js      # filtros, página y evento de la dirección (D12)
        │   └── useDownloadSales.js
        ├── mocks/sales.mock.js
        ├── pages/SalesPage.jsx
        ├── schemas/sales.schema.js
        └── utils/sale-format.js        # fecha y hora en la zona del país (D10)
```

**Decisión de estructura**: no se crean carpetas globales nuevas. `sale-format.js` va en la feature porque solo lo usa Ventas.

## Qué se muestra

En este orden; la primera condición que se cumple decide.

| # | Condición | Vista |
|---|-----------|-------|
| 1 | Reglas de `AffiliateAccessGate` (spec 003): sin configuración, persona sin acceso o sin «Detalle por reserva» | Lo que define la spec 003; sin «Detalle por reserva», `/panel` |
| 2 | La consulta responde 403 con `codigo` 19028 o 19029 | Se vuelve a consultar la configuración, y la regla 1 lleva a `/panel` |
| 3 | Falla la consulta sin datos anteriores, o la de eventos con un evento en la dirección | Título y error con "Reintentar" (A3) |
| 4 | Carga inicial, o mientras se resuelve el evento de la dirección | Título, "Descargar CSV" deshabilitado e indicador de carga |
| 5 | Falla la consulta con datos a la vista | Título, filtros y totales anteriores; el error con "Reintentar" en lugar de la lista |
| 6 | Sin filas con venue, evento, origen y estado en "todos" | Título, filtros, totales en cero y "sin reservas en el período" (A1) |
| 7 | Sin filas con algún otro filtro | Título, filtros, totales en cero y "sin resultados" con "Ver todas" (A2) |
| 8 | Cualquier otro caso | Título, filtros, cifras al día (A5), totales, tabla o tarjetas, páginas y nota de privacidad |

"Descargar CSV" está habilitado en los casos 6 a 8, salvo mientras se prepara un archivo.

## Comportamiento responsivo

| Ancho | Navegación | Contenido |
|-------|------------|-----------|
| Menos de 768 px | Barra inferior con "Ventas" (si tiene «Detalle por reserva») | Título y "Descargar CSV" a todo el ancho; el período y "Filtros (n)" que despliega los demás, uno debajo del otro (A6); totales uno debajo del otro; una tarjeta por reserva (A7); páginas |
| 768 a 1023 px | Encabezado | Filtros en dos filas si no entran; totales en 3 columnas; tabla del diseño, con texto que pasa de línea |
| Desde 1024 px | Encabezado | Como el diseño: cinco filtros en una fila, totales en 3 columnas y tabla |

- Selectores, botones y cada tarjeta miden al menos 44 px de alto (FR-024).
- Los nombres largos pasan a otra línea sin cortarse; la página nunca se desplaza hacia los lados.
- El orden del HTML es el visual: título y descarga, filtros, cifras al día, totales, reservas, páginas y nota.

## Cambios en lo ya construido

| Qué | Dónde | Efecto en lo actual |
|-----|-------|---------------------|
| La configuración suma `sections.sales` | `affiliate-access.schema.js`, `affiliates.js` | Cambia el contrato con la API (D2) |
| Ventas solo con «Detalle por reserva» | `sections.js` | "Secciones apagadas" y "Sin detalle por reserva" dejan de ver Ventas; la barra inferior queda con las demás. Corrige el supuesto "Ventas está siempre" de la spec 003 |
| `/ventas` muestra la página nueva | `router.jsx`, `pages.js` | Sale el aviso provisional de Ventas |
| Eventos sin enlace a Ventas sin «Detalle por reserva» | `EventsTable.jsx`, `EventCards.jsx`, `EventsPage.jsx` | El nombre del evento queda como texto y la nota al pie no menciona Ventas (A9) |
| `CustomRangeForm`, `createCustomRangeSchema` y `ShortMoney` pasan a `src/` | `dashboard`, `events` | Ninguno visible (D7) |
| Tres afiliados simulados nuevos | `affiliates.js` | Aparecen en la cuenta `panel@seeker.test` (A10) |

Al cerrar se repiten los escenarios de período y navegación de Mi panel (spec 003) y los de totales, enlace y nota de Eventos (spec 005).

## Orden de construcción

1. **Base**: `sections.sales`, navegación, lo que pasa a `src/`, esquema, API, mocks, ruta y página con carga y error.
2. **Historia 1**: la lista de reservas, como tabla y como tarjetas. Es la primera entrega; al cerrarla se mide la velocidad.
3. **Historia 2**: los totales.
4. **Historia 3**: filtros, "Filtros (n)" en el celular y páginas.
5. **Historia 4**: llegada desde Eventos, Eventos sin «Detalle por reserva» y descarga del CSV.
6. **Historia 5**: sin reservas, sin resultados, error, sección apagada y pausa.
7. **Cierre**: accesibilidad, anchos, velocidad, privacidad, comparación con Figma y escenarios de Mi panel y Eventos.

## Agregados

No están en el diseño ni en el pedido con estas palabras, y son visibles. Aprobados por el usuario el 2026-12-18, junto con el cambio de contrato de D2 y el paso a `src/` de D7 (que borra los archivos originales).

| # | Agregado | Por qué |
|---|----------|---------|
| A1 | Sin reservas en el período: "No hay reservas en este período." y "Probá con otro período." | FR-021 |
| A2 | Sin resultados: "No hay reservas con estos filtros." con "Ver todas" (vuelve a todos los venues, eventos, orígenes y estados; mantiene el período) | FR-021 |
| A3 | Error: "No pudimos cargar tus ventas", "Revisá tu conexión y probá de nuevo." y "Reintentar" | FR-021 |
| A4 | Páginas: "Mostrando 1–50 de 3,425", "Anterior" y "Siguiente", debajo de la tabla | FR-017 |
| A5 | Debajo de los filtros: "Actualizado hace 5 min", y "Actualizando…" mientras llegan otros datos, como Eventos | FR-016 y FR-019 |
| A6 | En el celular, el período y el botón "Filtros (n)" (n = filtros en uso además del período); al tocarlo se despliegan Venue, Evento, Origen y Estado | FR-023 y su aclaración |
| A7 | En el celular, una tarjeta por reserva: evento y estado; venue; fecha y número; cliente y origen; y "Monto" y "Tu comisión" con su nombre | FR-023; no hay diseño |
| A8 | Descarga: mientras se prepara, "Preparando…"; si falla, "No pudimos descargar el CSV." con "Reintentar". Archivo `ventas-<afiliado>-<desde>-<hasta>.csv` | FR-020 |
| A9 | En Eventos, sin «Detalle por reserva»: el nombre del evento no es enlace y la nota dice solo "Solo aparecen eventos de tu alcance. <texto de service charge>" | FR-002 |
| A10 | Afiliados simulados "Sin detalle por reserva", "Comisión solo por sus ventas" y "Falla la descarga" en la cuenta de prueba | FR-025: casos reproducibles |
| A11 | Opciones de "Origen": "Todas", "Vía tus links" y "Ventas del evento" | FR-009; el diseño solo muestra "Todas" |

## Diferencias con el diseño

| Diseño | Se usa | Motivo |
|--------|--------|--------|
| Período "Octubre 2026" | "Esta semana", "Este mes" o "Personalizado", en el mismo selector | Aclaración de la spec (FR-013) |
| "$1,210 por confirmar de confirmar" | "$1,210 por confirmar" | Error de tipeo (spec) |
| Columnas Origen, Monto, Tu comisión y Estado siempre | Según la configuración | FR-009 y FR-010 |
| "Reservas" con "412 vía tus links" | Además, "<n> anuladas no se cuentan" si hay | FR-018 |
| Selectores de unos 42 px de alto | 48 px, como los campos de toda la app; botones de 44 px | Alto mínimo de la app; FR-024 (comparado el 2026-12-18, T033) |
| Sin paginación | Páginas de 50 | FR-017 |

## Antes de publicar

No frenan la construcción, pero sí la salida a producción:

- El contrato real y los pedidos de [contracts/api.md](./contracts/api.md), incluidos `sections.sales` y el CSV.
- La compresión de archivos en el servidor, pendiente desde la spec 002.

## Conexión con el backend (2026-12-22)

Decisiones D14 a D18 de [research.md](./research.md). Depende de la Phase 24 del backend (`specs/001-portal-afiliado`). Sin dependencias, rutas ni carpetas nuevas.

| Archivo | Cambio |
|---------|--------|
| `sales/schemas/sales.schema.js` | Forma y nombres del backend (`data`, `summary`, `pagination`), eventos del filtro, venues y exportación (D14) |
| `sales/api/sales.api.js` | `ventas`, `ventas/eventos`, `alcance` (venues), `ventas/exportar` y `exportaciones/{id}` con `unwrap` (D14, D16, D17) |
| `sales/mocks/sales.mock.js` | Misma respuesta que el backend, con compras de varios lugares, reservas sin número y CSV preparado aparte (D14, D17) |
| `sales/hooks/` | Acceso perdido por `codigo`, hora de llegada, venues y eventos, "Todas las fechas" y espera del CSV (D15 a D18) |
| `sales/components/`, `sales/utils/`, `sales/pages/SalesPage.jsx` | Nombres nuevos, número de reserva de respaldo, venue no encontrado y las correcciones de foco y avisos que ya tiene Eventos (D18) |

| # | Agregado | Por qué |
|---|----------|---------|
| A12 | Opción "Todas las fechas" en "Período", solo con un evento elegido. Aprobada el 2026-12-22 | FR-013, FR-015 |
| A13 | Afiliado simulado "CSV grande" en la cuenta de prueba, al final de la lista | FR-025: casos reproducibles |

**Constitución**: sin cambios respecto de la verificación de arriba. El contrato cambia con aprobación del usuario (decisiones del 2026-12-22).

## Complejidad

Sin desviaciones de la constitución.
