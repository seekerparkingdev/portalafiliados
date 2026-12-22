# Especificación: Resumen de eventos

**Rama**: `005-events-summary`

**Creada**: 2026-12-18

**Estado**: Conectada al backend real el 2026-12-22 (sus Phases 22 y 23); probada con sesión iniciada

**Pedido original**: "Resumen de eventos (pantalla 4.7, ruta /partners/eventos): el afiliado consulta el rendimiento de los eventos en los que participa. Es una sección opcional que Seeker habilita o deshabilita al configurar el portal del afiliado (paso 4 del alta); si está desactivada, no aparece en la navegación y el sistema la rechaza (403). Muestra solo los eventos del alcance del afiliado, con el recorte por estacionamiento, evento o tipo de vehículo; si no hay eventos próximos, muestra el estado vacío. Por evento: fecha, venue, cantidad de reservas y valor generado; los montos siguen las reglas de visualización (por defecto sin service charge y sin extras, seguros, traslados u otros cargos). Según la configuración, incluye todas las ventas del alcance o solo las de sus links. Nunca expone porcentajes, fórmulas ni bases de la comisión, el service charge por reserva ni datos personales de clientes. Clic en un evento abre Ventas (/partners/ventas) filtrada por ese evento. Desde Mi panel se puede filtrar por evento y copiar el link de cada uno."

## Referencias de diseño

Archivo de Figma "Seeker Side Proyects + Ajustes", página "Seeker Parking V.2 - Afiliados_V2".

| Pantalla | Nodo | Estado del diseño |
|----------|------|-------------------|
| 4.7 Resumen de eventos | [6047:10195](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=6047-10195) | Escritorio, filtro "Próximos" elegido, 4 eventos |
| Nota de flujo de 4.7 | 6075:2259 | Texto: eventos por estado (próximos, en curso, finalizados), reservas, valor y comisión; «Por confirmar»; clic → 4.4 filtrado |
| Versión para celular, carga, error, vacío y sin resultados | (no existe) | Se definen en esta feature |

**Lo que muestra el diseño**: título "Resumen de eventos" y "Los eventos donde participás y cómo le está yendo a cada uno."; filtros "Próximos", "En curso" y "Finalizados" y "Venue" ("Todos mis venues"); cuatro totales ("Eventos donde participás" con "<n> próximos", "Reservas" con "<n> vía tus links", "Valor de las reservas" con "sin service charge", y "Tu comisión" destacada con "<monto> por confirmar"); una tabla con Evento, Fecha, "Venue · estacionamientos", "Reservas (vía tu link)", Valor, "Tu comisión" y Estado ("Próximo" o "En curso"); y la nota "Solo aparecen eventos de tu alcance. Los montos no incluyen service charge, extras ni seguros. Clic en un evento → Ventas filtradas por ese evento.".

**Diferencias con el pedido**: el pedido nombra fecha, venue, reservas y valor; el diseño y su nota agregan la comisión por evento, los totales, el filtro por estado y por venue, y las reservas que llegaron por los links del afiliado. Esta spec sigue el diseño.

## Aclaraciones

### Sesión 2026-12-18

- P: ¿Qué muestra el filtro "Próximos", si el diseño lo muestra elegido con un evento "En curso" entre las filas? → R: los próximos y los en curso, es decir, lo que todavía no terminó; "En curso" muestra solo los que ocurren ese día y "Finalizados", los terminados (FR-013). *(Reemplazada el 2026-12-22.)*
- P: ¿Cómo se llega a Eventos en el celular, si la barra inferior tiene 4 pestañas y no hay diseño? → R: desde Mi panel: "Mis eventos" suma el enlace "Ver todos los eventos", en celular y escritorio, si la sección está habilitada; la barra inferior no cambia (FR-004).
- P: ¿Eventos muestra siempre el valor, como dice el documento funcional, o sigue la configuración como Mi panel? → R: igual que Mi panel: el valor salvo con "Solo comisión" y la comisión salvo con "No ver comisión"; lo oculto no llega al navegador (FR-008).
- P: ¿Cómo se muestra cada evento en el celular, si la tabla tiene 7 columnas? → R: debajo de 768 px, una tarjeta por evento con todos sus datos; desde 768 px, la tabla del diseño (FR-018).
- P: ¿Hasta cuándo hacia atrás muestra "Finalizados"? → R: los últimos 12 meses, como el rango máximo de Mi panel; los anteriores se consultan en Ventas (FR-013). *(Reemplazada el 2026-12-22.)*
- P: ¿Qué muestra "Venue · estacionamientos"? → R: los nombres si son 1 o 2 estacionamientos visibles y la cantidad si son 3 o más (FR-005).
- P: Con "Próximos" elegido, ¿dónde van los eventos en curso? → R: como el diseño: después de los próximos (FR-009). *(Reemplazada el 2026-12-22.)*

### Sesión 2026-12-22

Decisiones para conectar la pantalla con el backend real.

- P: ¿Qué muestra "Próximos"? → R: solo los que no empezaron; cada evento está en un solo filtro. "<n> próximos" tampoco cuenta los que están en curso. Se aparta del diseño, que muestra uno en curso dentro de "Próximos" (FR-009, FR-011, FR-013).
- P: ¿Cuándo un evento está "En curso"? → R: desde que empieza hasta que cierra su estacionamiento; lo decide el sistema de Seeker. Sin horario de cierre cargado, pasa de "Próximo" a "Finalizado" (FR-013).
- P: ¿Hasta cuándo hacia atrás muestra "Finalizados"? → R: todos, sin límite (FR-013).
- P: ¿Cómo se recorre una lista larga? → R: en páginas de 25, con las mismas reglas y textos que Ventas: "Mostrando 1–25 de 400", "Anterior" y "Siguiente"; cambiar un filtro vuelve a la primera. No está en el diseño (FR-024).
- P: ¿Qué cuentan los totales? → R: reservas, valor, comisión y por confirmar siguen el estado y el venue elegidos, y cuentan todas las páginas; "Eventos donde participás" y sus próximos cuentan todos los estados del venue (FR-013).
- P: ¿Se muestran las reservas que llegaron por sus links? → R: sí, como el diseño; las suma el sistema de Seeker (FR-006, FR-011).
- P: ¿Aparecen los eventos sin ningún estacionamiento suyo? → R: sí, con "0 estacionamientos", y cuentan en los totales (FR-005).
- P: ¿Cómo se sabe si los montos incluyen service charge o extras? → R: lo dice la configuración del afiliado, un sí o un no para cada uno. La nota nombra como excluido solo lo que de verdad queda afuera (FR-010).
- P: ¿A qué se refiere la nota al pie? → R: solo al valor de las reservas, porque la comisión sigue su propia regla: "El valor de las reservas no incluye service charge, extras ni seguros.". Quien ve solo su comisión no ve esa frase (FR-010).
- P: ¿Qué fecha se muestra? → R: el día en que empieza. El sistema de Seeker tiene una sola fecha por evento y el horario de su estacionamiento, que suele cerrar después de medianoche: mostrarlo como rango haría parecer de dos días a un evento de una noche. Es lo mismo que en Mi panel y Mis links (FR-005).

## Escenarios de usuario y pruebas *(obligatorio)*

### Historia de usuario 1 - Ver cómo le va a cada evento (Prioridad: P1)

Una persona del afiliado entra a Eventos y ve los eventos de su alcance con sus reservas, su valor y su comisión, empezando por los próximos.

**Por qué esta prioridad**: Es el propósito de la sección; sin la lista no hay nada que consultar.

**Prueba independiente**: Entrar con afiliados simulados con eventos próximos, en curso y finalizados, y comprobar que la tabla muestra los datos de cada uno.

**Escenarios de aceptación**:

1. **Dado** un afiliado con la sección habilitada y eventos próximos, **Cuando** abre Eventos, **Entonces** ve el título "Resumen de eventos", el texto "Los eventos donde participás y cómo le está yendo a cada uno.", el filtro "Próximos" elegido y una fila por evento con nombre, fecha, venue y estacionamientos, reservas, valor, comisión y estado.
2. **Dado** un evento de noche cuyo estacionamiento cierra al día siguiente, **Cuando** mira su fila, **Entonces** la fecha es solo el día en que empieza ("24 oct 2026").
3. **Dado** un afiliado que comparte links y ve todas las ventas de su alcance, **Cuando** mira las reservas, **Entonces** cada fila muestra entre paréntesis cuántas llegaron por sus links ("1,204 (201)").
4. **Dado** cualquier evento, **Cuando** mira su fila, **Entonces** no aparece ningún porcentaje, base ni forma de cálculo de la comisión, ni el service charge.
5. **Dado** la tabla, **Cuando** la persona la recorre, **Entonces** debajo ve "Solo aparecen eventos de tu alcance. El valor de las reservas no incluye service charge, extras ni seguros." y la indicación de que un clic abre Ventas filtrada por el evento.
6. **Dado** un afiliado cuyos montos incluyen extras, **Cuando** mira la nota, **Entonces** no dice que los extras y seguros quedan afuera.
7. **Dado** un evento sin ningún estacionamiento suyo, **Cuando** mira su fila, **Entonces** ve el venue y "0 estacionamientos".

---

### Historia de usuario 2 - Ver los totales de mis eventos (Prioridad: P1)

Arriba de la tabla, la persona ve de un vistazo en cuántos eventos participa, cuántas reservas y cuánto valor generaron y cuánta comisión le corresponde.

**Por qué esta prioridad**: Es el resumen que da sentido a la sección y está en el diseño.

**Prueba independiente**: Con un afiliado simulado, comprobar que los cuatro totales coinciden con lo que entrega el sistema de Seeker para los filtros elegidos.

**Escenarios de aceptación**:

1. **Dado** un afiliado con eventos, **Cuando** abre Eventos, **Entonces** ve "Eventos donde participás" con cuántos son próximos, "Reservas" con cuántas llegaron por sus links, "Valor de las reservas" con "sin service charge" y "Tu comisión" con lo que está "por confirmar".
2. **Dado** un afiliado que no comparte links o ve solo las ventas de sus links, **Cuando** mira "Reservas", **Entonces** no aparece "<n> vía tus links".
3. **Dado** un afiliado sin comisión por confirmar, **Cuando** mira "Tu comisión", **Entonces** no aparece "por confirmar".
4. **Dado** "Próximos" elegido, **Cuando** pasa a "Finalizados", **Entonces** las reservas, el valor y la comisión cambian a los de los finalizados, y "Eventos donde participás" y sus próximos quedan igual.

---

### Historia de usuario 3 - Filtrar por estado y por venue (Prioridad: P2)

La persona cambia entre próximos, en curso y finalizados, y puede quedarse con los eventos de un solo venue.

**Por qué esta prioridad**: Ordena la consulta cuando hay muchos eventos; la lista funciona sin filtros.

**Prueba independiente**: Con un afiliado con eventos en los tres estados y en varios venues, combinar filtros y comprobar las filas y los totales.

**Escenarios de aceptación**:

1. **Dado** la sección abierta, **Cuando** elige "Finalizados", **Entonces** ve los eventos que ya terminaron, con el estado "Finalizado".
2. **Dado** un venue elegido, **Cuando** cambia de estado, **Entonces** el venue sigue elegido y ve solo los eventos de ese venue en ese estado.
3. **Dado** el selector "Venue", **Cuando** lo abre, **Entonces** ve "Todos mis venues" y solo los venues de su alcance.
4. **Dado** una combinación sin eventos, **Cuando** la elige, **Entonces** ve un aviso de que no hay eventos y puede volver a "Todos mis venues".
5. **Dado** eventos próximos y uno en curso, **Cuando** elige "Próximos", **Entonces** ve solo los que no empezaron; el otro está en "En curso".
6. **Dado** más de 25 eventos finalizados, **Cuando** llega al final de la lista, **Entonces** ve cuántos está viendo del total ("Mostrando 1–25 de 400") y puede ir a la página siguiente o a la anterior; los totales no cambian.
7. **Dado** la tercera página de "Finalizados", **Cuando** cambia de estado o de venue, **Entonces** vuelve a la primera.

---

### Historia de usuario 4 - Llegar a Eventos y a las ventas de un evento (Prioridad: P2)

La persona llega a Eventos desde Mi panel, también en el celular, y desde una fila abre Ventas con ese evento ya elegido.

**Por qué esta prioridad**: Conecta el resumen con el detalle; la sección sirve sin esto, pero el diseño y el pedido lo piden.

**Prueba independiente**: Elegir un evento de la tabla y comprobar que se abre Ventas con ese evento como filtro.

**Escenarios de aceptación**:

1. **Dado** un evento de la tabla, **Cuando** la persona lo elige con el mouse, el dedo o el teclado, **Entonces** se abre Ventas filtrada por ese evento.
2. **Dado** Mi panel con Eventos habilitada, **Cuando** la persona mira "Mis eventos", en el celular o en escritorio, **Entonces** ve "Ver todos los eventos", que abre Eventos; con la sección apagada, el enlace no aparece.
3. **Dado** un afiliado sin "Detalle por reserva", **Cuando** mira un evento, **Entonces** el evento no lleva a Ventas (spec 006, FR-002).

---

### Historia de usuario 5 - Entender estados sin datos (Prioridad: P3)

La persona entiende cuándo no hay eventos, cuándo falló la carga y qué pasa si su cuenta está en pausa.

**Por qué esta prioridad**: Son estados menos frecuentes, pero sin ellos la pantalla queda vacía o confusa.

**Prueba independiente**: Entrar con afiliados simulados sin eventos, con error de conexión y en pausa.

**Escenarios de aceptación**:

1. **Dado** un afiliado sin eventos próximos, **Cuando** abre Eventos, **Entonces** ve que no tiene eventos próximos y puede pasar a "En curso" o "Finalizados".
2. **Dado** un afiliado sin ningún evento en su alcance, **Cuando** abre Eventos, **Entonces** ve que todavía no participa en eventos; no es un error.
3. **Dado** un error al cargar, **Cuando** abre Eventos, **Entonces** ve un mensaje con "Reintentar" y el resto del portal sigue funcionando.
4. **Dado** un afiliado en pausa, **Cuando** abre Eventos, **Entonces** sigue viendo sus eventos y cifras.

---

### Casos límite

- **Sección apagada**: Eventos no aparece en la navegación, y entrar por la dirección lleva a Mi panel (como en las specs 003 y 004).
- **Afiliado que no ve su comisión**: no ve la columna ni el total de "Tu comisión", y lo que oculta no llega al navegador.
- **Evento con recorte**: si Seeker recortó estacionamientos o tipos de vehículo, las cifras y "Venue · estacionamientos" muestran solo lo visible para el afiliado.
- **Evento en curso**: aparece como "En curso" hasta que cierra su estacionamiento, aunque sea al día siguiente.
- **Evento sin estacionamientos del afiliado**: aparece con "0 estacionamientos".
- **Evento sin reservas**: aparece con ceros, no como error.
- **Muchos eventos**: se recorren en páginas de 25, sin desplazar la página hacia los lados.
- **La página elegida ya no existe** (hay menos eventos que antes): se vuelve a la primera.
- **Venue que sale del alcance con la sección abierta**: el filtro vuelve a "Todos mis venues", como en Mi panel.
- **Nombres largos** de evento o venue: pasan a otra línea sin cortarse ni romper la tabla.
- **Cifras grandes**: desde un millón se abrevian como en el diseño ("$1.68M"), con el monto completo para el lector de pantalla y al pasar el mouse; no se desbordan.
- **Cambio de afiliado desde el menú**: se muestran los eventos del nuevo afiliado con los filtros en su valor inicial; nunca se mezclan.
- **Configuración cambiada por Seeker con la sesión abierta**: se aplica en la siguiente consulta.
- **Acceso quitado con la sesión abierta**: se aplica lo definido en la spec 001.
- **Falla la carga**: se ve un error con "Reintentar"; el resto del portal sigue funcionando.

## Requisitos *(obligatorio)*

### Requisitos funcionales

**Acceso**

- **FR-001**: Eventos DEBE estar disponible solo si Seeker habilitó la sección "Resumen de eventos" para el afiliado. Si no, NO DEBE aparecer en la navegación y entrar por la dirección DEBE llevar a Mi panel.
- **FR-002**: Todos los roles (Admin, Finanzas y Lectura) DEBEN poder ver la sección; no tiene acciones que dependan del rol.
- **FR-003**: Todo lo que muestra DEBE corresponder al afiliado elegido y solo a los eventos de su alcance, con el recorte por estacionamiento, evento o tipo de vehículo que haya configurado Seeker.
- **FR-004**: En la navegación de escritorio, "Eventos" DEBE ir entre "Mis links" y "Ventas", como en el diseño. La barra inferior del celular NO cambia (Panel, Links, Ventas, Pagos). Para llegar a Eventos en cualquier ancho, "Mis eventos" de Mi panel DEBE mostrar el enlace "Ver todos los eventos" si la sección está habilitada, con al menos 44 px de alto para tocarlo, como "Todos los links" (spec 003, FR-027).

**Lista de eventos**

- **FR-005**: DEBE mostrar el título "Resumen de eventos", el texto "Los eventos donde participás y cómo le está yendo a cada uno." y una tabla con: Evento, Fecha (el día en que empieza), "Venue · estacionamientos", Reservas, Valor, "Tu comisión" y Estado ("Próximo", "En curso" o "Finalizado"). "Venue · estacionamientos" DEBE mostrar los nombres de los estacionamientos visibles si son 1 o 2 ("Plaza de Toros · Estac. A y B") y la cantidad si son 3 o más ("Auditorio Nacional · 3 estacionamientos") o ninguno ("Auditorio Nacional · 0 estacionamientos").
- **FR-006**: "Reservas" DEBE mostrar entre paréntesis las que llegaron por los links del afiliado ("1,204 (201)") solo si comparte links y ve todas las ventas de su alcance; si ve solo las de sus links, muestra un solo número.
- **FR-007**: Las reservas, el valor y la comisión DEBEN contar las ventas que la configuración del afiliado le permite ver (todas las de su alcance o solo las de sus links) y seguir sus reglas de montos (por defecto sin service charge y sin extras, seguros, traslados ni otros cargos).
- **FR-008**: El "Valor" y "Tu comisión" DEBEN seguir la misma configuración que Mi panel (spec 003, FR-014): el valor, en la tabla y en "Valor de las reservas", salvo con "Solo comisión" (también con "No ver comisión", como Mi panel; corregido el 2026-12-18 durante la implementación); la comisión, en la tabla y en "Tu comisión", salvo con "No ver comisión". Lo que no corresponde no se muestra ni llega al navegador (FR-021).
- **FR-009**: El orden DEBE ser el que entrega el sistema de Seeker: los próximos y los en curso, del más cercano al más lejano; los finalizados, del más reciente al más antiguo.
- **FR-010**: Debajo de la tabla DEBE mostrar "Solo aparecen eventos de tu alcance. El valor de las reservas no incluye service charge, extras ni seguros." y la indicación de que un clic abre Ventas filtrada por ese evento. La nota DEBE nombrar como excluido solo lo que queda afuera del valor que ve el afiliado: si su configuración incluye el service charge o los extras (con los seguros), DEBE decir que están incluidos. Si el afiliado no ve el valor (FR-008), la frase sobre el valor NO DEBE aparecer: la nota no dice nada de la comisión.

**Totales**

- **FR-011**: Arriba de la tabla DEBE mostrar "Eventos donde participás" (con "<n> próximos"), "Reservas" (con "<n> vía tus links", según FR-006), "Valor de las reservas" (con "sin service charge", según FR-010) y "Tu comisión" (con "<monto> por confirmar" si hay comisión por confirmar), con las mismas reglas de visibilidad que la tabla (FR-008).
- **FR-012**: "Por confirmar" DEBE ser la comisión de eventos sin check-in o dentro de las 48 horas, para los filtros elegidos, tal como la entrega el sistema de Seeker.

**Filtros**

- **FR-013**: DEBE permitir filtrar por estado, de a uno, empezando en "Próximos": "Próximos" muestra los que todavía no empezaron, "En curso" los que empezaron y cuyo estacionamiento sigue abierto y "Finalizados" todos los que terminaron, sin límite de antigüedad; y por venue ("Todos mis venues" o uno de los venues del alcance). Los dos filtros se combinan y se aplican a la tabla y a los totales, salvo "Eventos donde participás" y sus próximos, que cuentan todos los estados del venue elegido.
- **FR-014**: Si la combinación de filtros no tiene eventos, DEBE decirlo y ofrecer volver a "Todos mis venues".
- **FR-024**: La lista DEBE mostrarse en páginas de 25 eventos, en los tres estados, con "Anterior", "Siguiente" y "Mostrando <desde>–<hasta> de <total>", como Ventas (spec 006, FR-017); con una sola página no aparecen. Cambiar un filtro DEBE volver a la primera página. Los totales DEBEN contar todas las páginas.

**Ir a Ventas**

- **FR-015**: Elegir un evento DEBE abrir Ventas filtrada por ese evento. Cada fila DEBE poder elegirse con el teclado y tener un nombre accesible que indique el evento.

**Estados**

- **FR-016**: DEBE tener estados de carga, error con "Reintentar", vacío ("Todavía no participás en eventos." o similar) y sin eventos próximos, que ofrece ver "En curso" o "Finalizados".
- **FR-017**: Con el afiliado en pausa, DEBE seguir mostrando sus eventos y cifras, igual que Mi panel (spec 003).

**Celular y accesibilidad**

- **FR-018**: En menos de 768 px, DEBE mostrar el mismo contenido sin desplazamiento horizontal desde 320 px: los totales en 2 columnas, como Mi panel, y cada evento como una tarjeta (nombre y estado arriba; fecha, venue y estacionamientos; y reservas, valor y comisión en una fila, con sus nombres) en lugar de la tabla. Desde 768 px se ve la tabla del diseño. Los filtros y las tarjetas DEBEN medir al menos 44 px de alto.
- **FR-019**: DEBE funcionar con teclado y lector de pantalla; la tabla DEBE anunciar sus columnas y cada tarjeta el nombre de cada dato, y el estado de cada evento NO DEBE distinguirse solo por color.

**Privacidad y datos**

- **FR-020**: NUNCA DEBE mostrar ni recibir el porcentaje o monto fijo de la comisión, su base de cálculo, el tipo de regla, el service charge de una reserva, eventos fuera del alcance, datos de otros afiliados ni datos personales de clientes.
- **FR-021**: Lo que la configuración oculta (la sección apagada, el valor o la comisión) NO DEBE llegar al navegador; no alcanza con no mostrarlo.
- **FR-022**: Las cifras DEBEN mostrarse como las entrega el sistema de Seeker, sin calcularlas en la pantalla, con el formato y la moneda del país del afiliado, y la sección DEBE mostrar hace cuánto llegaron.
- **FR-023**: La sección DEBE usar los datos reales del sistema de Seeker. Para desarrollar sin él DEBEN mantenerse respuestas simuladas con la misma forma, con casos reproducibles para: eventos próximos, en curso y finalizados, en varios venues, con ninguno, 1, 2 y 3 o más estacionamientos, más de una página, con y sin reservas por links, cada modo de comisión y valor, solo ventas propias, con service charge, con extras, sin eventos próximos, sin eventos, muchos eventos, nombres largos, sección apagada, en pausa, Argentina y error al cargar.

### Entidades clave

- **Evento del afiliado**: nombre, fecha de inicio, venue, estacionamientos visibles (puede no tener), estado (próximo, en curso o finalizado), reservas, reservas por sus links, valor y comisión, según lo que el afiliado puede ver.
- **Totales**: cantidad de eventos y de próximos, reservas y reservas por sus links, valor, comisión y comisión por confirmar, para los filtros elegidos (los dos primeros, para todos los estados del venue).
- **Configuración del afiliado**: si tiene la sección habilitada, qué ventas ve, si ve valor y comisión, si los montos incluyen service charge y extras, si comparte links y si está en pausa (en parte ya existe por la spec 003).

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: Una persona ve sus eventos en menos de 3 segundos con una conexión móvil normal.
- **SC-002**: Cambiar de estado o de venue muestra el resultado en menos de 2 segundos, como los filtros de Mi panel.
- **SC-003**: Desde que abre Eventos, llega a las ventas de un evento puntual en menos de 15 segundos, con hasta 50 eventos.
- **SC-004**: En ningún modo de configuración la pantalla ni los datos que recibe contienen lo prohibido en FR-020 o lo oculto según FR-021.
- **SC-005**: Todos los estados se ven completos, sin desplazamiento horizontal de la página, entre 320 y 1440 px.

## Supuestos

- **Datos reales**: la sección se construyó con mocks y se conecta con el backend desde el 2026-12-22, como las specs 001 a 004.
- **Dirección**: la sección vive en `/eventos`, siguiendo `/panel` y `/mis-links`; el documento funcional la llama `/partners/eventos`.
- **Ventas**: esta feature solo lleva a Ventas con el evento en la dirección; filtrar las ventas por ese evento es parte de la spec 006, que todavía usa datos simulados.
- **Filtros del servidor**: el estado y el venue se piden al sistema de Seeker, porque los totales dependen de ellos; no se recuerdan al salir de la sección.
- **Sin rango de fechas**: las cifras de cada evento son el total del evento; no hay filtro de período.
- **Cantidad de eventos**: un afiliado con un venue puede tener cientos de finalizados (400 en el de prueba) y pocos próximos.
- **Mi panel ya resuelve** filtrar sus métricas por evento y copiar el link de cada uno (spec 003); esta feature solo le agrega "Ver todos los eventos" en "Mis eventos" (FR-004).
- **Navegación**: el diseño muestra también "Cuenta" en el encabezado; esa sección es de otra feature (4.8).
- **Fuera de alcance**: Ventas (4.4), Pagos (4.5), Cuenta y equipo (4.8), crear o editar eventos y la configuración que hace Seeker.

## Dependencias

**De las specs 001, 003 y 004**: sesión, afiliado elegido, configuración del afiliado (secciones, qué ventas ve, comisión y valor, pausa), navegación del portal, barra inferior, aviso provisional de las secciones sin construir y formato de cifras.

**De la spec 006 (Ventas)**: las reglas y los textos de las páginas.

**Datos del backend** (los pedidos del 2026-12-22 se hacen en su spec 001):

1. Que la configuración del afiliado diga si tiene habilitada la sección "Resumen de eventos" y si sus montos incluyen service charge y extras.
2. La lista de eventos del afiliado filtrada por estado y venue, en páginas, con fecha, venue, estacionamientos visibles, estado, reservas, reservas por sus links, valor y comisión, según su configuración.
3. Los totales para esos filtros, con la cantidad de eventos próximos y la comisión por confirmar.
4. Los venues de su alcance para el filtro.
5. Que la lista no se entregue con la sección apagada (el documento funcional dice HTTP 403).
