# Tareas: Mis links

**Entrada**: documentos de `specs/004-affiliate-links/`

**Requisitos previos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Pruebas**: no hay tareas de pruebas automáticas, porque la spec no las pide y el proyecto no tiene test runner. Cada fase se valida con los escenarios (E1 a E27) de `quickstart.md`.

## Formato: `[ID] [P?] [Historia?] Descripción`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin depender de tareas sin terminar de su fase)
- **[US1] a [US6]**: historia de usuario de la spec
- **A1 a A10**: agregados del plan, aprobados por el usuario el 2026-12-18
- **D1 a D11**: decisiones de `research.md`

**Reglas para todas las tareas**: textos exactos de la spec, el diseño o los agregados; estilos solo con clases de Tailwind y tokens (un valor arbitrario lleva un comentario que lo justifica); imports con `@/`; `features/links` no importa nada de otra feature; contratos con JSDoc; comentarios en español; ningún dato falso en `.jsx`.

---

## Fase 1: Preparación

**Objetivo**: subir a `src/` lo que van a compartir Mi panel y Mis links, sin cambiar cómo se ve Mi panel.

- [X] T001 Mover `src/features/dashboard/hooks/useCopyLink.js` a `src/hooks/useCopyLink.js` sin cambiar su comportamiento y actualizar sus imports en `src/features/dashboard/` (D2, FR-012)
- [X] T002 Mover `src/features/dashboard/components/CopyLabel.jsx` a `src/components/CopyLabel.jsx` y actualizar sus imports en `src/features/dashboard/` (D2, FR-012)
- [X] T003 Mover `src/features/dashboard/components/PausedNotice.jsx` a `src/components/PausedNotice.jsx`, con el título "Tu cuenta está en pausa" y el texto como propiedad `description`; `src/features/dashboard/pages/DashboardPage.jsx` arma el mismo texto que hoy (D2, FR-022)
- [X] T004 [P] Crear `src/utils/download-file.js` con `saveFile(blob, fileName)`: guarda el archivo con ese nombre mediante un enlace temporal y libera la dirección después (D6, FR-015, FR-019)
- [X] T005 [P] Mover los venues y eventos simulados (`SHORT_SCOPE`, `LONG_SCOPE` y `SCOPES`) de `src/features/dashboard/mocks/dashboard.mock.js` a `src/mocks/scopes.js`, junto con las funciones que arman las direcciones `https://skr.link/<afiliado>` y `https://skr.link/<afiliado>-<id>`; el mock de `dashboard` las importa y sigue dando los mismos datos (D10)
- [X] T006 Mover `formatDiscount` de `src/features/dashboard/components/MainLinkCard.jsx` a `src/utils/results-format.js` sin cambiar su resultado ("10%", "$50") y actualizar su import en `MainLinkCard.jsx` (FR-005, Constitución IV). Va después de T002, que también toca ese archivo
- [X] T007 Agregar en `src/mocks/affiliates.js` el afiliado "Sin links asignados" (`sin-links-asignados`: comparte links, sección habilitada, alcance vacío y `noLinks`) y la falla `linksFail` en "Sin conexión"; en `src/features/dashboard/mocks/dashboard.mock.js`, sin `mainLink` cuando el afiliado tiene `noLinks` (A10, FR-030)
- [X] T008 Cambiar en `src/app/sections.js` la condición de Mis links a `sharesLinks && sections.links` (D3, FR-001)

**Punto de control**: `npm run lint` y `npm run build` pasan; en Mi panel, copiar, compartir, las listas y el aviso de pausa se ven y funcionan igual (spec 003, E8 a E10, E21 y E24).

---

## Fase 2: Base común

**Objetivo**: datos simulados, API y página de Mis links con carga, error y vacío.

**⚠️ Ninguna historia puede empezar hasta terminar esta fase.**

- [X] T009 [P] Crear `src/features/links/schemas/links.schema.js` con Zod y `@typedef` de `AffiliateLinks` y `AffiliateLink` según `data-model.md`: `links` lista (puede estar vacía) y `updatedAt` fecha y hora ISO con zona; `id` texto único; `kind` `main` | `venue` | `event` ("Como mucho un `main`"); `name` no vacío; `venueName`, `dateFrom` y `dateTo` (`AAAA-MM-DD`) solo en `event`; `url` URL; `slug` no vacío; `discount` opcional `{ type: 'percentage' | 'amount', value: number }`; `expiresAt` opcional `AAAA-MM-DD`; `status` `active` | `expiring` | `expired` | `paused`; `attribution` `commission` | `tracking`; `clicks`, `registrations` y `sales` enteros ≥ 0; `shareMessage` no vacío (FR-005, FR-007, FR-026)
- [X] T010 [P] Crear `src/features/links/mocks/link-files.mock.js`, sin dependencias nuevas: un SVG de QR de prueba (grilla fija con el link corto escrito), su versión PNG dibujada en un `canvas`, y una historia PNG de 1080 × 1920 px con fondo azul de Seeker, nombre, venue y fecha, el sello "<descuento> OFF en tu estacionamiento" solo si el link tiene descuento, el QR de prueba, el link corto y "Seeker"; la del link principal lleva el nombre del afiliado y "Todos tus venues", sin fecha (D7, FR-015, FR-019, `contracts/api.md`)
- [X] T011 Crear `src/features/links/mocks/links.mock.js` con `getAffiliateLinks(affiliateId)` y `getLinkFile({ affiliateId, linkId, file })` (`file`: `qr-png` | `qr-svg` | `story`), con `simulateLatency` y validados con `parseExact`. Lista: link principal primero ("Todos tus venues", sin `expiresAt`) y después los venues y eventos de `src/mocks/scopes.js`, con las mismas direcciones que Mi panel; orden de FR-008; cifras fijas calculadas desde el `id` (D11); `discount` ausente si el afiliado está en pausa o el link está vencido o pausado; `shareMessage` con el descuento solo si lo tiene (p. ej. "¿Vas al Vibra Liverpool Fest? Reservá tu estacionamiento en el Auditorio Nacional con 10% de descuento y llegá sin vueltas: skr.link/liverpool-vibra"); `attribution` para todos los afiliados. Liverpool tiene un evento `expiring`; "Listas largas" tiene uno `expired`, uno `paused`, uno sin descuento, uno `tracking`, nombres largos, un link cuyo QR falla y otro cuya historia responde `STORY_FAILED`. Errores: `SECTION_DISABLED` (403) si no comparte links o la sección está apagada; `NETWORK_ERROR` con `linksFail`; lista vacía con `noLinks`; `LINK_UNAVAILABLE` (410) en QR e historia de links vencidos o pausados y de afiliados en pausa; `NOT_FOUND` (404) con un link ajeno (FR-027, FR-029, FR-030, `contracts/api.md`)
- [X] T012 Crear `src/features/links/api/links.api.js` con `getAffiliateLinks(affiliateId)` y `getLinkFile({ affiliateId, linkId, file })`: con `VITE_USE_MOCKS` importa los mocks; si no, `apiClient` a `GET /affiliates/:id/links`, `GET /affiliates/:id/links/:linkId/qr?format=png|svg` y `GET /affiliates/:id/links/:linkId/story.png` con `responseType: 'blob'` (D6, `contracts/api.md`)
- [X] T013 Crear `src/features/links/hooks/useAffiliateLinks.js`: consulta `['affiliate-links', affiliateId]`; con `SECTION_DISABLED` invalida `['affiliate-access']` (la consulta de configuración que lee `AffiliateAccessGate`, con un comentario que lo explique) para que lleve a `/panel` (FR-001, FR-027, `contracts/api.md`)
- [X] T014 [P] Crear `src/features/links/components/NoLinks.jsx` con dos variantes: vacío, "Todavía no tenés links" y "Seeker te los asigna cuando empezás a compartir."; y sin resultados, "No encontramos links con «<texto>»." (o "No tenés links de este tipo." sin búsqueda) con el botón "Ver todos" (A2, A3, FR-011, FR-021)
- [X] T015 Crear `src/features/links/pages/LinksPage.jsx`: recibe la configuración con `useOutletContext`; título "Mis links" y "Copiá y compartí el link exacto de cada venue o evento. Cada venta queda registrada a tu nombre."; según la tabla "Qué se muestra" del plan: error sin datos con "No pudimos cargar tus links", "Revisá tu conexión y probá de nuevo." y "Reintentar"; indicador de carga; vacío con `NoLinks`. Todos los roles ven lo mismo (A4, FR-002, FR-003, FR-004, FR-021)
- [X] T016 Mostrar `LinksPage` en `/mis-links`: agregarla con `React.lazy` en `src/app/pages.js` y reemplazar el aviso provisional en `src/app/router.jsx` (`contracts/routes.md`)

**Punto de control**: "Sin links asignados" muestra el vacío; "Sin conexión", el error con "Reintentar"; "Sin links" y "Secciones apagadas" no ven la sección y `/mis-links` lleva a `/panel` (E21, E22).

---

## Fase 3: Historia 1 - Ver mis links (Prioridad: P1) 🎯 Primera entrega

**Objetivo**: una tarjeta por link con sus datos, su estado y sus cifras.

**Prueba independiente**: con Liverpool y "Listas largas", cada tarjeta muestra los datos de su link (E1 a E3, E20).

- [X] T017 [P] [US1] Crear `src/features/links/components/LinkStatusLabel.jsx`: "Sin vencimiento", "Vence <8 nov>", "Vence pronto · <8 nov>" en el color de aviso, "Vencido" y "Pausado", con las fechas según el país (A1, FR-005, FR-006)
- [X] T018 [US1] Crear `src/features/links/components/LinkCard.jsx` como el diseño 5357:25928: tipo ("Tu link principal", "Venue" o "Evento"), `LinkStatusLabel`, nombre, detalle ("<venue> · <fechas>" con `formatEventDates`, "Todos los eventos del venue" o "Todos tus venues"), el link sin `https://` en su recuadro, descuento ("<10%> off cliente" con `formatDiscount`, "Sin descuento" o, con el link vencido o pausado o el afiliado en pausa, "Ya no aplica descuento"), "Genera comisión" o "Solo seguimiento", y Clicks, Registros y Ventas con `formatCount`. Nombres y link largos pasan a otra línea sin cortarse; los botones quedan abajo (A1, FR-005, FR-006, FR-007, FR-022, FR-023, FR-028, FR-029)
- [X] T019 [US1] En `src/features/links/pages/LinksPage.jsx`, mostrar las tarjetas en el orden recibido, en 1 columna, 2 desde 768 px y 3 desde 1024 px, con el mismo alto por fila; y debajo de los filtros "Cifras desde que se creó cada link · actualizado hace 5 min" con `useNow` y `formatUpdatedAt` (A7, FR-007, FR-008, FR-024)

**Punto de control**: E1 a E3, E18 (estado y descuento) y E20; medir la primera carga con 4G normal (E27, SC-001).

---

## Fase 4: Historia 2 - Copiar y compartir un link (Prioridad: P1)

**Objetivo**: copiar, WhatsApp y el menú del dispositivo desde cada tarjeta.

**Prueba independiente**: copiar y pegar; compartir por WhatsApp y con el menú (E4 a E8).

- [X] T020 [US2] En `src/features/links/components/LinkCard.jsx`, agregar "Copiar" dentro del recuadro del link (con `CopyLabel`, sin cambiar de ancho), y "WhatsApp", "QR" (lugar para la fase 6) y "Más" en una fila que se reparte el ancho; todos de al menos 44 px de alto y de ancho, y con nombre accesible que dice de qué link es ("Copiar link de Vibra Liverpool Fest", "Compartir por WhatsApp…", "Más opciones para compartir…") (FR-012, FR-013, FR-014, FR-024, FR-025)
- [X] T021 [US2] En `src/features/links/pages/LinksPage.jsx`, conectar las tarjetas con `useCopyLink`: "Copiar" copia el link con clave `<id>-copy`; "Más" comparte con clave `<id>-more`; "WhatsApp" abre `https://wa.me/?text=<shareMessage codificado>` en una pestaña nueva con `noopener`. Una zona `role="status"` anuncia «¡Copiado!». Si no se puede copiar, la tarjeta muestra "No pudimos copiar el link. Seleccionalo y copialo a mano." con el link seleccionable (A9, D8, FR-012, FR-013, FR-014)

**Punto de control**: E4 a E8.

---

## Fase 5: Historia 3 - Encontrar un link (Prioridad: P2)

**Objetivo**: filtrar por tipo y buscar por nombre.

**Prueba independiente**: con "Listas largas", filtrar y buscar (E9, E10, E23).

- [X] T022 [P] [US3] Crear `src/features/links/hooks/useLinkFilters.js`: tipo (`all` | `venue` | `event`, empieza en `all`), búsqueda, cantidades por tipo (el link principal cuenta y aparece solo en `all`) y la lista filtrada; la búsqueda compara el nombre y el venue sin mayúsculas ni acentos (`normalize('NFD')` y sin `\p{Diacritic}`) y se combina con el tipo (D4, D5, FR-009, FR-010)
- [X] T023 [P] [US3] Crear `src/features/links/components/LinkFilters.jsx`: `SegmentedControl` con "Todos (N)", "Venues (N)" y "Eventos (N)", y un campo con nombre accesible y el texto de ayuda "Buscar lugar o evento". En el celular, a todo el ancho y el buscador debajo; desde 768 px en una fila si entran, con el buscador a la derecha (FR-009, FR-010, FR-024)
- [X] T024 [US3] En `src/features/links/pages/LinksPage.jsx`, usar `useLinkFilters` y `LinkFilters`; sin coincidencias, `NoLinks` de sin resultados, cuyo "Ver todos" vuelve a "Todos" y vacía la búsqueda (A3, FR-011)

**Punto de control**: E9, E10 y E23.

---

## Fase 6: Historia 4 - Descargar el QR de un link (Prioridad: P2)

**Objetivo**: descargar el QR en PNG o SVG desde cada tarjeta.

**Prueba independiente**: descargar ambos formatos y forzar la falla (E11, E12).

- [X] T025 [P] [US4] Crear `src/features/links/hooks/useDownloadLinkFile.js`: mutación que pide el archivo con `getLinkFile` y lo guarda con `saveFile` como `qr-<slug>.png`, `qr-<slug>.svg` o `historia-<slug>.png`; con `LINK_UNAVAILABLE` vuelve a consultar la lista para mostrar el estado nuevo (D6, FR-015, FR-016, FR-019, FR-020)
- [X] T026 [US4] Crear `src/features/links/components/QrMenu.jsx` y usarlo en `LinkCard.jsx`: "QR" (nombre accesible "Descargar QR de <nombre del link>") abre y cierra dos opciones, "Descargar PNG" y "Descargar SVG" (`aria-expanded`, se cierra con Escape, con un clic afuera o al elegir, y el foco vuelve a "QR"); mientras descarga, el botón lo indica. Si falla, la tarjeta muestra "No pudimos descargar el QR." con "Probá de nuevo." (texto, no botón: se reintenta con el mismo "QR"), o "Este link ya no está disponible para compartir." con `LINK_UNAVAILABLE` (A5, A6, FR-015, FR-016, FR-025)

**Punto de control**: E11 y E12.

---

## Fase 7: Historia 5 - Mensaje listo e historia para compartir (Prioridad: P2)

**Objetivo**: elegir un link, copiar su mensaje y descargar su historia.

**Prueba independiente**: links con y sin descuento, vencido y con historia que falla (E13 a E17).

- [X] T027 [US5] Crear `src/features/links/components/ShareMessagePanel.jsx` como el diseño: "Mensaje listo para compartir", "Elegí un link y te armamos el texto con tu descuento.", selector "Link" con opciones "<nombre> · <link corto>", el mensaje del link elegido, "Copiar mensaje" (con `CopyLabel`) y "Descargar historia (1080×1920)". Desde 1024 px, el selector a la izquierda y el mensaje con los botones a la derecha; antes, uno debajo del otro, y en el celular los botones a todo el ancho. Si falla la historia, "No pudimos generar la historia." con "Probá de nuevo." (texto: se reintenta con el mismo botón), o "Este link ya no está disponible para compartir." (A6, FR-017, FR-018, FR-019, FR-020, FR-024)
- [X] T028 [US5] En `src/features/links/pages/LinksPage.jsx`, agregar `ShareMessagePanel` debajo de las tarjetas: el link elegido empieza en el primero vigente (o el primero de la lista si no hay vigentes); "Copiar mensaje" copia `shareMessage` con clave `message-copy`; "Descargar historia" usa `useDownloadLinkFile` (FR-017, FR-018, FR-019)

**Punto de control**: E13 a E15 y E17.

---

## Fase 8: Historia 6 - Links vencidos, pausados y cuenta en pausa (Prioridad: P3)

**Objetivo**: no se comparte lo que ya no sirve, y la persona sabe por qué.

**Prueba independiente**: "Listas largas" (vencido y pausado) y "En pausa" (E16, E18, E19).

- [X] T029 [US6] En `src/features/links/components/LinkCard.jsx` y `src/features/links/components/QrMenu.jsx`, desactivar "Copiar", "WhatsApp", "Más" y "QR" con `aria-disabled` cuando el link está `expired` o `paused` o el afiliado está en pausa; los botones no actúan y las cifras se siguen viendo (FR-022, FR-023)
- [X] T030 [US6] En `src/features/links/components/ShareMessagePanel.jsx`, con un link vencido o pausado elegido, desactivar "Copiar mensaje" y "Descargar historia" y mostrar "Este link venció y ya no se puede compartir." o "Este link está pausado y no se puede compartir."; con el afiliado en pausa, desactivarlos siempre (A8, FR-020, FR-022)
- [X] T031 [US6] En `src/features/links/pages/LinksPage.jsx`, con el afiliado en pausa, mostrar `PausedNotice` con "Tus links no generan comisiones nuevas." entre el texto del título y los filtros (FR-022)

**Punto de control**: E16, E18 y E19.

---

## Fase 9: Cierre

**Objetivo**: accesibilidad, anchos, privacidad, velocidad y lo ya construido.

- [X] T032 Recorrer Mis links con teclado y lector de pantalla: foco visible y en el orden visual, nombre de cada botón con su link, «¡Copiado!» anunciado, menú de QR con Escape y foco de vuelta (FR-025, E24)
- [X] T033 Revisar 320, 375, 768, 1024 y 1440 px con "Listas largas" y Liverpool y comparar con el diseño 5357:25928: sin desplazamiento horizontal, 1, 2 y 3 columnas, botones de 44 px y barra inferior con "Links" marcada (FR-024, SC-005, E25)
- [X] T034 Revisar las respuestas simuladas de cada afiliado y el build de producción: nada de la regla de comisión ni de "Al vencer", sin datos con la sección apagada, y `npm run build` sin mocks ni afiliados simulados (FR-026, FR-027, SC-004, E26)
- [X] T035 Medir Mis links compilado con mocks, con 4G normal (8,1 Mb/s, 165 ms, sin caché): links en menos de 3 s, y filtrar y buscar en menos de 1 s (SC-001, SC-003, E27)
- [X] T036 Repetir de la spec 003 copiar, compartir, listas, aviso de pausa y navegación (E8 a E10, E21 a E24), y los escenarios E1 a E27 de esta guía
- [X] T037 Correr `npm run lint` y `npm run build`, revisar las puertas de calidad de la constitución y actualizar `MEMORY.md` con el estado de la feature 004

---

## Dependencias

```text
Fase 1 ─► Fase 2 ─► Historia 1 ─► Historia 2 ─┬─► Historia 3 ─┐
                                              ├─► Historia 4 ─┼─► Historia 6 ─► Cierre
                                              └─► Historia 5 ─┘
```

- **Historia 1**: solo necesita la base.
- **Historia 2**: agrega botones a la tarjeta de la historia 1.
- **Historias 3, 4 y 5**: independientes entre sí. La 4 y la 5 comparten `useDownloadLinkFile` (T025), que va primero.
- **Historia 6**: desactiva botones de las historias 2, 4 y 5.
- `LinksPage.jsx` lo tocan T015, T019, T021, T024, T028 y T031; `LinkCard.jsx`, T018, T020, T026 y T029: van una después de otra.

## Ejemplos de trabajo en paralelo

- **Fase 1**: T004 y T005 en paralelo con T001; T002 y T003 van después de T001, y T006 después de T002, porque tocan los mismos archivos de `dashboard`.
- **Fase 2**: T009, T010 y T014; después T011, T012 y T013.
- **Historia 1**: T017 en paralelo con el comienzo de T018.
- **Historia 3**: T022 y T023.
- **Historias 4 y 5**: T025 primero; después T026 y T027.

## Estrategia

1. **Primera entrega**: fases 1 a 3. Mis links muestra todos los links con sus datos.
2. **Segunda entrega**: historia 2. Ya se puede compartir.
3. **Tercera entrega**: historias 3, 4 y 5.
4. **Cierre**: historia 6 y fase 9.

## Fuera de estas tareas

- Generar QR e historias reales: lo hace el sistema de Seeker.
- Crear, editar o pausar links y configurar "Al vencer": admin de Seeker.
- Conexión con la API real y los pedidos de `contracts/api.md`: cuando cierre el backend.
- SC-002 y SC-006: se miden con personas y con el backend real.

## Fase 10: Convergencia

- [X] T038 Pedir aprobación y registrar como agregado A11 en `plan.md` el aviso "No pudimos copiar el mensaje. Seleccionalo y copialo a mano." de `src/features/links/pages/LinksPage.jsx` (variante de A9 para "Copiar mensaje"), o cambiarlo por el texto de A9 si no se aprueba, según FR-018 (unrequested)
- [X] T039 Pedir aprobación y registrar en A11 el texto de carga "QR…" del botón de `src/features/links/components/QrMenu.jsx`, o quitar `loadingLabel` si no se aprueba, según FR-015 (unrequested)
- [X] T040 Pedir aprobación y registrar en A11 el texto de carga "Procesando…" (el de `Button` por defecto) de "Descargar historia" en `src/features/links/components/ShareMessagePanel.jsx`, o definir otro, según FR-019 (unrequested)

## Fase 11: Conexión con el backend (2026-12-22)

**Objetivo**: usar el contrato real ([contracts/api.md](./contracts/api.md)) con sus nombres, con los mocks en la misma forma. Plan › "Conexión con el backend"; decisiones D12 a D15.

**Prueba independiente**: escenarios 1 a 28 con mocks y 29 a 31 contra el backend local o una API simulada.

- [X] T041 Reescribir `src/features/links/schemas/links.schema.js` con la forma de [data-model.md](./data-model.md) y actualizar sus `@typedef` (D12, FR-005 a FR-007, FR-026)
- [X] T042 [P] Crear `src/utils/normalize-text.js` (minúsculas, sin acentos) y `src/utils/link-destination.js` (nombre del link, con el del afiliado en el principal, y su detalle con una sola fecha) (FR-005, FR-010)
- [X] T043 Reescribir las respuestas de `src/features/links/mocks/links.mock.js` con `mockResponse` y `mockError`: ids numéricos, `can_download`, 403 `19028` y `19029`, 404 y 409 `19031`; en "Listas largas", direcciones largas, un evento cancelado, uno terminado sin vencimiento y un link vencido por fecha (depende de T041; FR-030)
- [X] T044 Reescribir `src/features/links/api/links.api.js` con las rutas del backend, `unwrap` y el esquema, también para los mocks (depende de T041 y T043; D12)
- [X] T045 En `src/features/links/hooks/`: `useAffiliateLinks.js` invalida la configuración ante 403 `19028` o `19029`; `useDownloadLinkFile.js` trata 409 y 404 como no disponible, 403 como acceso perdido y arma el nombre del archivo; `useLinkFilters.js` usa los nombres nuevos (depende de T042 y T044; D14, FR-001, FR-009, FR-010, FR-015, FR-016, FR-019, FR-020)
- [X] T046 [P] [US1] En `src/features/links/components/LinkCard.jsx` y `LinkStatusLabel.jsx`: nombres nuevos, `can_download`, "Evento cancelado" y link en un renglón (depende de T041 y T042; D13, D15, FR-005, FR-006, FR-022, FR-023, FR-029)
- [X] T047 [US5] En `src/features/links/pages/LinksPage.jsx`: nombres nuevos, hora de llegada de las cifras, motivo del evento cancelado (A12) y opciones del selector con nombre y detalle (A13) (depende de T045 y T046; FR-017, FR-018, FR-020)
- [X] T048 Quitar `amount` de `formatDiscount` en `src/utils/results-format.js`; buscar restos del contrato propuesto en `src/features/links/`; `npm run lint`, `npm run build` y revisar que el build no contenga mocks (depende de T047; D12)
- [X] T049 Con mocks, recorrer los escenarios 1 a 28 de `quickstart.md`, también a 320, 375, 768 y 1440 px, y confirmar que Mi panel sigue igual (depende de T048)
- [X] T050 Escenarios 29 a 31, solo con consultas; corregir el contrato si algo difiere y actualizar el estado de `spec.md` y `MEMORY.md` (depende de T049; SC-001, SC-006)
  - Avance (2026-12-22): la lista real de los afiliados 21 y 22 cumple el esquema y el QR en SVG lleva a su link; el 31 pasa con una API simulada. La pantalla la probó el usuario contra el backend (afiliado 21). Quedan sin probar el QR en PNG y la historia, que el Docker local no genera porque le falta `puppeteer` (T004 del backend). SC-001 sin medir con el backend desplegado.

**Orden**: T041 y T042 → T043 → T044 → T045 y T046 → T047 → T048 → T049 → T050.

## Fase 12: Link principal único (2026-12-22)

**Objetivo**: mostrar un solo "Tu link principal", el que indica el backend. Depende de T124 a T126 del backend. Se hace antes de cerrar T050.

- [X] T051 [US1] Sumar `is_main` a `src/features/links/schemas/links.schema.js` y a `src/features/links/mocks/links.mock.js`; en "Listas largas", un segundo link a la página del afiliado, vigente (FR-005, FR-008, FR-030)
- [X] T052 [US1] En `src/features/links/components/LinkCard.jsx`, "Tu link principal" solo con `is_main` y "Página del afiliado" en los demás links a la página del afiliado (depende de T051; FR-005)
- [X] T053 Sumar el caso a `quickstart.md`; `npm run lint`, `npm run build` y recorrer Mis links con mocks, y Mi panel y Mis links con la API simulada sin link principal (depende de T052; FR-005, FR-008, FR-009 y FR-005 de la spec 003)

## Fase 13: Historia en segundo plano (2026-12-22)

**Objetivo**: descargar la historia cuando el backend la genera en la cola (202 y aviso por Reverb). Plan › "Historia en segundo plano"; decisión D16. Depende de la Phase 27 del backend.

**Prueba independiente**: escenarios 33 a 38 de `quickstart.md`.

- [X] T054 Instalar `laravel-echo` y `pusher-js`; sumar `VITE_REVERB_APP_KEY` a `src/config/env.js` y `.env.example`, y `/app/` al proxy de `vite.config.js` (D16, FR-019)
- [X] T055 Crear `src/lib/realtime.js`: avisos del canal privado del usuario, con el permiso pedido por `apiClient` y las librerías descargadas al usarlas (depende de T054; D16, FR-019)
- [X] T056 [P] [US5] En `src/features/links/schemas/links.schema.js`, los avisos de la historia; en `src/features/links/api/links.api.js`, distinguir el 202 del archivo (FR-019, FR-020)
- [X] T057 [US5] En `src/features/links/hooks/useDownloadLinkFile.js`, esperar el aviso, descargar, y cortar al fallar, a los 2 minutos o al salir (depende de T055 y T056; FR-019, FR-020)
- [X] T058 [US5] "Preparando…" en `src/features/links/components/ShareMessagePanel.jsx` y el id del usuario en `src/features/links/pages/LinksPage.jsx` (depende de T057; A14, FR-019)
- [X] T059 `npm run lint`, `npm run build` y escenarios 33 a 38 con una API y un WebSocket simulados (depende de T058; FR-019, FR-020)
- [ ] T060 Escenarios 30 y 33 contra un backend con Reverb (develop), con su `VITE_REVERB_APP_KEY` (depende de T059; SC-006)

**Orden**: T054 → T055 y T056 → T057 → T058 → T059 → T060.
