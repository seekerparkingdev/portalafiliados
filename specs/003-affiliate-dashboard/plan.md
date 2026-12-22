# Plan de implementación: Mi panel

**Rama**: `003-affiliate-dashboard` | **Fecha**: 2026-12-17; conexión con el backend, 2026-12-22 | **Spec**: [spec.md](./spec.md)

**Entrada**: `specs/003-affiliate-dashboard/spec.md`

## Resumen

Reemplazar el panel provisional de `/panel` por Mi panel (4.2 y 4.6) con datos simulados, y agregar la navegación del portal. El panel va en una feature nueva, `src/features/dashboard`. La configuración del afiliado (secciones, pausa, comisión visible) se consulta junto con la sesión, en `auth`, porque la necesitan la navegación y todas las secciones futuras.

**2026-12-22**: el panel se conecta con el contrato real del backend. Ver "Conexión con el backend".

### Qué se construye y qué no

| Parte | En este plan |
|-------|--------------|
| Link principal, filtros, indicadores, gráfico, pagos y listas | Sí |
| Navegación del encabezado y barra inferior del celular | Sí |
| Aviso de pausa, sin ventas, carga, error y actualización | Sí |
| Versión para celular de filtros, pagos y gráfico | Sí, la definimos nosotros |
| Mis links, Ventas y Pagos | **No**: solo un aviso provisional (FR-025) |
| Eventos y Cuenta en el menú de la persona | **No**: llegan con 4.7 y 4.8; el menú no cambia (FR-023) |
| Conexión con el backend (2026-12-22) | Sí |

## Contexto técnico

**Lenguaje/Versión**: JavaScript ES2022+ (`.js`/`.jsx`) con JSDoc; React 19.3

**Dependencias principales**: las ya instaladas (React Router 8, TanStack Query 5, React Hook Form 7, Zod 4, Axios 1, Tailwind CSS 4). **No se agrega ninguna**: el gráfico se dibuja con SVG (D4)

**Almacenamiento**: ninguno nuevo; los filtros viven en memoria

**Pruebas**: sin test runner; `npm run lint`, `npm run build` y validación manual con [quickstart.md](./quickstart.md)

**Plataforma**: navegadores modernos de escritorio y móvil, desde 320 px

**Tipo de proyecto**: aplicación web, solo frontend (SPA)

**Rendimiento**: indicadores en menos de 3 s y cambios de filtro en menos de 2 s con una conexión móvil normal (SC-001, SC-006)

**Restricciones**: contrato del backend con sus nombres (D10); fechas del backend sin zona horaria (D11); lo que la configuración oculta no llega al navegador (FR-031); las cifras no se calculan en la pantalla (FR-032)

**Alcance**: 1 pantalla, la navegación y 3 rutas provisionales; hasta 12 meses por consulta, unas 53 semanas

No quedan puntos por aclarar.

## Verificación de la constitución

*Puerta: debe cumplirse antes de la investigación y revisarse después del diseño.*

| Principio | Antes | Después | Cómo se cumple |
|-----------|-------|---------|----------------|
| I. Stack | ✅ | ✅ | Sin dependencias nuevas; páginas con `React.lazy`; el rango usa React Hook Form y Zod |
| II. JavaScript y JSDoc | ✅ | ✅ | Esquemas Zod y `@typedef` en cada feature |
| III. Solo Tailwind | ✅ | ✅ | Dos colores nuevos como tokens; las barras usan atributos SVG, sin estilos en línea. Las medidas fijas de las grillas (columnas de filtros, columna de pagos y el corte de 480 px) son valores arbitrarios y llevan un comentario que los justifica (T050) |
| IV. Features aisladas | ✅ | ✅ | `dashboard` no importa nada de `auth`: `src/app/` le pasa la configuración (D1). Lo compartido sube a `src/` (D8) |
| V. Estado | ✅ | ✅ | Datos solo en TanStack Query; los filtros son estado de la página |
| VI. Mocks | ✅ | ⚠️ | En cada feature y validados con Zod. Los afiliados simulados van en `src/mocks/`, que admite catálogos compartidos (D7) |
| VII. UI y rutas | ✅ | ✅ | Carga, error y vacío; rutas dentro de `ProtectedRoute` y `DashboardLayout` |

Una excepción, justificada en [Complejidad](#complejidad). La constitución no se modifica.

## Estructura del proyecto

### Documentación

```text
specs/003-affiliate-dashboard/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── api.md                  # Operaciones que simulan los mocks y pedidos al backend
│   └── routes.md               # Rutas nuevas y acceso por sección
└── tasks.md                    # Lo crea /speckit-tasks
```

### Código

```text
src/
├── app/
│   ├── ProtectedRoute.jsx          # + pide la configuración por adelantado
│   ├── AffiliateAccessGate.jsx     # carga la configuración y la pasa a cada sección
│   ├── CurrentNavigation.jsx       # conecta la navegación con la configuración
│   ├── SectionPlaceholderPage.jsx  # aviso provisional (FR-025)
│   ├── sections.js                 # rutas, nombres y qué las habilita
│   ├── pages.js, router.jsx        # + rutas
│   └── PanelPlaceholderPage.jsx    # se elimina
├── components/
│   ├── MainNavigation.jsx          # encabezado y barra inferior
│   ├── SegmentedControl.jsx        # "Semanal / Mensual" y los demás selectores
│   ├── SelectField.jsx             # + primera opción configurable
│   └── StatusCard.jsx              # + nivel del título
├── hooks/useNow.js                 # movido desde shared-view
├── index.css                       # + 2 colores
├── layouts/DashboardLayout.jsx     # + lugar para la navegación
├── mocks/
│   ├── affiliates.js               # afiliados simulados y su configuración
│   └── parse-exact.js              # valida que un mock no envíe campos no previstos
├── utils/
│   ├── period.js                   # fechas de "Esta semana" y "Este mes"
│   └── results-format.js           # + porcentajes, semanas, meses y fechas de eventos
└── features/
    ├── auth/
    │   ├── api/affiliate-access.api.js
    │   ├── hooks/useAffiliateAccess.js
    │   ├── mocks/affiliate-access.mock.js
    │   ├── mocks/auth.mock.js      # + cuenta con todos los casos
    │   └── schemas/affiliate-access.schema.js
    └── dashboard/
        ├── api/dashboard.api.js
        ├── components/
        │   ├── DashboardHeading.jsx    # saludo
        │   ├── MainLinkCard.jsx
        │   ├── PausedNotice.jsx
        │   ├── DashboardFilters.jsx
        │   ├── CustomRangeForm.jsx
        │   ├── DashboardKpis.jsx
        │   ├── ResultsStatus.jsx       # período y última actualización
        │   ├── SalesChart.jsx
        │   ├── NoSalesYet.jsx
        │   ├── PaymentsCard.jsx
        │   └── LinkList.jsx            # sirve para venues y eventos
        ├── hooks/
        │   ├── useDashboard.js         # resumen y resultados
        │   ├── useAffiliateScope.js    # venues y eventos para los filtros
        │   ├── useDashboardFilters.js
        │   └── useCopyLink.js          # copiar, compartir y «¡Copiado!»
        ├── mocks/
        │   ├── dashboard.mock.js
        │   └── sales-generator.js      # cifras coherentes entre sí
        ├── pages/DashboardPage.jsx
        └── schemas/dashboard.schema.js
```

**Decisión de estructura**: `src/hooks/` figura en la constitución pero todavía no existe. `AGENTS.md` pide preguntar antes de crear carpetas globales: ver "Agregados".

## Qué se muestra

En este orden; la primera condición que se cumple decide.

| # | Condición | Vista |
|---|-----------|-------|
| 1 | La configuración responde que la persona ya no pertenece al afiliado | Se vuelve a consultar la persona; `ProtectedRoute` decide, como en la spec 001 |
| 2 | Falla la configuración sin una respuesta anterior | Error con "Reintentar", con el encabezado visible |
| 3 | Falla la primera consulta del panel | Saludo con el nombre y error con "Reintentar" |
| 4 | Carga inicial | Indicador de carga |
| 5 | Falla un cambio de filtro | El error reemplaza indicadores, gráfico y listas; quedan el link, los filtros y los pagos |
| 6 | Falla una actualización y ya hay cifras de esos filtros | Las cifras que había, con su "actualizado hace…" |
| 7 | Se está actualizando | Cifras anteriores atenuadas y "Actualizando…" |
| 8 | Nunca tuvo ventas | El panel, con "Todavía no hay ventas" en lugar del gráfico |
| 9 | Cualquier otro caso | El panel completo |

## Comportamiento responsivo

| Ancho | Navegación | Contenido |
|-------|------------|-----------|
| Menos de 768 px | Barra inferior | Una columna, en el orden de FR-028; indicadores en 2 columnas y el último, si queda solo, ocupa la fila; "Copiar" y "Compartir" comparten la fila |
| 768 a 1023 px | Encabezado | Indicadores en 3 columnas, y la última fila reparte el ancho; gráfico junto a pagos (columna de 300 px) y dos listas lado a lado, como en escritorio (FR-028) |
| Desde 1024 px | Encabezado | Como el diseño: indicadores en una fila, gráfico junto a pagos y dos listas lado a lado |

- El orden del HTML es el del celular: "Mis eventos", "Mis venues", "Tus pagos" y gráfico. En escritorio la grilla los ubica como en el diseño. El recorrido con teclado sigue el orden del HTML, así que en escritorio pasa por las listas antes que por los pagos; todos los bloques tienen título.
- El aviso de pausa va después del saludo, y las fechas con la última actualización, después de los filtros.
- Los selectores que no entran en una fila pasan a la siguiente; nunca desplazan la página.

## Cambios en lo ya construido

| Qué | Dónde | Efecto en lo actual |
|-----|-------|---------------------|
| Lugar para la navegación | `DashboardLayout.jsx` | Encabezado con navegación; el selector de afiliado no cambia |
| Primera opción configurable ("Todos mis venues (3)") | `SelectField.jsx` | Ninguno: sin la opción nueva sigue "Elegí una opción" |
| `useNow` pasa a `src/hooks/` | `ResultsView` cambia su import | Ninguno visible |
| Los datos de Ocesa y Liverpool pasan a `src/mocks/affiliates.js` | `auth.mock.js` | Ninguno visible |
| Cuenta simulada nueva | `auth.mock.js` | Ninguno en las cuentas actuales |

Al cerrar se repiten los escenarios de ingreso, cambio de afiliado y cierre de sesión de la spec 001, y los de resultados de la 002.

## Ajustes del 2026-12-18

Por la segunda sesión de aclaraciones de la spec (FR-022 y FR-028). No cambian el contrato, el modelo de datos ni los mocks: la API sigue entregando todas las filas y el panel muestra las primeras.

| Qué | Dónde | Efecto en lo actual |
|-----|-------|---------------------|
| Como máximo 3 filas por lista, en vez de 5, con "Todos los links" si Mis links está habilitada | `LinkList.jsx` | Liverpool (3 filas) no cambia; "Listas largas" muestra 3 |
| Gráfico junto a "Tus pagos" y listas lado a lado desde 768 px, en vez de 1024 px | `DashboardPage.jsx` | Entre 768 y 1023 px el panel se ve como en escritorio; menos de 768 px no cambia. El saludo con el link principal y los filtros siguen cambiando de forma en 1024 px |

## Conexión con el backend (2026-12-22)

Lo que cambia para usar el contrato real ([contracts/api.md](./contracts/api.md)). Decisiones D10 a D14 de [research.md](./research.md). Un solo pedido de panel trae todo, como hasta ahora.

| Pieza | Cambio |
|-------|--------|
| `schemas/dashboard.schema.js` | Forma del backend ([data-model.md](./data-model.md)): sus nombres, ids numéricos y `null` donde no hay dato. Los filtros de la página conservan sus nombres (D10) |
| `api/dashboard.api.js` | `GET /portal-afiliados/{id}/alcance` y `GET /portal-afiliados/{id}/panel`, con `unwrap` y el esquema, también para los mocks. Acá los filtros pasan a los parámetros del backend |
| `mocks/dashboard.mock.js` | Misma forma, con `mockResponse` y `mockError`. "A cobrar" sigue la regla del mes anterior y la frecuencia del afiliado (D14) |
| `hooks/useDashboard.js` | Informa el estado HTTP del error y cuándo llegaron las cifras (D11). Ante un 403 `19028` vuelve a pedir la configuración (D13) |
| `hooks/useDashboardFilters.js` | Venue y evento con id numérico; el selector entrega texto y se convierte acá |
| `pages/DashboardPage.jsx` | Nombres nuevos; 404 por estado; filas de eventos con una fecha y su `status` |
| `components/` | `DashboardHeading`, `DashboardKpis`, `MainLinkCard`, `PaymentsCard`, `ResultsStatus`, `SalesChart` y `DashboardFilters` leen los nombres nuevos y no muestran lo que llega en `null` |
| `src/utils/results-format.js` | Solo el tipo documentado de `formatDiscount`, que suma `fixed`. No cambia su comportamiento: Mis links sigue con `amount` hasta que se conecte |

No se tocan los catálogos compartidos de `src/mocks/`, para no cambiar las demás secciones, que siguen con mocks.

**Porcentajes (2026-12-22, commit `77072789` del backend)**: `clicks_change`, `sales_change` y `registration_rate` llegan en %. `formatPercent` y `formatChange` de `src/utils/results-format.js` pasan a recibir el valor en %, como ya llega el descuento, y los mocks lo entregan igual. Lo que se ve no cambia.

### Qué se ve distinto

| Qué | Antes (mocks) | Ahora | Motivo |
|-----|---------------|-------|--------|
| Evento de varios días | "24–26 oct" | "24 oct" | El backend tiene una sola fecha por evento |
| Evento sin fecha | El venue en su lugar | No existe el caso | La fecha es obligatoria en el backend |
| "A cobrar en <mes>" | El mes siguiente, con lo confirmado este mes | El mes en curso, con lo confirmado el anterior; sin mes si no cobra por mes | FR-017 |
| Link principal | `skr.link/liverpool` | La dirección completa, con parámetros | Todavía no hay acortador. Se muestra entera: recortada, quien la copie a mano perdería la atribución |

No hay agregados nuevos.

## Orden de construcción

1. **Base**: configuración del afiliado, catálogo simulado, esquemas, API, mocks y página.
2. **Historia 1**: indicadores, gráfico y estados. Es la primera entrega; al cerrarla se mide la velocidad.
3. **Historia 2**: link principal, copiar y compartir.
4. **Historia 6**: navegación y secciones provisionales. Se adelanta porque pagos y listas enlazan a esas secciones.
5. **Historia 3**: filtros.
6. **Historia 4**: pagos.
7. **Historia 5**: listas.
8. **Historia 7**: pausa.
9. **Cierre**: accesibilidad, anchos, velocidad, comparación con Figma y escenarios de las specs 001 y 002.
10. **Conexión con el backend (2026-12-22)**: esquemas, mocks y API; hooks; componentes y página; recorrido con mocks y contra el backend local.

## Agregados

No están en el diseño y son visibles, o necesitan permiso. Aprobados por el usuario el 2026-12-17.

| # | Agregado | Por qué |
|---|----------|---------|
| A1 | Crear la carpeta `src/hooks/` | `useNow` ("actualizado hace 5 min") lo usarán dos features |
| A2 | Al tocar, pasar el mouse o llegar con teclado a un período del gráfico, una línea muestra sus valores: "Semana del 17 ago: 120 ventas · 164 registros" | FR-016 pide los valores exactos y el diseño no dice cómo |
| A3 | En "Personalizado": campos "Desde" y "Hasta", botón "Aplicar" y los errores "Elegí las dos fechas.", "La fecha de fin no puede ser anterior a la de inicio.", "No se pueden elegir fechas futuras." y "Elegí un período de hasta 12 meses." | FR-010 |
| A4 | Debajo de los filtros: "14 – 17 dic 2026 · actualizado hace 5 min"; mientras carga, "Actualizando…" | FR-034 y casos límite |
| A5 | Variación en "Este mes": "+8% vs. mes pasado"; en "Personalizado": "+8% vs. período anterior". En Clicks: "Este mes · +12%" y "+12% vs. período anterior" | El diseño solo tiene el texto de la semana |
| A6 | "No pudimos copiar el link. Seleccionalo y copialo a mano." | Caso límite |
| A7 | "Todavía no tenés venues." y "Todavía no tenés eventos." | Caso límite |
| A8 | "Estamos construyendo esta sección." en Mis links, Ventas y Pagos | FR-025 |
| A9 | Errores: "No pudimos cargar tu panel" y "No pudimos actualizar los resultados", con "Revisá tu conexión y probá de nuevo.". Si falla la configuración en otra sección, "No pudimos cargar tu cuenta", que ya existe | FR-004 |
| A10 | En menos de 768 px, "Todos los links" y "Ver detalle de pagos" tienen 44 px de alto para tocarlos; no cambia cómo se ven. Aprobado el 2026-12-18 | FR-027 y facilidad de uso con el dedo |

## Diferencias con el diseño

| Diseño | Se usa | Motivo |
|--------|--------|--------|
| Barras de Registros celestes, sin borde | El mismo celeste con borde `secondary` (`#2a7f9b`) | El celeste solo tiene muy poco contraste sobre blanco, y las series no deben distinguirse solo por color (FR-029) |
| "Copiar link" de 36 px de alto en escritorio | 44 px en todos los anchos | Es el alto mínimo del botón de la app; en el celular lo exige FR-027 |
| Título de 31 px y monto de 32 px | 30 px (`text-3xl`) y 32 px como está | El primero evita un token para 1 px |
| Leyenda de 10,5 y 11 px | 12 px | Legibilidad y un solo tamaño |
| Filtros de 44 px de alto | 48 px, el de `SelectField` | Mismo componente que en la activación |
| "Links por evento" en el celular | "Mis eventos" y "Mis venues" | Supuesto de la spec |

## Antes de publicar

No frenan la construcción, pero sí la salida a producción:

- Desplegar la rama del backend con su Phase 18 y medir ahí la velocidad (SC-001 y SC-006).
- El módulo de Finanzas, para "Cobrado en el año".
- La compresión de archivos en el servidor, pendiente desde la spec 002.

## Complejidad

| Desviación | Por qué hace falta | Alternativa descartada |
|------------|--------------------|------------------------|
| `src/mocks/parse-exact.js` no es un interceptor ni un catálogo, lo único que el principio VI admite en `src/mocks/` | La usan los mocks de `auth` y `dashboard`, y el principio IV obliga a compartir lo que usan dos features. Es el mismo caso que `simulate-latency.js` en la spec 002 | Duplicarla en cada feature. Esquemas estrictos: un campo nuevo del backend rompería el panel |
