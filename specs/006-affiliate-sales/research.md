# Investigación: Ventas

Decisiones técnicas tomadas para el plan. No quedan puntos por aclarar.

## D1. Feature `sales` en `/ventas`

- **Decisión**: feature nueva `src/features/sales`, en la ruta `/ventas` que ya existe con el aviso provisional. El evento elegido llega como `/ventas?evento=<id>`, como ya lo arma Resumen de eventos.
- **Motivo**: sigue `/panel`, `/mis-links` y `/eventos`; el documento funcional la llama `/partners/ventas`.
- **Alternativas**: `/partners/ventas` (ninguna otra sección usa ese prefijo).

## D2. «Detalle por reserva» en la configuración: `sections.sales`

- **Decisión**: la configuración del afiliado (`GET /affiliates/:id/access`) suma `sections.sales`, verdadero si Seeker activó «Detalle por reserva». Ventas se habilita con ese dato.
- **Motivo**: FR-001 y la aclaración de la spec: el dato llega en la configuración. Sigue `sections.links`, `sections.payments` y `sections.events`.
- **Cambio de contrato**: sí; se pide aprobación (regla de `AGENTS.md`).
- **Alternativas**: deducirlo de un 403 de la lista (Ventas aparecería en la navegación y fallaría al entrar).

## D3. Navegación y Resumen de eventos sin «Detalle por reserva»

- **Decisión**: la entrada de Ventas en `src/app/sections.js` pasa a `isEnabled: (access) => access.sections.sales`. `AffiliateAccessGate` ya lleva a `/panel` una sección apagada, también escribiendo la dirección, y la barra inferior ya muestra solo las habilitadas. En Eventos, sin `sections.sales`, el nombre del evento es texto (no `EventLink`) y la nota al pie omite "Clic en un evento → Ventas filtradas por ese evento.".
- **Motivo**: FR-001 y FR-002. Eventos ya recibe la configuración por el contexto de `Outlet`: no importa nada de `sales`.
- **Alternativas**: dejar el enlace y que Ventas lleve a Mi panel (un clic que no lleva a donde dice).

## D4. Una consulta por filtros y página

- **Decisión**: `useAffiliateSales` con la clave `['affiliate-sales', affiliateId, filtros, página]` y `placeholderData: keepPreviousData`. Si falla un cambio, se conservan los últimos datos recibidos y el error reemplaza la lista, como en Eventos (mismo patrón de `lastData`).
- **Motivo**: FR-014, FR-016 y la Historia 5 (escenario 4). Los totales dependen de los filtros, no de la página, pero llegan en la misma respuesta para no hacer dos pedidos por cambio.
- **Alternativas**: totales en otra consulta sin la página (dos pedidos en cada cambio de filtro; un pedido menos al cambiar de página).

## D5. El servidor filtra, ordena, pagina y suma

- **Decisión**: la lista llega ya filtrada, de la más nueva a la más vieja, en páginas de 50, con el total de filas y los totales de los filtros. La página pide `page` (desde 1); el tamaño lo fija el servidor y viene en la respuesta.
- **Motivo**: miles de reservas por mes (FR-017) y la regla del proyecto: las cifras las calcula la API.
- **Alternativas**: traer todo y paginar en el navegador (descarga pesada y datos que no se ven).

## D6. Venues y eventos de los filtros: consulta propia a `/scope`

- **Decisión**: `sales/api` pide `GET /affiliates/:id/scope`, la misma operación de Mi panel, con su propia clave (`['sales-scope', affiliateId]`) y su propio esquema. El mock usa `src/mocks/scopes.js`, como el de Mi panel.
- **Motivo**: la Constitución IV no deja importar el hook de Mi panel, y la V pide que cada consulta viva en los hooks de su feature. La operación ya existe: no cambia el contrato.
- **Alternativas**: sumar venues y eventos a cada respuesta de ventas, como Eventos con sus venues (se repetirían en cada página); mover el hook a `src/` (la Constitución V lo pide dentro de una feature).

## D7. Lo que pasa a `src/` porque lo usan dos features

- **Decisión**:
  - `CustomRangeForm` (fechas de "Personalizado") de `dashboard/components` a `src/components/`, y `createCustomRangeSchema` con su `@typedef CustomRange` de `dashboard/schemas` a `src/utils/period.js`, donde ya están las reglas de fechas.
  - `ShortMoney` ("$1.68M" con el monto completo para lectores) de `events/components` a `src/components/`.
  - Mi panel y Eventos pasan a importarlos desde `src/`. Ninguno cambia lo que se ve.
- **Motivo**: Constitución IV (recurso usado por 2 o más features).
- **Alternativas**: copiarlos en `sales` (dos versiones de las mismas reglas).

## D8. Descarga del CSV

- **Decisión**: el archivo lo arma el servidor (`GET /affiliates/:id/sales/export.csv` con los mismos filtros, sin página). La página lo pide con el `apiClient` como archivo y lo guarda con `saveFile` (`src/utils/download-file.js`), con el nombre `ventas-<afiliado>-<desde>-<hasta>.csv`. Es una mutación de TanStack Query (`useDownloadSales`), como las descargas de Mis links: mientras se prepara, el botón dice "Preparando…" y no se puede volver a tocar; si falla, aparece un aviso con "Reintentar".
- **Motivo**: FR-020 y SC-005. El servidor ya aplica las reglas de visibilidad; armarlo en el navegador obligaría a bajar todas las páginas.
- **Contenido**: las columnas visibles para el afiliado, en el mismo orden, con montos como números sin formato y fechas AAAA-MM-DD HH:MM en la hora del país; UTF-8 con BOM para que Excel lea los acentos. Se pide al backend; el mock lo imita.
- **Alternativas**: armar el CSV en el navegador con todas las páginas (lento con miles de filas y con riesgo de mostrar más de lo permitido).

## D9. Tabla, tarjetas y filtros en el celular

- **Decisión**: desde 768 px, la fila de cinco filtros y la tabla del diseño; debajo, el período a la vista, un botón "Filtros (n)" con `aria-expanded` que despliega los demás, y una tarjeta por reserva. El período es un selector ("Esta semana", "Este mes", "Personalizado"), como en el diseño; "Personalizado" muestra las fechas debajo de la fila.
- **Motivo**: FR-013, FR-023 y las aclaraciones de la spec. Igual que Eventos (spec 005 D8).
- **Alternativas**: el control segmentado de Mi panel para el período (el diseño de Ventas muestra un selector).

## D10. Fecha y hora de cada reserva

- **Decisión**: la API entrega la fecha y hora con zona (ISO 8601). Se muestra en la zona del país del afiliado ("20 oct 14:02"), con el año si no es el actual ("20 oct 2025 14:02"). La función va en `sales/utils/sale-format.js`, porque solo la usa Ventas, y reutiliza las zonas de `src/utils/period.js`.
- **Motivo**: casos límite de la spec (cruce de año y hora del país).
- **Alternativas**: recibir la fecha ya escrita (no se puede adaptar al formato de cada país).

## D11. Mocks

- **Decisión**: `sales/mocks/sales.mock.js` genera reservas deterministas por afiliado a partir de `src/mocks/scopes.js` (mismos venues y eventos que Mi panel y Eventos), con números de reserva, clientes ya enmascarados ("J*** M."), orígenes, estados y comisiones. Filtra, pagina y suma como lo haría el servidor y valida cada respuesta con `parseExact`. El CSV simulado se arma desde las mismas reservas.
- **Configuración simulada**: `sections.sales` en todos los afiliados de prueba, salvo "Secciones apagadas" y el nuevo "Sin detalle por reserva". Afiliados nuevos: "Sin detalle por reserva", "Comisión solo por sus ventas" (las ventas del evento con $0.00) y "Falla la descarga". "Sin conexión" también falla en Ventas.
- **Motivo**: Constitución VI y FR-025.

## D12. Evento de la dirección

- **Decisión**: al abrir con `?evento=<id>`, los filtros iniciales son ese evento, su venue y "Personalizado" con los últimos 12 meses (desde hoy menos 12 meses hasta hoy). Después la dirección vuelve a `/ventas` (sin agregar un paso al historial), para que recargar no vuelva a aplicar el evento. Un evento que no está en el alcance se ignora.
- **Motivo**: FR-015, Historia 4 y casos límite.
- **Alternativas**: guardar todos los filtros en la dirección (no se pidió; los filtros no se recuerdan, FR-014).

## D13. Páginas

- **Decisión**: "Anterior" y "Siguiente" debajo de la tabla, con "Mostrando 1–50 de 3,425" anunciado a lectores de pantalla. Al cambiar de página, el foco va al título de la tabla y la página sube hasta el comienzo de la lista. Cambiar un filtro vuelve a la página 1.
- **Motivo**: FR-017 y FR-024.
- **Alternativas**: números de página (no se pidió; con miles de filas no aporta).

## D14. Los nombres y la forma del backend (2026-12-22)

- **Decisión**: el esquema usa los nombres del backend sin traducirlos, como en las specs 001 a 005. La página se pide con `per_page=50`. Los mocks devuelven `{ status, data, codigo }`.
- **Descartado**: adaptar la respuesta a los nombres propuestos.

## D15. "Todas las fechas"

*(Reemplaza los 12 meses de D12.)*

- **Decisión**: con `?evento=<id>`, el período es `all`: no se envían `date_from` ni `date_to`. La opción aparece solo con un evento elegido; al quitar el evento, el período vuelve a "Este mes". "Personalizado" sigue con un máximo de 12 meses.
- **Por qué**: FR-013 y FR-015. Sin evento, "Todas las fechas" sumaría toda la historia del afiliado, que nadie pidió.

## D16. Venues y eventos de los filtros

- **Decisión**: los venues salen de `alcance`; los eventos, de `ventas/eventos`, con el `event_id` de la dirección para que ese evento esté aunque no tenga reservas. Si falla una de las dos, ese filtro solo ofrece "todos".
- **Por qué**: `alcance` trae solo los eventos que no terminaron.

## D17. CSV preparado aparte

- **Decisión**: si `ventas/exportar` responde 202, el hook consulta `exportaciones/{id}` cada 3 segundos hasta `completed` y baja el archivo; con `failed` o `expired`, o si pasan 5 minutos, muestra el error de A8. Al salir de Ventas deja de consultar.
- **Por qué**: FR-020, sin instalar una librería de tiempo real.
- **Descartado**: escuchar Reverb (dependencia nueva) y esperar una sola respuesta larga.

## D18. Errores, hora y foco

- **Decisión**: 403 con `codigo` 19028 o 19029 vuelve a consultar la configuración; 404 (venue o evento que ya no ve) vuelve a pedir los filtros; "Actualizado hace…" usa la hora en que llegaron las cifras. El foco y los avisos de "sin reservas" siguen las correcciones de Eventos (spec 005, T047 a T049).
- **Fecha**: `date` llega sin zona, en hora de Argentina, y se muestra como llega. Para México falta que el backend use la hora del país.
