# Investigación: Mi panel

**Fecha**: 2026-12-17 | **Plan**: [plan.md](./plan.md)

## D1. Configuración del afiliado

- **Decisión**: una consulta aparte, `AffiliateAccess`, en la feature `auth`. `AffiliateAccessGate`, en `src/app/`, la carga antes de mostrar una sección y la pasa con el contexto de `Outlet`. La navegación usa la misma consulta en caché.
- **Motivo**: la necesitan la navegación, el panel y las secciones futuras, y una feature no puede importar de otra. `src/app/` ya cumple ese papel con `CurrentAccountMenu`. El backend la ofrece junto con la sesión (`me`).
- **Cambios con la sesión abierta**: se vuelve a consultar al regresar a la pestaña si pasó más de 1 minuto. Si responde que la persona ya no pertenece al afiliado, se actualiza la persona y `ProtectedRoute` aplica sus reglas.
- **Alternativas**: pedirla desde el panel, que obligaría a repetirla en cada feature; guardarla en Zustand, que duplicaría datos del servidor (principio V).

- **Velocidad**: persona, configuración y panel serían tres esperas seguidas. Si ya hay un afiliado guardado, `ProtectedRoute` pide la configuración a la vez que la persona, y también adelanta la descarga de la página. La spec 002 ya usaba 2,5 s de los 3 s.

## D2. Una sola operación para el panel, leída de dos formas

- **Decisión**: `useDashboard` consulta el panel con los filtros iniciales (**resumen**) y con los elegidos (**resultados**). Del resumen salen el saludo, el link principal, los pagos y si alguna vez vendió; de los resultados, los indicadores, el gráfico y las listas. Con los filtros iniciales las dos son la misma consulta y se hace un solo pedido.
- **Motivo**: el backend responde todo junto. Así, si falla un filtro, el link y los pagos no desaparecen, y los pagos no dependen de los filtros (FR-012).
- **Alternativas**: pedir al backend dos operaciones, que cambia un contrato ya definido; leer todo de la última respuesta, que pierde el link cuando falla un filtro.

## D3. Cambio de filtros

- **Decisión**: los filtros forman parte de la clave de la consulta y se usa `placeholderData: keepPreviousData`. La página lleva el afiliado como `key`.
- **Motivo**: TanStack Query muestra siempre la respuesta de los filtros actuales, aunque otra llegue después, y mantiene las cifras anteriores mientras tanto. Con `key`, cambiar de afiliado reinicia los filtros y descarta los datos anteriores.
- **Si falla una actualización** con los mismos filtros, por ejemplo al volver a la pestaña, se conservan las cifras. El error solo se muestra si no hay cifras para los filtros elegidos.
- **"Semanal / Mensual"**: pide el panel de nuevo, porque el backend agrupa. Solo cambia el gráfico; las demás cifras llegan iguales.
- **Filtros fuera de la dirección**: la spec dice que no se recuerdan al salir. Por eso no van en la URL.

## D4. Gráfico

- **Decisión**: SVG propio, sin librería. Cada período es un botón con sus dos barras y un nombre accesible con los valores. Se entra con una sola parada de tabulación y se recorre con las flechas. El activo muestra sus valores en una línea (A2).
- **Motivo**: son barras simples, y una librería agrega peso y requiere enmendar la constitución. El alto se da con atributos SVG, como la barra de la spec 002, sin estilos en línea.
- **Muchos períodos**: las columnas se reparten el ancho. Con 53 semanas en 320 px quedan unos 5 px por semana: las barras se tocan y el detalle se lee con la línea de valores. Las etiquetas se espacian para mostrar 8 como máximo.
- **Áreas táctiles**: con muchas semanas son angostas. Las flechas y "Mensual" son la alternativa.
- **Etiquetas**: semana ISO ("S34") y mes corto ("Ago"), según la fecha de inicio que entrega la API.
- **Alternativas**: Recharts o Chart.js (dependencia nueva); desplazamiento dentro del gráfico, que oculta parte del período.

## D5. Fechas del período

- **Decisión**: la pantalla calcula el inicio y el fin de "Esta semana" (desde el lunes) y "Este mes" (desde el día 1) hasta hoy, en la zona horaria del país del afiliado: `America/Mexico_City` o `America/Argentina/Buenos_Aires`. Envía las fechas y también el tipo de período.
- **Motivo**: el backend filtra por fechas. El tipo le hace falta para la variación: en la semana compara con los mismos días de la pasada y en "Personalizado", con los días justo anteriores. Con las fechas solas no puede distinguirlo.
- **Límite**: México tiene varias zonas horarias. Cerca de la medianoche, el día puede no coincidir con el de la persona. Se pregunta al backend cuál usa.
- **12 meses**: el inicio no puede ser anterior al mismo día del año pasado.

## D6. Copiar y compartir

- **Decisión**: `navigator.clipboard` y `navigator.share`. `useCopyLink` guarda cuál se copió último, durante 2 segundos, y hay una sola zona que lo anuncia a lectores de pantalla.
- **Compartir**: si el menú no existe, se copia y «¡Copiado!» aparece en "Compartir", que es el botón usado. Cerrar el menú (`AbortError`) no es un error.
- **Sin permiso o sin HTTPS**: se muestra el aviso A6. El link está a la vista en la tarjeta principal; en las listas, el aviso incluye la dirección para poder seleccionarla.
- **Alternativas**: `document.execCommand('copy')`, que está obsoleto.

## D7. Datos simulados

- **Decisión**: `src/mocks/affiliates.js` define los afiliados y su configuración; lo leen los mocks de `auth` y de `dashboard`. Una cuenta nueva, `panel@seeker.test`, pertenece a todos los casos y se cambia de uno a otro con el menú.
- **Motivo**: los dos mocks deben coincidir: si la configuración oculta el valor, el panel no lo envía. El principio VI admite catálogos compartidos en esa carpeta.
- **Cifras**: salen de una serie diaria por venue y evento, siempre igual para la misma fecha. Los indicadores, el gráfico y las listas suman lo mismo con cualquier filtro. No repiten las del diseño, que no coinciden entre sí.

## D8. Código compartido

- **Decisión**: se reutiliza `src/utils/results-format.js` y `useNow` pasa a `src/hooks/`. El cálculo de fechas va en `src/utils/period.js`: no es un componente y Ventas lo va a necesitar. `SegmentedControl` y `MainNavigation` van en `src/components/`. `useCopyLink` queda en `dashboard` hasta que lo necesite Mis links.
- **Motivo**: principio IV; se comparte cuando hay un segundo uso real.

## D9. Navegación

- **Decisión**: dos listas de enlaces, una para cada ancho; Tailwind oculta la que no corresponde (`hidden`), también para lectores de pantalla. La barra inferior es `sticky`, dentro del flujo de la página.
- **Motivo**: al estar en el flujo, no tapa contenido (FR-024) ni necesita márgenes de compensación.
- **Ventas siempre habilitada**: el backend no tiene un interruptor para esa sección; solo para links, eventos, pagos y detalle por reserva.
- **Sección apagada por dirección directa**: lleva a `/panel`. El permiso real lo valida la API.

## D10. Nombres del backend (2026-12-22)

- **Decisión**: esquemas, mocks, hooks y componentes usan los nombres del backend (`main_link`, `link_sales_this_month`, `to_collect`…), sin una capa que los traduzca, como la D12 de la spec 002. Los filtros son estado de la página, no datos del backend: conservan `dateFrom`, `venueId`, etc., que comparten con `CustomRangeForm` y `period.js`, y `api/` los pasa a parámetros.
- **Ids**: números, como los entrega el backend. El `<select>` trabaja con texto; la conversión se hace en `useDashboardFilters`, en un solo lugar.
- **Sin dato**: el backend manda `null` cuando no hay dato y omite lo que la configuración oculta. `value` y `commission` son opcionales; las variaciones, el porcentaje de registros, el ticket, `payments` y `main_link` admiten `null`.
- **Alternativas**: traducir a los nombres anteriores en `api/`: menos cambios hoy, pero dos nombres para cada dato.

## D11. "Actualizado hace…" (2026-12-22)

- **Decisión**: se cuenta desde que llegaron las cifras (`dataUpdatedAt` de TanStack Query), no desde `updated_at`. Mismo motivo que la D11 de la spec 002: la hora llega sin zona horaria. El backend calcula las cifras en cada pedido, así que las dos coinciden salvo la demora de la red. Desde el 2026-12-22 `updated_at` es hasta cuándo están al día los clicks: sin acortador, la hora del pedido, así que nada cambia. Cuando haya acortador, revisar si la pantalla debe mostrar esa hora.
- **Efecto**: `updated_at` no se usa y el esquema no lo incluye.
- **Al cambiar un filtro**: mientras se ven las cifras anteriores dice "Actualizando…", así que no hace falta la hora de los datos anteriores.

## D12. Mes y año de los pagos (2026-12-22)

- **Decisión**: el mes de "A cobrar" sale de `collect_month` y `sales_month`; en `null`, "A cobrar" sin mes. El año de "Cobrado en <año>" es el actual en el país del afiliado (`getToday`), porque el backend no lo manda.
- **Límite**: `sales_month` es el mes de confirmación. El texto "Comisión de tus ventas confirmadas de octubre" sigue siendo correcto.

## D13. Errores (2026-12-22)

- **Decisión**: por estado HTTP y `codigo`, como en las specs 001 y 002. 404: venue o evento fuera del alcance, se vuelve a pedir el alcance y el filtro pasa a "todos". 403 `19028`: la persona perdió el acceso; `useDashboard` invalida la configuración (`affiliate-access`) y `AffiliateAccessGate` aplica lo que ya hace.
- **Motivo del 403**: sin esto, el panel mostraría "No pudimos cargar tu panel" hasta que la configuración se vuelva a consultar sola.
- **Alternativas**: resolverlo en `api-client` para todas las secciones. Conviene cuando se conecte la segunda; hoy sería generalizar con un solo uso.

## D14. Mocks con la forma del backend (2026-12-22)

- **Decisión**: el mock arma ids numéricos a partir de la posición en `SCOPES`, sin cambiar ese catálogo, que usan otras cuatro secciones con ids de texto. "Temporada Grande 2026", que en el catálogo no tiene fecha, recibe una en este mock.
- **"A cobrar"**: con `settlementFrequency` `month` (o sin ella), lo confirmado el mes anterior y los dos meses; con `fortnight` o `event`, el total confirmado y los meses en `null`.
- **Motivo**: los mocks se borran cuando todo el portal esté conectado; hasta entonces cada sección cambia por separado.
