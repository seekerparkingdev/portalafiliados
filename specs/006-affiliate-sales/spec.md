# Especificación: Ventas

**Rama**: `006-affiliate-sales`

**Creada**: 2026-12-18

**Estado**: Conectada con el backend real y probada por el usuario el 2026-12-22, sin aclaraciones pendientes

**Pedido original**: "Ventas (pantalla 4.4, ruta /partners/ventas): listado detallado por reserva dentro del alcance del afiliado. Corresponde a la opción «detalle por reserva» del Paso 4 del alta y viene desactivada por defecto en la mayoría de los tipos de socio; si está apagada, no aparece en la navegación y el sistema la rechaza (403). Incluye solo las reservas de los venues, estacionamientos, eventos y tipos de vehículo habilitados. Con visibilidad de «todas las ventas», tiene un filtro por Origen que distingue las ventas atribuidas (vía su link o cupón) de las demás ventas del evento, sin revelar si otra venta vino de otro afiliado. Clic en un evento desde Resumen de eventos abre esta vista filtrada por ese evento. Cada reserva muestra fecha, evento, monto, comisión, estado y origen; el cliente siempre enmascarado (J*** M.). Montos según la configuración: por defecto sin service charge y sin extras, seguros, traslados ni otros cargos. La comisión muestra solo el monto calculado si está habilitada; si ve todas las ventas pero solo comisiona por las atribuidas, las demás aparecen con comisión $0. Nunca se exponen porcentajes, fórmulas, bases ni el service charge por reserva. Se descarga en CSV con las mismas restricciones. En el celular, Ventas es una de las pestañas de la barra inferior."

## Referencias de diseño

Archivo de Figma "Seeker Side Proyects + Ajustes", página "Seeker Parking V.2 - Afiliados_V2".

| Pantalla | Nodo | Estado del diseño |
|----------|------|-------------------|
| 4.4 Ventas | [5357:26117](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=5357-26117) | Escritorio, rol Finanzas, afiliado que ve todas las ventas, 8 reservas |
| Nota de flujo de 4.4 | 6075:2247 | Texto: visible si «Detalle por reserva» está activo; origen vía mis links u otras ventas del evento; comisión Por confirmar, Confirmada o Anulada; cliente enmascarado; CSV |
| Versión para celular, carga, error, vacío, sin resultados, paginación y descarga | (no existe) | Se definen en esta feature |

**Lo que muestra el diseño**: título "Ventas", "Reservas de tus venues y eventos, incluidas las que no vinieron de tus links." y el botón "Descargar CSV"; filtros "Período" ("Octubre 2026"), "Venue" ("Todos mis venues"), "Evento" ("Todos mis eventos"), "Origen" ("Todas") y "Estado" ("Todos"); tres totales ("Reservas" con "<n> vía tus links", "Valor de las reservas" y "Tu comisión" destacada con "<monto> por confirmar"); una tabla con Fecha ("20 oct 14:02"), Reserva ("#SK-884120"), "Evento · venue", Cliente ("J*** M."), Origen ("Vía tu link" o "Venta del evento"), Monto, "Tu comisión" y Estado ("Por confirmar", "Confirmada" o "Anulada"); y la nota "Los datos de clientes se muestran parcialmente por privacidad.".

**Diferencias con el pedido**: el pedido no nombra el número de reserva, el cliente como columna ni los totales; el diseño los agrega y esta spec sigue el diseño. El texto de la comisión por confirmar dice "$1,210 por confirmar de confirmar" en el diseño: se toma como error de tipeo y queda "<monto> por confirmar".

## Aclaraciones

### Sesión 2026-12-18

- P: ¿Cuándo aparece Ventas, si en Mi panel (spec 003) se decidió que estaba siempre y la documentación dice que depende de «Detalle por reserva»? → R: solo si Seeker activó «Detalle por reserva» para el afiliado; ese dato llega en la configuración del afiliado. Corrige el supuesto de la spec 003 (FR-001, FR-002).
- P: La columna Estado muestra el estado de la comisión; ¿cuáles se muestran, si la documentación también nombra "Liquidada" y "Pagada"? → R: solo los tres del diseño: "Por confirmar", "Confirmada" y "Anulada"; una comisión liquidada, pagada o ajustada se muestra como "Confirmada" (FR-011).
- P: ¿Qué opciones tiene el filtro "Período"? → R: como Mi panel: "Esta semana", "Este mes" y "Personalizado" (FR-013).
- P: ¿Cómo se recorre una lista de miles de reservas, si el diseño no tiene paginación? → R: en páginas de 50, de la más nueva a la más vieja, con "Anterior", "Siguiente" y cuántas se están viendo del total (FR-017).
- P: Al llegar desde un evento de Resumen de eventos, ¿qué período se usa, si el evento puede ser de hace meses? → R: "Personalizado" con los últimos 12 meses (el máximo), para ver todas sus reservas; la persona lo puede cambiar (FR-015). *(Reemplazada el 2026-12-22.)*
- P: ¿Qué origen muestra una reserva atribuida por el cupón del afiliado? → R: "Vía tu link", como todo lo atribuido al afiliado; solo se usan los dos textos del diseño (FR-008).
- P: Con "No ver comisión", ¿se muestran la columna Estado y su filtro? → R: no; son el estado de la comisión y se ocultan con ella (FR-010).
- P: Si el total "Reservas" no cuenta las anuladas pero la lista sí las muestra, ¿cómo se explica que no coincida con la cantidad de la paginación? → R: "Reservas" sigue sin contarlas, como Mi panel, y si hay anuladas lo aclara debajo: "<n> anuladas no se cuentan"; la paginación cuenta todas las filas (FR-017, FR-018).
- P: En el celular, ¿cómo se muestran los 5 filtros, si no hay diseño? → R: debajo de 768 px se ve el período y un botón "Filtros" con la cantidad en uso, que despliega los demás; desde 768 px, la fila del diseño (FR-023).

### Sesión 2026-12-22

Para conectar con el backend real.

- P: Al abrir un evento desde Resumen de eventos, ¿qué reservas se ven, si "Finalizados" ya no tiene límite de antigüedad? → R: todas las del evento, sin límite de fechas; el período muestra "Todas las fechas" (FR-013, FR-015). Reemplaza los 12 meses del 2026-12-18.
- P: ¿Qué eventos ofrece el filtro "Evento"? → R: los que tienen reservas, terminados o no, más el que se abrió desde Resumen de eventos (FR-013).
- P: ¿Qué pasa con un CSV de más de 1.000 reservas, que el sistema prepara aparte? → R: el botón queda en "Preparando…" y el archivo se baja solo cuando está listo; al salir de Ventas hay que pedirlo de nuevo (FR-020).
- P: Una compra con varios lugares, ¿cómo se ve? → R: una fila por lugar, con el mismo número de reserva; "Reservas" cuenta compras, como Mi panel (FR-006, FR-018).

## Escenarios de usuario y pruebas *(obligatorio)*

### Historia de usuario 1 - Ver cada reserva (Prioridad: P1)

Una persona del afiliado entra a Ventas y ve una por una las reservas de su alcance, con su monto, su comisión y el estado de la comisión, sin datos personales de los clientes.

**Por qué esta prioridad**: Es el propósito de la sección: el detalle que el resto del portal no da.

**Prueba independiente**: Entrar con afiliados simulados con «Detalle por reserva» y comprobar que la tabla muestra cada reserva con sus datos y el cliente enmascarado.

**Escenarios de aceptación**:

1. **Dado** un afiliado con «Detalle por reserva», **Cuando** abre Ventas, **Entonces** ve el título "Ventas", el texto del diseño, "Descargar CSV", los filtros y una fila por reserva con fecha y hora, número de reserva, evento y venue, cliente, origen, monto, comisión y estado, de la más nueva a la más vieja.
2. **Dado** cualquier reserva, **Cuando** mira el cliente, **Entonces** lo ve enmascarado ("J*** M.") tal como lo entrega el sistema de Seeker, y debajo de la tabla ve "Los datos de clientes se muestran parcialmente por privacidad.".
3. **Dado** una reserva cuya comisión fue anulada, **Cuando** mira su fila, **Entonces** ve el monto, la comisión en "$0.00" y el estado "Anulada".
4. **Dado** un afiliado que ve todas las ventas de sus eventos pero solo cobra comisión por las suyas, **Cuando** mira una "Venta del evento", **Entonces** su comisión es "$0.00".
5. **Dado** cualquier reserva, **Cuando** mira su fila, **Entonces** no aparece ningún porcentaje, base ni forma de cálculo de la comisión, ni el service charge.

---

### Historia de usuario 2 - Ver los totales (Prioridad: P1)

Arriba de la tabla, la persona ve cuántas reservas hubo, cuánto valor generaron y cuánta comisión le corresponde, con lo que falta confirmar.

**Por qué esta prioridad**: Resume la lista y responde "¿cuánto vendí y cuánto gano?" sin recorrerla.

**Prueba independiente**: Comparar los totales con las reservas simuladas para los mismos filtros.

**Escenarios de aceptación**:

1. **Dado** un afiliado que ve comisión y valor, **Cuando** abre Ventas, **Entonces** ve "Reservas", "Valor de las reservas" y "Tu comisión", esta última destacada como en el diseño.
2. **Dado** un afiliado que comparte links y ve todas las ventas, **Cuando** mira "Reservas", **Entonces** ve debajo "<n> vía tus links".
3. **Dado** comisiones por confirmar, **Cuando** mira "Tu comisión", **Entonces** ve debajo "<monto> por confirmar".
4. **Dado** un valor de un millón o más, **Cuando** mira "Valor de las reservas", **Entonces** lo ve abreviado como en el diseño ("$2.73M"), igual que en Eventos.
6. **Dado** reservas anuladas en los filtros elegidos, **Cuando** mira "Reservas", **Entonces** el total no las cuenta y debajo dice "<n> anuladas no se cuentan".
5. **Dado** cualquier filtro, **Cuando** cambia, **Entonces** los totales cuentan todas las reservas de esos filtros, no solo las de la página a la vista.

---

### Historia de usuario 3 - Filtrar y recorrer las reservas (Prioridad: P2)

La persona acota la lista por período, venue, evento, origen y estado, y la recorre por páginas.

**Por qué esta prioridad**: Con cientos o miles de reservas, sin filtros ni páginas la lista no se puede usar.

**Prueba independiente**: Cambiar cada filtro y de página con afiliados simulados con muchas reservas, y comprobar la lista y los totales.

**Escenarios de aceptación**:

1. **Dado** que recién entra a Ventas, **Cuando** mira los filtros, **Entonces** el período es "Este mes" y los demás están en "Todos mis venues", "Todos mis eventos", "Todas" y "Todos".
2. **Dado** el período "Personalizado", **Cuando** elige fechas, **Entonces** se aplican las mismas reglas que en Mi panel: el fin no puede ser anterior al inicio, no hay fechas futuras ni más de 12 meses, y cada caso explica el motivo.
3. **Dado** un venue elegido, **Cuando** abre "Evento", **Entonces** solo ve los eventos de ese venue.
4. **Dado** un afiliado que comparte links y ve todas las ventas, **Cuando** elige un origen, **Entonces** la lista y los totales muestran solo las ventas por sus links o solo las otras ventas del evento.
5. **Dado** un afiliado que no comparte links o solo ve las ventas de sus links, **Cuando** abre Ventas, **Entonces** no ve el filtro "Origen" ni la columna Origen.
6. **Dado** el estado "Por confirmar", **Cuando** lo elige, **Entonces** solo ve reservas con la comisión por confirmar.
7. **Dado** más de 50 reservas, **Cuando** llega al final de la tabla, **Entonces** ve cuántas está viendo del total ("Mostrando 1–50 de 3,410") y puede ir a la página siguiente o a la anterior.
8. **Dado** que cambia cualquier filtro, **Cuando** se actualiza la lista, **Entonces** vuelve a la primera página.

---

### Historia de usuario 4 - Llegar desde Eventos y descargar (Prioridad: P2)

La persona llega a las reservas de un evento desde Resumen de eventos y descarga lo que está viendo en un archivo CSV.

**Por qué esta prioridad**: Conecta Eventos con el detalle y permite llevar los datos a otra herramienta, pero la lista se puede usar sin esto.

**Prueba independiente**: Hacer clic en un evento de Resumen de eventos y descargar el CSV con distintos filtros y configuraciones.

**Escenarios de aceptación**:

1. **Dado** un evento en Resumen de eventos, **Cuando** la persona hace clic en él, **Entonces** abre Ventas con ese evento y su venue elegidos en los filtros, el período "Todas las fechas" y todas sus reservas.
2. **Dado** cualquier combinación de filtros, **Cuando** toca "Descargar CSV", **Entonces** descarga todas las reservas de esos filtros (no solo la página a la vista), con las mismas columnas que ve (evento y venue por separado) y sin nada de lo que la configuración le oculta.
3. **Dado** que la descarga falla, **Cuando** la persona la intenta, **Entonces** ve un mensaje que lo explica y puede volver a intentarlo, sin perder la lista.
4. **Dado** un afiliado sin «Detalle por reserva», **Cuando** mira Resumen de eventos, **Entonces** el nombre del evento no lleva a Ventas.

---

### Historia de usuario 5 - Entender estados sin datos (Prioridad: P3)

La persona entiende qué pasa cuando no hay reservas, cuando los filtros no encuentran nada o cuando algo falla.

**Por qué esta prioridad**: Son situaciones menos frecuentes, pero sin ellas la pantalla parece rota.

**Prueba independiente**: Entrar con afiliados simulados sin reservas, con filtros sin resultados y con fallas de conexión.

**Escenarios de aceptación**:

1. **Dado** un período sin reservas, **Cuando** abre Ventas, **Entonces** ve los totales en cero y un mensaje que lo explica, con los filtros a la vista para cambiarlos.
2. **Dado** filtros que no encuentran reservas, **Cuando** la lista se actualiza, **Entonces** ve un mensaje que lo explica y una forma de volver a todos los venues, eventos, orígenes y estados.
3. **Dado** que la lista no se puede cargar, **Cuando** abre Ventas, **Entonces** ve un error con "Reintentar" y el resto del portal sigue funcionando.
4. **Dado** que falla un cambio de filtro o de página, **Cuando** la lista se actualiza, **Entonces** conserva los filtros y los totales y el error con "Reintentar" reemplaza la lista.
5. **Dado** un afiliado sin «Detalle por reserva», **Cuando** entra a la dirección de Ventas, **Entonces** termina en Mi panel.

---

### Casos límite

- **Configuración que cambia en el uso**: si Seeker apaga «Detalle por reserva» mientras la persona está en Ventas, al pedir datos el sistema los rechaza; la sección desaparece de la navegación y la persona termina en Mi panel.
- **Cambio de afiliado**: la lista, los totales y los filtros pasan a los del nuevo afiliado, con los filtros iniciales.
- **Afiliado en pausa**: sigue viendo sus reservas y cifras, como en Mi panel.
- **Reserva sin evento** (estacionamiento de un venue sin evento asociado): en "Evento · venue" se ve solo el venue.
- **Evento con muchas reservas** (más de una página): el CSV incluye todas.
- **Período que cruza de año**: la fecha de una reserva de otro año que el actual muestra el año ("20 oct 2025 14:02").
- **Comisión ajustada por un reembolso parcial**: se muestra el monto nuevo que entregue el sistema de Seeker, con el estado "Confirmada" o "Por confirmar" que corresponda.
- **Venta del evento con comisión**: si la regla del afiliado paga comisión por las otras ventas del evento, la fila muestra ese monto (en el diseño, "$4.05"); si no, "$0.00".
- **Evento de la dirección fuera del alcance** (dirección vieja o modificada a mano): se ignora el evento y se muestran todos los eventos.
- **No se puede saber si el evento de la dirección es del alcance** (falla esa consulta): se muestra el error con "Reintentar", sin cifras de otro período ni perder el evento (FR-015, FR-021).
- **Nombres largos** de evento o venue: pasan de línea sin cortar palabras ni desbordar la tabla.
- **Compra con varios lugares**: una fila por lugar con el mismo número de reserva; puede haber más filas que "Reservas".
- **Reserva sin número**: se muestra el número de compra que entrega el sistema de Seeker, como en el CSV.
- **Fecha y hora**: en la hora del país del afiliado (México o Argentina).

## Requisitos *(obligatorio)*

### Requisitos funcionales

**Acceso y navegación**

- **FR-001**: Ventas DEBE aparecer en la navegación (encabezado y barra inferior del celular) solo si Seeker activó «Detalle por reserva» para el afiliado elegido, según su configuración. Sin ella, la barra inferior queda con las demás secciones habilitadas.
- **FR-002**: Sin «Detalle por reserva», la dirección de Ventas DEBE llevar a Mi panel, y en Resumen de eventos el nombre del evento NO DEBE llevar a Ventas (cambia la spec 005).
- **FR-003**: Si el sistema de Seeker rechaza la lista porque la sección se apagó, la sección DEBE desaparecer de la navegación y la persona DEBE terminar en Mi panel.
- **FR-004**: Los tres roles (Admin, Finanzas y Lectura) DEBEN ver Ventas y poder descargar el CSV.

**Lista de reservas**

- **FR-005**: DEBE mostrar el título "Ventas", el texto "Reservas de tus venues y eventos, incluidas las que no vinieron de tus links." y el botón "Descargar CSV". Si el afiliado solo ve las ventas de sus links, el texto DEBE omitir ", incluidas las que no vinieron de tus links".
- **FR-006**: Cada reserva DEBE mostrar fecha y hora ("20 oct 14:02"), número de reserva ("#SK-884120"), evento con su venue debajo, cliente, origen, monto, comisión y estado, como en el diseño, de la más nueva a la más vieja. Cada lugar de una compra es una fila.
- **FR-007**: El cliente DEBE mostrarse tal como lo entrega enmascarado el sistema de Seeker; el portal NO DEBE recibir, guardar ni registrar el nombre completo ni otros datos personales. Debajo de la tabla DEBE decir "Los datos de clientes se muestran parcialmente por privacidad.".
- **FR-008**: El origen DEBE ser "Vía tu link" para las reservas atribuidas al afiliado y "Venta del evento" para las demás, sin indicar si otra venta vino de otro afiliado. Lo atribuido por el cupón del afiliado también dice "Vía tu link".
- **FR-009**: La columna Origen y el filtro "Origen" DEBEN aparecer solo si el afiliado comparte links y alguna regla le permite ver todas las ventas (la misma condición del selector de Mi panel).
- **FR-010**: El monto y la comisión DEBEN seguir la configuración del afiliado, igual que Mi panel y Eventos: el monto (y "Valor de las reservas") salvo con "Solo comisión", y la comisión (y "Tu comisión") salvo con "No ver comisión". Con "No ver comisión" también se ocultan la columna Estado y el filtro "Estado". Lo oculto NO DEBE llegar al navegador.
- **FR-011**: El estado DEBE ser "Por confirmar", "Confirmada" o "Anulada", con los colores del diseño. Una comisión liquidada, pagada o ajustada DEBE mostrarse como "Confirmada".
- **FR-012**: Los montos DEBEN mostrarse en la moneda del afiliado y sin service charge, salvo que su configuración diga lo contrario; nunca incluyen extras, seguros, traslados ni otros cargos. La comisión de cada reserva DEBE mostrarse siempre con 2 decimales, como el diseño ("$0.00", "$16.20"); el monto y los totales, con centavos solo si los hay.

**Filtros y páginas**

- **FR-013**: DEBE permitir filtrar por "Período" ("Esta semana", "Este mes" o "Personalizado", con "Este mes" como valor inicial y las reglas de fechas de Mi panel), "Venue", "Evento" (solo los del venue elegido), "Origen" (FR-009) y "Estado" ("Todos", "Por confirmar", "Confirmada" o "Anulada", salvo con "No ver comisión"), solo entre los venues y eventos de su alcance. "Evento" DEBE ofrecer los que tienen reservas, terminados o no, más el que llegó en la dirección. Con un evento elegido, "Período" DEBE ofrecer también "Todas las fechas"; al volver a "Todos mis eventos" con esa opción, DEBE volver a "Este mes".
- **FR-014**: Los filtros DEBEN aplicarse a la lista, a los totales y al CSV. Los pide al sistema de Seeker y no se recuerdan al salir de la sección.
- **FR-015**: La dirección DEBE poder llevar un evento elegido (lo usa Resumen de eventos); en ese caso el evento y su venue DEBEN quedar elegidos en los filtros, y el período DEBE ser "Todas las fechas", sin límite de antigüedad.
- **FR-016**: Mientras se actualiza la lista después de un cambio, DEBEN seguir a la vista los datos anteriores con una señal de que se están actualizando, como en Eventos.
- **FR-017**: La lista DEBE mostrarse en páginas de 50 reservas, con "Anterior", "Siguiente" y "Mostrando <desde>–<hasta> de <total>", donde el total cuenta todas las filas, incluidas las anuladas. Cambiar un filtro DEBE volver a la primera página.

**Totales**

- **FR-018**: DEBE mostrar "Reservas", "Valor de las reservas" y "Tu comisión" de todas las reservas de los filtros elegidos, como en el diseño. "Reservas" no cuenta las anuladas y lleva "<n> vía tus links" si se cumple FR-009 y "<n> anuladas no se cuentan" si hay anuladas. "Tu comisión" lleva "<monto> por confirmar" si es mayor que cero. Los montos de un millón o más se abrevian como en Eventos, con el monto completo disponible para lectores de pantalla. "Reservas" cuenta compras, como Mi panel, aunque la lista tenga una fila por lugar.
- **FR-019**: DEBE mostrar cuándo se actualizaron los datos por última vez, como Mi panel y Eventos.

**Descarga**

- **FR-020**: "Descargar CSV" DEBE descargar todas las reservas de los filtros elegidos con las mismas columnas visibles (evento y venue en columnas separadas, para usarlo en una planilla) y las mismas reglas de FR-007, FR-010 y FR-022. Mientras se prepara, el botón DEBE indicarlo y no permitir otra descarga; si falla, DEBE explicarlo y permitir reintentar. Si el sistema prepara el archivo aparte, el botón DEBE seguir en "Preparando…" y el archivo DEBE bajarse solo al estar listo.

**Estados, privacidad y adaptación**

- **FR-021**: DEBE tener estados de carga, error con "Reintentar", sin reservas en el período y sin resultados para los filtros, con una forma de volver a todos.
- **FR-022**: Ni la pantalla, ni el CSV, ni los datos que recibe el navegador DEBEN contener porcentajes, montos fijos de la regla, bases o forma de cálculo de la comisión, el service charge por reserva, reglas de otros afiliados, venues o eventos fuera de su alcance ni datos personales de clientes.
- **FR-023**: Debajo de 768 px, cada reserva DEBE mostrarse como una tarjeta con todos sus datos, y los filtros, como el período y un botón "Filtros (<n>)" que despliega los demás y dice cuántos están en uso; desde 768 px, los filtros en una fila y la tabla del diseño. La página no DEBE desplazarse horizontalmente entre 320 y 1440 px.
- **FR-024**: Filtros, páginas, descarga y tabla DEBEN poder usarse con teclado y lector de pantalla, con áreas táctiles de al menos 44 px en el celular, como el resto del portal.
- **FR-025**: Todas las respuestas DEBEN ser simuladas, con casos reproducibles para: cada modo de comisión y valor, sin links, solo ventas propias, todas las ventas con comisión solo por las propias, sin «Detalle por reserva», sin reservas, muchas reservas (varias páginas), comisiones anuladas, falla de la lista y de la descarga, en pausa y Argentina.

### Entidades clave

- **Configuración del afiliado** (de las specs 001 y 003): suma si tiene «Detalle por reserva». Ya tiene si comparte links, si puede elegir el origen, qué montos ve, su moneda y si está en pausa.
- **Reserva**: fecha y hora, número, evento (si tiene) y venue, cliente enmascarado, origen (del afiliado o del evento), monto, comisión y estado de la comisión; solo lo que la configuración permite.
- **Totales de ventas**: reservas, reservas vía sus links, reservas anuladas, valor y comisión, con la parte por confirmar, para los filtros elegidos.
- **Página de reservas**: hasta 50 reservas, con la cantidad total para esos filtros.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: Una persona ve sus reservas en menos de 3 segundos con una conexión móvil normal.
- **SC-002**: Cambiar un filtro o de página muestra el resultado en menos de 2 segundos, como los filtros de Mi panel.
- **SC-003**: Desde Resumen de eventos, llega a las reservas de un evento puntual en menos de 15 segundos.
- **SC-004**: En ningún modo de configuración la pantalla, el CSV ni los datos que recibe el navegador contienen lo prohibido en FR-022 o lo oculto según FR-010.
- **SC-005**: El CSV de un mes con 5.000 reservas se descarga en menos de 10 segundos y tiene las mismas filas que la lista con esos filtros.
- **SC-006**: Todos los estados se ven completos, sin desplazamiento horizontal de la página, entre 320 y 1440 px.

## Supuestos

- **Datos simulados**: como en las specs 001 a 005, se construye con mocks. El ajuste al backend se hace junto, cuando cierre.
- **Dirección**: la sección vive en `/ventas`, siguiendo `/panel`, `/mis-links` y `/eventos`; el documento funcional la llama `/partners/ventas`. El evento elegido llega como `?evento=<id>`, como ya lo arma Resumen de eventos.
- **Período inicial "Este mes"**: el diseño muestra un mes ("Octubre 2026"); Mi panel empieza en "Esta semana".
- **Orden fijo**: de la más nueva a la más vieja; las columnas no se ordenan.
- **"Reservas"** cuenta las que el sistema de Seeker considera ventas del período; según el glosario, las pagadas menos las anuladas. La lista y la paginación sí incluyen las anuladas, y el total lo aclara (FR-018).
- **Sin detalle de la reserva**: la fila no abre nada; el detalle de compra (7.1) es del admin.
- **Mi panel** se mantiene igual salvo la navegación (FR-001); su supuesto "Ventas está siempre habilitada" queda corregido por esta spec.
- **Fuera de alcance**: Pagos y facturas (4.5), Cuenta y equipo (4.8), el detalle de compra, reembolsos y reclamos, y la configuración que hace Seeker.

## Dependencias

**De las specs 001, 003 y 005**: sesión, afiliado elegido, configuración del afiliado, navegación del portal, barra inferior, reglas de fechas del período, formato de cifras (incluidos los montos abreviados), última actualización y el enlace de Resumen de eventos a Ventas.

**Datos que hay que pedir al backend antes de que cierre**:

1. Que la configuración del afiliado incluya si tiene «Detalle por reserva».
2. La lista de reservas del afiliado por páginas de 50, filtrada por período, venue, evento, origen y estado, con fecha y hora, número, evento, venue, cliente enmascarado, origen, monto, comisión y estado de la comisión, según su configuración.
3. Los totales para esos filtros, con las reservas vía sus links, las anuladas y la comisión por confirmar.
4. El CSV con los mismos filtros y las mismas reglas.
5. Que la lista y el CSV no se entreguen sin «Detalle por reserva» (el documento funcional dice HTTP 403) y que siempre se filtren por el afiliado de la sesión.
