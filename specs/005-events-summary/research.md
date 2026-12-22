# Investigación: Resumen de eventos

Decisiones técnicas del plan. Cada una dice qué se eligió, por qué y qué se descartó.

## D1. Una feature nueva, `events`

- **Decisión**: Resumen de eventos va en `src/features/events`, con su página en `/eventos`.
- **Por qué**: la constitución (IV) organiza el código por dominio, y la sección tiene sus propios datos, mocks y filtros. `/eventos` sigue la forma de `/panel` y `/mis-links`; el documento funcional la llama `/partners/eventos`.
- **Descartado**: ponerla dentro de `dashboard`. Comparten el formato de cifras (ya en `src/utils/`), nada más.

## D2. La configuración del afiliado suma `sections.events`

- **Decisión**: el esquema de la configuración (`affiliate-access.schema.js`) suma `sections.events: boolean`. Todos los afiliados simulados lo tienen en `true`, salvo "Secciones apagadas" y uno nuevo, "Eventos apagados".
- **Por qué**: FR-001. La navegación y `AffiliateAccessGate` deciden con la configuración, como con Mis links y Pagos; sin este dato no se puede ocultar la sección.
- **Descartado**: preguntar a la lista de eventos si responde 403 para decidir la navegación. Haría una consulta en cada pantalla y la sección aparecería un momento antes de ocultarse.
- **Atención**: cambia el contrato con la API (regla de `AGENTS.md`: se pregunta antes). Se suma a los pedidos al backend.

## D3. Navegación: en el encabezado, no en la barra inferior

- **Decisión**: `src/app/sections.js` suma Eventos entre Mis links y Ventas, con un campo nuevo, `isInBottomNav: false`. `CurrentNavigation` deja afuera de la barra inferior las secciones con ese campo en `false`.
- **Por qué**: FR-004 y su aclaración: la barra inferior sigue con 4 pestañas. Hoy toda sección habilitada aparece en las dos navegaciones.
- **Descartado**: una lista separada de secciones para el celular. Duplicaría el orden y las reglas de acceso.

## D4. Una consulta por combinación de filtros

- **Decisión**: `useAffiliateEvents` pide al servidor los eventos y los totales para el estado y el venue elegidos (`['affiliate-events', affiliateId, status, venueId]`), y conserva los datos anteriores mientras llegan los nuevos (`placeholderData: keepPreviousData`), como Mi panel.
- **Por qué**: los totales dependen de los filtros y el servidor es quien cuenta (FR-013 y FR-022). Mostrar los datos anteriores evita que la tabla parpadee al cambiar de filtro (SC-002).
- **Descartado**: pedir todo una vez y filtrar en el navegador. Obligaría a sumar los totales en la pantalla.

## D5. El servidor decide el estado, el orden y los 12 meses

*(Los filtros y los 12 meses cambiaron el 2026-12-22: ver D14.)*

- **Decisión**: cada evento llega con `status` (`upcoming`, `ongoing` o `finished`), ya filtrado y ordenado. El filtro "Próximos" pide `status=upcoming` y el servidor responde próximos y en curso, en el orden de FR-009; "Finalizados" trae solo los de los últimos 12 meses.
- **Por qué**: FR-009 y FR-013. "En curso" depende del día en la zona horaria del país del afiliado; calcularlo en el navegador podría no coincidir con el servidor.
- **Descartado**: calcular el estado con las fechas en el navegador.

## D6. Lo que la configuración oculta no llega

*(`includesServiceCharge` pasó a la configuración del afiliado el 2026-12-22: ver D17.)*

- **Decisión**: `value`, `commission` y `pendingCommission` faltan en la respuesta si la configuración no los permite (como `commissionMode` en Mi panel); `linkReservations` falta si el afiliado no comparte links o ve solo las ventas de sus links. La respuesta trae `includesServiceCharge` para armar la nota y "sin service charge".
- **Por qué**: FR-006, FR-008, FR-010 y FR-021. La pantalla muestra lo que llega; no decide con la configuración si una columna existe.
- **Descartado**: mandar todo y ocultarlo en la pantalla (lo prohíbe FR-021). Agregar `includesServiceCharge` a la configuración del afiliado: solo lo usa esta sección.

## D7. Elegir un evento lleva a Ventas

- **Decisión**: el nombre de cada evento es un enlace a `/ventas?evento=<id>` cuya zona de clic cubre toda la fila (o la tarjeta, en el celular). El nombre accesible es "Ver ventas de <evento>".
- **Por qué**: FR-015 pide mouse, dedo y teclado. Un enlace real se abre también en otra pestaña y se anuncia bien; una fila con `onClick` no.
- **Descartado**: hacer de la fila entera un elemento interactivo con `role="link"`.

## D8. Tabla desde 768 px y tarjetas debajo

- **Decisión**: la página arma las dos vistas con los mismos datos: tarjetas con `md:hidden` y la tabla con `max-md:hidden`. Lo oculto con `display: none` no lo leen los lectores de pantalla.
- **Por qué**: FR-018 y su aclaración. Con clases de Tailwind se cambia sin escuchar el ancho de la ventana.
- **Descartado**: elegir la vista con JavaScript según el ancho. Cambia de golpe al girar el celular y no hace falta.

## D9. Estacionamientos: nombres hasta 2, cantidad desde 3

- **Decisión**: cada evento trae `parkingLots` (los estacionamientos que el afiliado puede ver, con nombre). La pantalla muestra los nombres unidos con "y" si son 1 o 2, y "<n> estacionamientos" si son 3 o más.
- **Por qué**: FR-005. Contar elementos de una lista es formato, no un cálculo de cifras (FR-022).
- **Descartado**: que el servidor mande el texto armado. Quedaría el idioma y la regla en el backend.

## D10. Montos de un millón o más, abreviados como el diseño

- **Decisión**: en Eventos, los montos menores a un millón se muestran completos con `formatMoney` ("$602,000") y los de un millón o más, abreviados con dos decimales con el formato compacto del país (`Intl.NumberFormat` con `notation: 'compact'`), como "$1.68M" del diseño. El monto completo queda en el nombre accesible y al pasar el mouse (`title`). La función va en `src/utils/results-format.js` (`formatMoneyShort`), junto a `formatMoney`, aunque hoy solo la use Eventos: así todos los montos se formatean en un solo lugar (aprobado por el usuario el 2026-12-18). Mi panel no cambia.
- **Por qué**: lo eligió el usuario el 2026-12-18 para seguir el diseño. `Intl` da el sufijo y los separadores de cada país sin armarlos a mano.
- **Descartado**: montos completos en todo el portal (era la recomendación, para leer igual que Mi panel). Abreviar también Mi panel: no se pidió.

## D11. Mocks: el mismo catálogo que Mi panel y Mis links

- **Decisión**: `events.mock.js` arma los eventos con `src/mocks/scopes.js` (los mismos de Mi panel), con estacionamientos simulados por venue y cifras calculadas a partir del identificador. "Temporada Grande 2026", que no tiene fecha en el catálogo, se muestra en curso con un rango que la cubre. El límite de 12 meses de "Finalizados" lo aplica el mock, como lo hará el servidor; no se agrega un evento viejo al catálogo, porque aparecería también en Mi panel y en Mis links.
- **Por qué**: Constitución VI. Los nombres de los eventos tienen que coincidir con "Mis eventos" de Mi panel. Las cifras no intentan sumar lo de Mi panel (que muestra un período), como en Mis links (spec 004 D11).
- **Descartado**: un catálogo propio de eventos.

## D12. "Ver todos los eventos" en Mi panel

- **Decisión**: `LinkList` (de `dashboard`) suma una propiedad opcional para un enlace al pie de la lista. `DashboardPage` la usa en "Mis eventos" con "Ver todos los eventos" → `/eventos` si `access.sections.events`. "Todos los links" sigue en el encabezado de la lista.
- **Por qué**: FR-004. Al pie no compite con "Todos los links" en el encabezado, que ya ocupa el ancho en 320 px. Mide 44 px de alto en el celular, como "Todos los links".
- **Descartado**: reemplazar "Todos los links" en "Mis eventos" (cambiaría la spec 003) o ponerlo en el título.

## D13. Ventas recibe el evento en la dirección

*(Ventas ya existe, con datos simulados: ver D19.)*

- **Decisión**: hasta que exista Ventas (4.4), `/ventas?evento=<id>` muestra el aviso provisional de la spec 003. No se hace nada más con el parámetro.
- **Por qué**: supuesto de la spec. Filtrar las ventas es parte de la spec de Ventas, que leerá `evento`.
- **Descartado**: guardar el evento elegido en un estado global. La dirección ya lo lleva y sobrevive a recargar.

## D14. Los nombres y la forma del backend (2026-12-22)

- **Decisión**: el esquema usa los nombres del backend (`when`, `past`, `parkings`, `sales`, `link_sales`, `summary.counts`, `pagination`), sin traducirlos. Los mocks devuelven la misma respuesta (`{ status, data, codigo }`). "Próximos" es `when=upcoming`, solo los que no empezaron; "Finalizados", `when=past`, sin límite.
- **Por qué**: es lo que se hizo en las specs 001 a 004; una capa de traducción habría que mantenerla en cada cambio.
- **Descartado**: adaptar la respuesta a los nombres propuestos.

## D15. Una sola fecha por evento

- **Decisión**: se muestra el día de `date` con `formatDateRange` (inicio y fin iguales). `parking_stay` no se usa y el esquema lo descarta.
- **Por qué**: FR-005. En los datos reales, 257 de 402 eventos cierran el estacionamiento después de medianoche: como rango parecerían de dos días.
- **Descartado**: rango con `parking_stay`; mostrar también la hora, que no está en el diseño.

## D16. Los venues del filtro salen del alcance

- **Decisión**: `useEventVenues` pide `GET /alcance` y toma solo los venues (`['event-venues', affiliateId]`). Si falla, el filtro ofrece solo "Todos mis venues" y "Reintentar" lo vuelve a pedir, como Mi panel y Ventas. Un 404 por un venue que salió del alcance vuelve a pedirlos, y el filtro pasa a "Todos mis venues".
- **Por qué**: `eventos` no trae los venues. Ventas ya pide el alcance con su propia `api/`, y la Constitución (IV) no deja importar de otra feature.
- **Descartado**: mover el alcance de Mi panel, Ventas y Eventos a un lugar común: Ventas todavía usa otra forma; conviene verlo cuando se conecte. Armar la lista con los venues de los eventos visibles: con páginas quedaría incompleta.

## D17. Qué incluyen los montos sale de la configuración

- **Decisión**: `with_service_charge` y `with_extras` llegan en la configuración del afiliado (`me`), no con los eventos. `event-format.js` arma la nota.
- **Por qué**: FR-010. Es una regla del afiliado, no de la lista, y Ventas también la necesita.
- **Descartado**: mandarla en cada respuesta de eventos (D6 original).

## D18. Páginas

- **Decisión**: `Pagination` de `src/components/`, con `current_page`, `per_page` y `total` del backend. La página va en la consulta y vuelve a 1 al cambiar un filtro. Al cambiar de página, la lista sube a la vista y el foco va a su título, como Ventas (spec 006, D13). Si la página ya no existe, vuelve a la primera.
- **Por qué**: FR-024. El componente ya lo usan Ventas y Pagos.
- **Descartado**: "Ver más" o desplazamiento infinito: el usuario eligió páginas.

## D19. Ir a Ventas mientras use datos simulados

- **Decisión**: Eventos manda el id numérico del backend en `/ventas?evento=<id>`. Los mocks de Ventas usaban ids de texto; pasan a usar la posición en el catálogo ("1", "2"), los mismos que Mi panel y Eventos.
- **Por qué**: FR-015. Sin eso, con mocks, Ventas no reconoce el evento y muestra todas las reservas.
- **Descartado**: conectar Ventas en esta feature.
