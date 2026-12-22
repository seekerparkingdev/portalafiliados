# Plan de implementación: Mis links

**Rama**: `004-affiliate-links` | **Fecha**: 2026-12-18 | **Spec**: [spec.md](./spec.md)

**Entrada**: `specs/004-affiliate-links/spec.md`

## Resumen

Reemplazar el aviso provisional de `/mis-links` por Mis links (4.3 y 4.3b) con datos simulados: una tarjeta por link, filtros por tipo, buscador, copiar, WhatsApp, menú del dispositivo, QR en PNG y SVG, mensaje listo e historia. La sección va en una feature nueva, `src/features/links`. Copiar y compartir, y el aviso de pausa, pasan de `dashboard` a `src/` porque ahora los usan dos features.

### Qué se construye y qué no

| Parte | En este plan |
|-------|--------------|
| Tarjetas, filtros, buscador, copiar y compartir | Sí |
| Descarga de QR e historia | Sí; con los mocks son archivos de prueba, no QR reales (D7) |
| Mensaje listo | Sí |
| Estados de link, pausa, carga, error, vacío y sin resultados | Sí |
| Versión para celular | Sí, la definimos nosotros (no hay diseño) |
| Generar el QR y la historia | **No**: los genera el sistema de Seeker |
| Crear, editar o pausar links y "Al vencer" | **No**: los maneja Seeker en el admin |
| Conexión con el backend (2026-12-22) | Sí. Ver "Conexión con el backend" |

## Contexto técnico

**Lenguaje/Versión**: JavaScript ES2022+ (`.js`/`.jsx`) con JSDoc; React 19.3

**Dependencias principales**: las ya instaladas (React Router 8, TanStack Query 5, Zod 4, Axios 1, Tailwind CSS 4). Desde el 2026-12-22, `laravel-echo` y `pusher-js` para el aviso de la historia (D16)

**Almacenamiento**: ninguno; el filtro, la búsqueda y el link del mensaje viven en memoria

**Pruebas**: sin test runner; `npm run lint`, `npm run build` y validación manual con [quickstart.md](./quickstart.md)

**Plataforma**: navegadores modernos de escritorio y móvil, desde 320 px

**Tipo de proyecto**: aplicación web, solo frontend (SPA)

**Rendimiento**: links en menos de 3 s con una conexión móvil normal; filtrar y buscar en menos de 1 s (SC-001, SC-003)

**Restricciones**: contrato del backend con sus nombres (D12); con la sección apagada no llegan datos (FR-027); las cifras no se calculan en la pantalla (FR-028); nada de la regla de comisión (FR-026)

**Alcance**: 1 pantalla y 3 descargas; decenas de links por afiliado, sin paginación

No quedan puntos por aclarar.

## Verificación de la constitución

*Puerta: debe cumplirse antes de la investigación y revisarse después del diseño.*

| Principio | Antes | Después | Cómo se cumple |
|-----------|-------|---------|----------------|
| I. Stack | ✅ | ✅ | Sin dependencias nuevas; la página con `React.lazy`; las descargas son mutaciones de TanStack Query con el `apiClient` (D6) |
| II. JavaScript y JSDoc | ✅ | ✅ | Esquema Zod y `@typedef` en `links/schemas/` |
| III. Solo Tailwind | ✅ | ✅ | Sin colores nuevos; si hace falta un valor arbitrario, con comentario que lo justifique |
| IV. Features aisladas | ✅ | ✅ | `links` no importa de `dashboard` ni de `auth`: lo compartido sube a `src/` (D2) y la configuración llega por `AffiliateAccessGate` |
| V. Estado | ✅ | ✅ | Links en TanStack Query; filtro y búsqueda son estado de la página, derivado de la lista sin copiarla |
| VI. Mocks | ✅ | ✅ | En `links/mocks/`, validados con `parseExact`. El catálogo de venues y eventos sube a `src/mocks/scopes.js`, que admite catálogos compartidos (D10) |
| VII. UI y rutas | ✅ | ✅ | Carga, error y vacío; la ruta ya está dentro de `ProtectedRoute` y `DashboardLayout` |

Sin excepciones. La constitución no se modifica.

## Estructura del proyecto

### Documentación

```text
specs/004-affiliate-links/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── api.md                  # Operaciones que simulan los mocks y pedidos al backend
│   └── routes.md               # /mis-links y su acceso
├── checklists/requirements.md
└── tasks.md                    # Lo crea /speckit-tasks
```

### Código

```text
src/
├── app/
│   ├── sections.js                 # Mis links: sharesLinks y sections.links (D3)
│   ├── pages.js, router.jsx        # /mis-links muestra LinksPage
├── components/
│   ├── CopyLabel.jsx               # movido desde dashboard
│   └── PausedNotice.jsx            # movido desde dashboard; recibe el texto
├── hooks/useCopyLink.js            # movido desde dashboard
├── utils/
│   ├── download-file.js            # guarda un archivo descargado con su nombre (D6)
│   └── results-format.js           # + formato del descuento, movido desde dashboard
├── mocks/
│   ├── affiliates.js               # + "Sin links asignados" y fallas de links
│   └── scopes.js                   # venues y eventos simulados, movidos desde dashboard (D10)
└── features/
    ├── dashboard/                  # cambia imports; el mock usa scopes.js
    └── links/
        ├── api/links.api.js
        ├── components/
        │   ├── LinkFilters.jsx         # "Todos / Venues / Eventos" y buscador
        │   ├── LinkCard.jsx
        │   ├── LinkStatusLabel.jsx     # vencimiento y estado
        │   ├── QrMenu.jsx              # "QR" → PNG o SVG
        │   ├── ShareMessagePanel.jsx   # mensaje listo e historia
        │   └── NoLinks.jsx             # vacío y sin resultados
        ├── hooks/
        │   ├── useAffiliateLinks.js
        │   ├── useLinkFilters.js       # tipo, búsqueda y conteos (D4, D5)
        │   └── useDownloadLinkFile.js  # QR e historia (D6)
        ├── mocks/
        │   ├── links.mock.js
        │   └── link-files.mock.js      # archivos de prueba dibujados en el navegador (D7)
        ├── pages/LinksPage.jsx
        └── schemas/links.schema.js
```

**Decisión de estructura**: no se crean carpetas globales nuevas; `src/hooks/`, `src/utils/` y `src/mocks/` ya existen.

## Qué se muestra

En este orden; la primera condición que se cumple decide.

| # | Condición | Vista |
|---|-----------|-------|
| 1 | Reglas de `AffiliateAccessGate` (spec 003): sin configuración, persona sin acceso o sección apagada | Lo que define la spec 003; con la sección apagada, `/panel` |
| 2 | La lista responde 403 `19028` o `19029` | Se vuelve a consultar la configuración, y la regla 1 lleva a `/panel` |
| 3 | Falla la lista sin datos anteriores | Título y error con "Reintentar" (A4) |
| 4 | Carga inicial | Título e indicador de carga |
| 5 | Sin links | Título y estado vacío (A2) |
| 6 | Filtro o búsqueda sin coincidencias | Filtros, buscador y aviso con "Ver todos" (A3) |
| 7 | Cualquier otro caso | Título, aviso de pausa si corresponde, filtros, cifras al día (A7), tarjetas y mensaje listo |

El aviso de pausa va entre el texto del título y los filtros.

## Comportamiento responsivo

| Ancho | Navegación | Contenido |
|-------|------------|-----------|
| Menos de 768 px | Barra inferior con "Links" marcada | Filtros a todo el ancho y el buscador debajo; tarjetas en una columna; "WhatsApp", "QR" y "Más" reparten la fila; mensaje listo con selector, texto y botones uno debajo del otro, a todo el ancho |
| 768 a 1023 px | Encabezado | Filtros y buscador en una fila si entran; tarjetas en 2 columnas; mensaje listo en una columna con los botones en fila |
| Desde 1024 px | Encabezado | Como el diseño: tarjetas en 3 columnas y mensaje listo en 2 (selector a la izquierda; mensaje y botones a la derecha) |

- Todos los botones de copiar, compartir, QR, "Copiar mensaje" y "Descargar historia" miden al menos 44 px de alto y de ancho (FR-024).
- El link va en un renglón, cortado con "…" (D15). Los nombres largos pasan a otra línea sin cortarse; la tarjeta crece en alto.
- Las tarjetas de una fila tienen el mismo alto, con los botones abajo.
- El orden del HTML es el visual: título, aviso, filtros, cifras al día, tarjetas y mensaje listo.

## Cambios en lo ya construido

| Qué | Dónde | Efecto en lo actual |
|-----|-------|---------------------|
| `useCopyLink`, `CopyLabel` y `PausedNotice` pasan a `src/` | `dashboard` cambia sus imports; `DashboardPage` arma el texto del aviso | Ninguno visible |
| Mis links se habilita con `sharesLinks` y `sections.links` | `sections.js` | Ninguno con los mocks actuales: coinciden siempre |
| `/mis-links` muestra la página nueva | `router.jsx`, `pages.js` | Deja de verse "Estamos construyendo esta sección." en Mis links; Ventas y Pagos siguen con el aviso |
| El formato del descuento ("10% off") pasa a `src/utils/results-format.js` | `MainLinkCard.jsx` cambia su import | Ninguno visible |
| Venues y eventos simulados pasan a `src/mocks/scopes.js` | `dashboard.mock.js` | Ninguno visible: mismos datos |
| Afiliado simulado "Sin links asignados" | `affiliates.js`; el mock de `dashboard` no le da link principal | Aparece en la cuenta `panel@seeker.test`; en Mi panel no tiene link principal |

Al cerrar se repiten los escenarios de copiar, compartir, listas y pausa de Mi panel (spec 003).

## Conexión con el backend (2026-12-22)

Lo que cambia para usar el contrato real ([contracts/api.md](./contracts/api.md)). Decisiones D12 a D15 de [research.md](./research.md). Depende de la Phase 19 del backend.

| Pieza | Cambio |
|-------|--------|
| `schemas/links.schema.js` | Forma del backend ([data-model.md](./data-model.md)) |
| `api/links.api.js` | Rutas `/portal-afiliados/{id}/links`, `/qr` y `/historia`, con `unwrap` y el esquema, también para los mocks |
| `mocks/links.mock.js` | Misma forma, con `mockResponse` y `mockError`. Suma un evento cancelado y uno terminado sin vencimiento (FR-030). El catálogo compartido de `src/mocks/` no se toca |
| `hooks/useAffiliateLinks.js` | 403 `19028` o `19029`: vuelve a pedir la configuración |
| `hooks/useDownloadLinkFile.js` | 409 y 404 como "ya no disponible" (D14); nombre de archivo con el nombre y el id del link |
| `hooks/useLinkFilters.js`, `pages/LinksPage.jsx` y `components/` | Nombres nuevos, `can_download` (D13), estado "Evento cancelado" y link en un renglón (D15) |
| `src/utils/link-destination.js` y `normalize-text.js` (nuevos) | Nombre y detalle de un link, que usan la tarjeta, el buscador y el selector; texto sin acentos, que usan el buscador y el nombre de archivo |
| `src/utils/results-format.js` | `formatDiscount` deja de aceptar `amount`: ya nadie lo usa |

### Qué se ve distinto

| Qué | Antes (mocks) | Ahora | Motivo |
|-----|---------------|-------|--------|
| Link | `skr.link/…` completo | La dirección del sitio, cortada con "…" | Todavía no hay acortador (FR-005) |
| Evento de varios días | "24–26 oct" | "24 oct" | El backend tiene una sola fecha por evento |
| Evento cancelado | No existía | "Evento cancelado" en la tarjeta | FR-006 |
| Más de un link a la página del afiliado | No existía el caso | Uno dice "Tu link principal" y los demás "Página del afiliado", según `is_main` | FR-005 |
| Evento terminado sin vencimiento | Se podía compartir | "Vencido" | FR-006 |
| "Actualizado hace…" | La hora que mandaba el mock | Desde que llegaron las cifras | El backend no manda la hora |

Agregados: A12 y A13.

## Historia en segundo plano (2026-12-22)

El backend pasó a generar la historia en una cola (su Phase 27): la primera vez responde 202, sin archivo, y avisa por Reverb. Contrato en [contracts/api.md](./contracts/api.md); decisión D16.

| Pieza | Cambio |
|-------|--------|
| `package.json` | Suma `laravel-echo` y `pusher-js` |
| `src/config/env.js`, `.env.example` | `VITE_REVERB_APP_KEY`, la clave pública de Reverb |
| `vite.config.js` | Con `VITE_API_PROXY`, `/app/` también va al backend, como WebSocket |
| `src/lib/realtime.js` (nuevo) | Escucha los avisos de un usuario en su canal privado |
| `schemas/links.schema.js` | Avisos `portal_story.completed` y `portal_story.failed` |
| `api/links.api.js` | Un 202 no es un archivo |
| `hooks/useDownloadLinkFile.js` | Espera el aviso y descarga; corta al salir de la página o a los 2 minutos |
| `components/ShareMessagePanel.jsx`, `pages/LinksPage.jsx` | "Preparando…" (A14) y el id del usuario |

El QR no cambia. Lo demás que cambió en el backend ese día (claves de Ventas y Mi panel, `updated_at` en `null`, páginas de eventos) no cambia lo que usa el portal.

## Orden de construcción

1. **Base**: mover lo compartido (D2) y el catálogo (D10), esquema, API, mocks, ruta y página con carga, error y vacío.
2. **Historia 1**: tarjetas, estados del link y cifras. Es la primera entrega; al cerrarla se mide la velocidad.
3. **Historia 2**: copiar, WhatsApp y "Más".
4. **Historia 3**: filtros y buscador.
5. **Historia 4**: QR.
6. **Historia 5**: mensaje listo e historia.
7. **Historia 6**: links vencidos o pausados y afiliado en pausa.
8. **Cierre**: accesibilidad, anchos, velocidad, comparación con Figma y escenarios de Mi panel.

## Agregados

No están en el diseño ni en el pedido con estas palabras, y son visibles. Aprobados por el usuario el 2026-12-18.

| # | Agregado | Por qué |
|---|----------|---------|
| A1 | Estados en la tarjeta: "Vence pronto · 8 nov" (en el color de aviso), "Vencido" y "Pausado" en lugar del vencimiento, y "Ya no aplica descuento" en lugar del descuento, también con el afiliado en pausa | FR-006, FR-022 y FR-023; el diseño solo tiene "Vence 8 nov" y "Sin vencimiento" |
| A2 | Vacío: "Todavía no tenés links" y "Seeker te los asigna cuando empezás a compartir." | FR-021 |
| A3 | Sin resultados: "No encontramos links con «<texto>»." (o "No tenés links de este tipo.") y el botón "Ver todos" | FR-011 |
| A4 | Error: "No pudimos cargar tus links", "Revisá tu conexión y probá de nuevo." y "Reintentar" | FR-021 |
| A5 | "QR" abre dos opciones: "Descargar PNG" y "Descargar SVG" | FR-015; el diseño no dice cómo se elige el formato |
| A6 | Avisos de descarga: "No pudimos descargar el QR.", "No pudimos generar la historia." (con "Probá de nuevo.") y "Este link ya no está disponible para compartir.". "Probá de nuevo." es texto: se reintenta tocando el mismo botón | FR-016 y FR-020 |
| A7 | Debajo de los filtros: "Cifras desde que se creó cada link · actualizado hace 5 min" | Regla del proyecto sobre cifras (`AGENTS.md`) y FR-007 |
| A8 | En el mensaje listo, con un link vencido o pausado: "Este link venció y ya no se puede compartir." o "Este link está pausado y no se puede compartir." | FR-020 |
| A9 | Si no se puede copiar: "No pudimos copiar el link. Seleccionalo y copialo a mano.", como en Mi panel | FR-012 |
| A10 | Afiliado simulado "Sin links asignados" en la cuenta de prueba | FR-030: caso vacío reproducible |
| A11 | Textos de copia fallida y de carga: "No pudimos copiar el mensaje. Seleccionalo y copialo a mano." si falla "Copiar mensaje"; "QR…" en el botón QR mientras descarga; "Procesando…" (el de los botones de la app) en "Descargar historia" mientras se genera. Aprobado el 2026-12-18, después de implementar | FR-018, FR-015 y FR-019 (A9 solo cubría el link) |
| A12 | En el mensaje listo, con el link de un evento cancelado: "El evento de este link se canceló y ya no se puede compartir." Aprobado el 2026-12-22 | FR-020 |
| A13 | En el selector "Link", el nombre con su detalle ("Vibra Liverpool Fest · Auditorio Nacional · 8 nov") en lugar del nombre con el link. Aprobado el 2026-12-22 | FR-017; con el link completo, las opciones no se pueden leer |
| A14 | "Preparando…" en "Descargar historia" mientras se genera, en lugar de "Procesando…" (A11), como "Descargar CSV" de Ventas. Aprobado el 2026-12-22 | FR-019 |

## Diferencias con el diseño

| Diseño | Se usa | Motivo |
|--------|--------|--------|
| "Copiar" dentro del link, de unos 36 px de alto | 44 px | Alto mínimo del botón de la app; en el celular lo exige FR-024 |
| 4 tarjetas, sin el link principal | "Tu link principal" como primera tarjeta | Aclaración de la spec |
| "Todos (4)" igual a venues más eventos | "Todos" cuenta también el principal | Aclaración de la spec |
| Sin estados de link fuera de "Vence" y "Sin vencimiento" | A1 | FR-006 |

## Antes de publicar

No frenan la construcción, pero sí la salida a producción:

- El contrato real y los pedidos de [contracts/api.md](./contracts/api.md).
- QR e historias reales generados por el backend, y comprobar SC-006 (llevan al link correcto).
- `VITE_REVERB_APP_KEY` en cada entorno, con la `REVERB_APP_KEY` de su backend.
- La compresión de archivos en el servidor, pendiente desde la spec 002.

## Complejidad

| Desvío | Por qué | Alternativa descartada |
|--------|---------|------------------------|
| Dos dependencias fuera del stack fijo (principio I): `laravel-echo` y `pusher-js` | El backend avisa por Reverb que la historia está lista, y no hay otra forma de recibirlo en el momento. Elegido por el usuario el 2026-12-22. No reemplazan a TanStack Query ni a Axios: la descarga y el permiso del canal siguen por ahí | Consultar cada 3 segundos (D16) |

La constitución no se modificó: sumarlas al stack como enmienda queda a decisión del usuario.
