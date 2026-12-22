# Especificación: Mis links

**Rama**: `004-affiliate-links`

**Creada**: 2026-12-18

**Estado**: Hecha con mocks; conectada y probada con el backend el 2026-12-22; la historia en segundo plano, probada con una API simulada; faltan el QR en PNG y la historia reales, y medir la velocidad con el backend desplegado

**Pedido original**: "Mis links (pantallas 4.3 y 4.3b): el afiliado no crea ni edita links; solo los ve, copia y comparte. La sección aparece solo si el afiliado participa compartiendo links y tiene habilitada «Links y QR»; si está apagada, se oculta de la navegación y el sistema la rechaza. Nunca se muestra el porcentaje, monto fijo, tipo de regla ni base de la comisión: solo si el link «Genera comisión» o es de «Solo seguimiento». Una tarjeta por link con destino (página del afiliado, venue o evento), link corto, descuento para el cliente y vencimiento, tipo de atribución, clicks válidos y ventas, y estado (Activo, Vence pronto —7 días o menos—, Vencido o Pausado). Mensaje prearmado para compartir; copiar con «¡Copiado!» durante 2 segundos; compartir por WhatsApp o con el menú del dispositivo; QR en PNG y SVG; historia de 1080 × 1920 px generada por Seeker con plantilla fija, deshabilitada si el link venció. En menos de 768 px, barra inferior de 4 pestañas y botón de copiar de 44 px como mínimo, sin desplazamiento horizontal. Con el afiliado en pausa o el link vencido, el link deja de aplicar descuento y redirige según «Al vencer»."

## Referencias de diseño

Archivo de Figma "Seeker Side Proyects + Ajustes", página "Seeker Parking V.2 - Afiliados_V2".

| Pantalla | Nodo | Estado del diseño |
|----------|------|-------------------|
| 4.3 Mis links | [5357:25928](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=5357-25928) | Escritorio, con 2 eventos y 2 venues |
| 4.3b Historia para compartir | [6075:2086](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=6075-2086) | Imagen de ejemplo y notas: qué descarga, cómo se genera, qué pasa si falta algo |
| Notas de 4.3 y 4.3b | 6075:2244 y 6075:2265 | Texto |
| "Link vencido o afiliado pausado" y "Cuenta pausada" (dentro de 6.1) | [5357:26636](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=5357-26636) | Lo que ve el cliente final y el aviso de pausa |
| 1.3c Detalle de afiliado · Links (admin) | 6113:233544 | Referencia: estados "Activo", "Vence pronto" y "Vencido", y el link principal como un link más |
| Versión para celular, estados del link en la tarjeta, opciones de "QR" y "Más", carga, error, vacío y sin resultados | (no existe) | Se definen en esta feature |

## Aclaraciones

### Sesión 2026-12-18

- P: ¿Qué puede hacer el afiliado con un link vencido o pausado? → R: nada para compartir: copiar, WhatsApp, "Más", QR, mensaje e historia quedan desactivados; la tarjeta sigue mostrando su estado y sus cifras (FR-023).
- P: ¿Mis links incluye el link principal del afiliado? → R: sí, como primera tarjeta, "Tu link principal" con "Todos tus venues"; cuenta en "Todos" pero no en "Venues" ni "Eventos" (FR-005, FR-008, FR-009).
- P: ¿El mensaje listo va en cada tarjeta o en un solo bloque? → R: en un solo bloque debajo de las tarjetas, con selector de link, como el diseño; "WhatsApp" de cada tarjeta manda el mensaje de su link (FR-013, FR-017).
- P: ¿Qué etiqueta de atribución ven los afiliados que no ven su comisión? → R: la misma que el resto: "Genera comisión" o "Solo seguimiento" según el link, aunque no vean montos (FR-029).
- P: ¿De qué período son las cifras de cada tarjeta? → R: totales desde que se creó el link, sin filtro de fechas (FR-007).
- P: ¿Qué cifras muestra cada tarjeta? → R: Clicks, Registros y Ventas, como el diseño (FR-007).
- P: Con el afiliado en pausa, ¿qué se ve en el lugar del descuento? → R: "Ya no aplica descuento", como en los links vencidos o pausados (FR-022).

### Sesión 2026-12-22

Decisiones para conectar la pantalla con el backend real.

- P: ¿Quién marca "Vence pronto" y ordena las tarjetas? → R: el sistema de Seeker; el portal muestra el estado y el orden que recibe (FR-006, FR-008).
- P: ¿Cómo se ve el link de un evento cancelado? → R: con la etiqueta "Evento cancelado", al final de la lista, con sus cifras y sin poder compartirlo ni descargarlo, como un link vencido o pausado (FR-006, FR-008, FR-023).
- P: ¿Cómo se muestra el link mientras no haya acortador? → R: en un renglón, cortado con "…". "Copiar" copia siempre el link completo y, si falla, el aviso lo muestra completo (FR-005, FR-012).
- P: ¿Qué pasa con el link de un evento que ya terminó, si no tiene vencimiento? → R: el sistema de Seeker lo informa como vencido: no se comparte ni se descarga, y sus cifras se siguen viendo (FR-006, FR-023).
- P: ¿Cuál es el link principal si hay más de un link a la página del afiliado? → R: el vigente más viejo, el mismo que en Mi panel; lo indica el sistema de Seeker. Los demás llevan "Página del afiliado" con "Todos tus venues" y se ordenan según su estado y sus ventas (FR-005, FR-008).
- P: ¿Y si ninguno está vigente? → R: no hay link principal; van con los vencidos y pausados (FR-008).
- P: Si la historia todavía no está generada, ¿cómo se entera el portal de que está lista? → R: por el aviso en tiempo real del sistema de Seeker; se descarga sola al llegar, sin consultar cada tanto (FR-019).
- P: ¿Qué dice "Descargar historia" mientras se genera? → R: "Preparando…", como "Descargar CSV" de Ventas (FR-019).

## Escenarios de usuario y pruebas *(obligatorio)*

### Historia de usuario 1 - Ver mis links (Prioridad: P1)

Una persona del afiliado entra a Mis links y ve todos los links que Seeker le asignó: a dónde lleva cada uno, si tiene descuento, hasta cuándo sirve, si le genera comisión y cómo le está yendo.

**Por qué esta prioridad**: Es la base de la sección; sin la lista no hay nada que copiar ni compartir.

**Prueba independiente**: Entrar con afiliados simulados con distintos links y comprobar que cada tarjeta muestra los datos de su link.

**Escenarios de aceptación**:

1. **Dado** un afiliado con links de venues y de eventos, **Cuando** abre Mis links, **Entonces** ve el título "Mis links", el texto "Copiá y compartí el link exacto de cada venue o evento. Cada venta queda registrada a tu nombre." y una tarjeta por link.
2. **Dado** un link de evento, **Cuando** mira su tarjeta, **Entonces** ve "Evento", el nombre, el venue y la fecha, el vencimiento, el link corto, el descuento ("10% off cliente" o "Sin descuento"), "Genera comisión" o "Solo seguimiento", y sus clicks, registros y ventas.
3. **Dado** un link de venue, **Cuando** mira su tarjeta, **Entonces** ve "Venue", el nombre y "Todos los eventos del venue" en lugar de la fecha.
4. **Dado** el link principal del afiliado, **Cuando** abre Mis links, **Entonces** es la primera tarjeta, con "Tu link principal" y "Todos tus venues".
5. **Dado** un link sin vencimiento, **Cuando** mira su tarjeta, **Entonces** dice "Sin vencimiento".
6. **Dado** un link que vence en 7 días o menos, **Cuando** mira su tarjeta, **Entonces** la tarjeta lo indica como "Vence pronto" junto con la fecha.
7. **Dado** cualquier link, **Cuando** mira su tarjeta, **Entonces** no aparece ningún porcentaje ni monto de comisión, ni cómo se calcula.

---

### Historia de usuario 2 - Copiar y compartir un link (Prioridad: P1)

Desde la tarjeta, la persona copia el link o lo manda directo por WhatsApp o por otra app de su celular.

**Por qué esta prioridad**: Compartir es lo que genera las ventas del afiliado.

**Prueba independiente**: Copiar un link y pegarlo; compartirlo por WhatsApp y con el menú del celular.

**Escenarios de aceptación**:

1. **Dado** una tarjeta, **Cuando** toca "Copiar", **Entonces** se copia ese link y el botón muestra «¡Copiado!» durante 2 segundos.
2. **Dado** una tarjeta, **Cuando** toca "WhatsApp", **Entonces** se abre WhatsApp con el mensaje listo de ese link para elegir a quién mandarlo.
3. **Dado** un celular con menú para compartir, **Cuando** toca "Más", **Entonces** se abre el menú del dispositivo con ese link.
4. **Dado** un equipo sin menú para compartir, **Cuando** toca "Más", **Entonces** se copia el link y se muestra «¡Copiado!».
5. **Dado** que copió un link, **Cuando** copia otro, **Entonces** «¡Copiado!» pasa al último botón usado.

---

### Historia de usuario 3 - Encontrar un link (Prioridad: P2)

Con muchos links, la persona filtra por tipo o busca por nombre para llegar rápido al que necesita.

**Por qué esta prioridad**: Ahorra tiempo cuando hay muchos links, pero la lista ya sirve sin filtrar.

**Prueba independiente**: Con un afiliado de muchos links, filtrar y buscar y comprobar qué tarjetas quedan.

**Escenarios de aceptación**:

1. **Dado** la lista, **Cuando** la abre, **Entonces** ve "Todos (N)", "Venues (N)" y "Eventos (N)", con "Todos" elegido; el link principal cuenta solo en "Todos".
2. **Dado** la lista, **Cuando** elige "Venues" o "Eventos", **Entonces** ve solo los links de ese tipo.
3. **Dado** la lista, **Cuando** escribe en "Buscar lugar o evento", **Entonces** ve solo los links cuyo nombre o venue contiene lo escrito, sin importar mayúsculas ni acentos, dentro del tipo elegido.
4. **Dado** una búsqueda sin coincidencias, **Cuando** termina de escribir, **Entonces** ve un aviso de que no hay links que coincidan y cómo volver a ver todos.

---

### Historia de usuario 4 - Descargar el QR de un link (Prioridad: P2)

La persona descarga el QR de un link para imprimirlo o ponerlo en sus materiales.

**Por qué esta prioridad**: Es útil para carteles y redes, pero no es la forma principal de compartir.

**Prueba independiente**: Descargar el QR de un link en PNG y en SVG y escanearlo.

**Escenarios de aceptación**:

1. **Dado** una tarjeta, **Cuando** toca "QR", **Entonces** puede elegir descargarlo en PNG o en SVG.
2. **Dado** que eligió un formato, **Cuando** termina la descarga, **Entonces** el archivo lleva al link corto de esa tarjeta y su nombre permite reconocer el link.
3. **Dado** que la descarga falla, **Cuando** pasa, **Entonces** ve un aviso de que no se pudo y puede reintentar.

---

### Historia de usuario 5 - Mensaje listo e historia para compartir (Prioridad: P2)

La persona elige un link y obtiene un texto listo para pegar en sus redes, con el descuento incluido, o una imagen de historia de 1080 × 1920 px armada por Seeker.

**Por qué esta prioridad**: Facilita compartir bien, pero copiar el link ya cubre lo esencial.

**Prueba independiente**: Elegir links con y sin descuento, copiar el mensaje y descargar la historia.

**Escenarios de aceptación**:

1. **Dado** la sección "Mensaje listo para compartir", **Cuando** elige un link, **Entonces** ve el mensaje de ese link, con el descuento si tiene, y el link corto al final.
2. **Dado** un mensaje, **Cuando** toca "Copiar mensaje", **Entonces** se copia el texto completo y el botón muestra «¡Copiado!» durante 2 segundos.
3. **Dado** un link vigente, **Cuando** toca "Descargar historia (1080×1920)", **Entonces** descarga la imagen de ese link generada por Seeker.
4. **Dado** un link vencido, pausado o de un evento cancelado, **Cuando** lo elige, **Entonces** "Copiar mensaje" y "Descargar historia" quedan desactivados y se explica por qué.
5. **Dado** que la historia no se puede generar o el link venció mientras tanto, **Cuando** intenta descargarla, **Entonces** ve un aviso con el motivo, sin descarga.
6. **Dado** un link cuya historia todavía no está generada, **Cuando** toca "Descargar historia (1080×1920)", **Entonces** el botón dice "Preparando…" y la imagen se descarga sola cuando está lista.

---

### Historia de usuario 6 - Entender links vencidos, pausados y la cuenta en pausa (Prioridad: P3)

La persona entiende por qué un link ya no le sirve, o por qué no puede compartir mientras su cuenta está en pausa.

**Por qué esta prioridad**: Es poco frecuente, pero sin explicación genera consultas a Seeker.

**Prueba independiente**: Abrir Mis links con links vencidos, pausados y de eventos cancelados, y con el afiliado en pausa.

**Escenarios de aceptación**:

1. **Dado** un link vencido, pausado o de un evento cancelado, **Cuando** mira su tarjeta, **Entonces** ve "Vencido", "Pausado" o "Evento cancelado" y que el link ya no aplica descuento.
2. **Dado** un link vencido, pausado o de un evento cancelado, **Cuando** intenta compartirlo, **Entonces** copiar, WhatsApp, "Más" y QR están desactivados, y en "Mensaje listo para compartir" también "Copiar mensaje" y "Descargar historia", con el motivo a la vista.
3. **Dado** un afiliado en pausa, **Cuando** abre Mis links, **Entonces** ve "Tu cuenta está en pausa" y "Tus links no generan comisiones nuevas.", "Ya no aplica descuento" en lugar del descuento, y con copiar, compartir, QR, mensaje e historia desactivados, como en Mi panel.
4. **Dado** un afiliado en pausa, **Cuando** mira sus links, **Entonces** sigue viendo sus clicks, registros y ventas.
5. **Dado** el link de un evento que ya terminó, aunque no tenga vencimiento, **Cuando** mira su tarjeta, **Entonces** ve "Vencido" y no puede compartirlo.

---

### Casos límite

- **Sección apagada o el afiliado no comparte links**: Mis links no aparece en la navegación, y entrar por la dirección lleva a Mi panel (como en la spec 003).
- **Afiliado sin links**: se indica que todavía no tiene links y que Seeker se los asigna; no es un error.
- **Afiliado con solo el link principal**: se ve esa tarjeta; "Venues (0)" y "Eventos (0)" muestran el aviso de sin resultados.
- **Más de un link a la página del afiliado**: solo uno dice "Tu link principal"; los demás, "Página del afiliado". Si ninguno está vigente, ninguno es el principal.
- **Muchos links**: todos se pueden recorrer y filtrar sin desplazar la página hacia los lados.
- **Nombres largos**: pasan a otra línea sin cortarse ni romper la tarjeta.
- **Link largo**: se ve en un renglón, cortado con "…"; copiarlo siempre da el link completo.
- **El navegador no permite copiar**: se avisa que no se pudo y se muestra el link para seleccionarlo; no se muestra «¡Copiado!».
- **La persona cierra el menú de compartir sin elegir**: no es un error.
- **WhatsApp no está instalado**: se abre WhatsApp Web o la página de WhatsApp, según el dispositivo.
- **Cambio de afiliado desde el menú**: se muestran los links del nuevo afiliado, con el filtro en "Todos" y sin búsqueda; nunca se mezclan.
- **Configuración cambiada por Seeker con la sesión abierta**: se aplica en la siguiente consulta.
- **Acceso quitado con la sesión abierta**: se aplica lo definido en la spec 001.
- **Link sin clicks ni ventas**: muestra ceros, no un error.
- **Falla la carga**: se ve un error con "Reintentar"; el resto del portal sigue funcionando.

## Requisitos *(obligatorio)*

### Requisitos funcionales

**Acceso**

- **FR-001**: Mis links DEBE estar disponible solo si el afiliado comparte links y tiene la sección habilitada. Si no, NO DEBE aparecer en la navegación y entrar por la dirección DEBE llevar a Mi panel.
- **FR-002**: Todos los roles (Admin, Finanzas y Lectura) DEBEN poder ver, copiar, compartir y descargar sus links. Ninguno puede crearlos ni editarlos.
- **FR-003**: Todo lo que muestra DEBE corresponder al afiliado elegido.

**Lista de links**

- **FR-004**: DEBE mostrar el título "Mis links", el texto "Copiá y compartí el link exacto de cada venue o evento. Cada venta queda registrada a tu nombre." y una tarjeta por link asignado.
- **FR-005**: Cada tarjeta DEBE mostrar: el tipo ("Tu link principal", "Página del afiliado", "Venue" o "Evento"); el nombre; para eventos, el venue y la fecha, para venues, "Todos los eventos del venue", y para el link principal y los demás a la página del afiliado, "Todos tus venues"; el vencimiento ("Vence <fecha>" o "Sin vencimiento"); el link en un renglón, cortado con "…" si no entra, con "Copiar"; el descuento para el cliente ("<descuento> off cliente" o "Sin descuento"); "Genera comisión" o "Solo seguimiento"; Clicks, Registros y Ventas; y los botones "WhatsApp", "QR" y "Más".
- **FR-006**: Cada tarjeta DEBE mostrar el estado del link cuando no está activo: "Vence pronto" (vence en 7 días o menos), "Vencido", "Pausado" o "Evento cancelado". El link de un evento que ya terminó es "Vencido", tenga o no vencimiento. El estado lo informa el sistema de Seeker.
- **FR-007**: Cada tarjeta DEBE mostrar Clicks, Registros y Ventas totales desde que se creó el link, sin filtro de fechas: los clicks válidos (sin bots), los registros y las ventas atribuidas al link, tal como las entrega el sistema de Seeker.
- **FR-008**: El orden de las tarjetas DEBE ser: primero el link principal, si hay (como mucho uno, el que indica el sistema de Seeker), después las vigentes, después las vencidas, pausadas y de eventos cancelados; dentro de cada grupo, de más a menos ventas. El orden lo entrega el sistema de Seeker.

**Encontrar un link**

- **FR-009**: DEBE permitir filtrar por "Todos (N)", "Venues (N)" y "Eventos (N)", con la cantidad de cada uno; empieza en "Todos". Los links a la página del afiliado, el principal incluido, cuentan y aparecen solo en "Todos".
- **FR-010**: DEBE permitir buscar por nombre del venue o evento con "Buscar lugar o evento", sin distinguir mayúsculas ni acentos, combinado con el filtro de tipo.
- **FR-011**: Si la búsqueda no encuentra links, DEBE decirlo y ofrecer limpiarla.

**Copiar y compartir**

- **FR-012**: "Copiar" DEBE copiar el link completo y mostrar «¡Copiado!» durante 2 segundos en el botón usado, anunciándolo a lectores de pantalla. Si no se puede copiar, DEBE avisarlo y mostrar el link completo para copiarlo a mano.
- **FR-013**: "WhatsApp" DEBE abrir WhatsApp con el mensaje listo de ese link (FR-017), para que la persona elija el destinatario.
- **FR-014**: "Más" DEBE abrir el menú para compartir del dispositivo con el link y, si no existe, copiarlo como en FR-012. Cerrar el menú sin elegir no es un error.

**QR**

- **FR-015**: "QR" DEBE ofrecer descargar el QR del link en PNG y en SVG. El QR lo genera el sistema de Seeker y lleva al link corto.
- **FR-016**: Si la descarga del QR falla, DEBE avisarlo y permitir reintentar.

**Mensaje listo e historia**

- **FR-017**: DEBE mostrar "Mensaje listo para compartir" con "Elegí un link y te armamos el texto con tu descuento.", un selector "Link" y el mensaje del link elegido, con "Copiar mensaje" y "Descargar historia (1080×1920)". Va en un solo bloque debajo de las tarjetas, como el diseño; el selector empieza en el primer link vigente.
- **FR-018**: El mensaje DEBE ser el que entrega el sistema de Seeker para ese link, con el descuento solo si el link lo tiene y el link corto al final. "Copiar mensaje" funciona como FR-012.
- **FR-019**: "Descargar historia" DEBE descargar la imagen PNG de 1080 × 1920 px del link elegido, generada por el sistema de Seeker con su plantilla fija; el afiliado no la edita. Según el diseño 4.3b, lleva la imagen del evento (o la del venue, si el link es de un venue; sin imagen, fondo azul de Seeker), el nombre, el venue y la fecha, el sello "<descuento> OFF en tu estacionamiento" solo si el descuento es «Cupón para sus clientes», el QR con el link corto y la marca Seeker. Sirve para historias de Instagram o WhatsApp. Si el sistema todavía la está generando, el botón DEBE decir "Preparando…" y la imagen DEBE descargarse sola cuando el sistema avisa que está lista; al salir de Mis links hay que pedirla de nuevo.
- **FR-020**: Con un link vencido, pausado o de un evento cancelado elegido, "Copiar mensaje" y "Descargar historia" DEBEN quedar desactivados e indicar el motivo. Si al descargar el sistema responde que ya no está disponible o que no pudo generarla, o si el aviso no llega en 2 minutos, DEBE mostrar el motivo y permitir reintentar.

**Estados**

- **FR-021**: DEBE tener estados de carga, error con "Reintentar" y vacío ("Todavía no tenés links. Seeker te los asigna cuando empezás a compartir." o similar).
- **FR-022**: Con el afiliado en pausa, DEBE mostrar "Tu cuenta está en pausa" y "Tus links no generan comisiones nuevas.", mostrar "Ya no aplica descuento" en lugar del descuento y desactivar copiar, WhatsApp, "Más", QR, "Copiar mensaje" y "Descargar historia". Las cifras se siguen viendo.
- **FR-023**: Un link vencido, pausado o de un evento cancelado DEBE mostrar su estado y que ya no aplica descuento, seguir mostrando sus cifras y tener desactivados copiar, WhatsApp, "Más" y QR.

**Celular y accesibilidad**

- **FR-024**: En menos de 768 px, DEBE mostrar las tarjetas en una columna, con la barra inferior del portal (Panel, Links, Ventas, Pagos) y "Links" marcada; los botones de copiar, compartir y QR DEBEN medir al menos 44 px de alto y de ancho, sin desplazamiento horizontal desde 320 px.
- **FR-025**: DEBE funcionar con teclado y lector de pantalla; el nombre accesible de cada botón DEBE indicar de qué link es (por ejemplo, "Copiar link de Vibra Liverpool Fest").

**Privacidad y datos**

- **FR-026**: NUNCA DEBE mostrar ni recibir el porcentaje o monto fijo de la comisión, su base de cálculo, el tipo de regla, la configuración "Al vencer", links de otros afiliados ni datos personales de clientes. Solo "Genera comisión" o "Solo seguimiento".
- **FR-027**: Si la sección está apagada, el sistema de Seeker NO DEBE entregar los links; no alcanza con no mostrarlos.
- **FR-028**: Las cifras DEBEN mostrarse como las entrega el sistema de Seeker, con el formato del país del afiliado.
- **FR-029**: Cada tarjeta DEBE mostrar "Genera comisión" o "Solo seguimiento" según el link, también a los afiliados que no ven su comisión en Mi panel. Solo se muestra la etiqueta, nunca montos ni porcentajes (FR-026).
- **FR-030**: Todas las respuestas DEBEN ser simuladas, con casos reproducibles para: links de venue y de evento, con y sin descuento, "Genera comisión" y "Solo seguimiento", afiliado que no ve su comisión, sin vencimiento, vence pronto, vencido, pausado, evento cancelado, evento terminado, más de un link a la página del afiliado, sin links, muchos links, nombres largos, afiliado en pausa, sección apagada, Argentina, error al cargar, falla del QR e historia que no se puede generar.

### Entidades clave

- **Link del afiliado**: destino (página del afiliado con todos sus venues, venue o evento, con su nombre, venue y fechas), link corto, descuento para el cliente, vencimiento, estado (activo, vence pronto, vencido, pausado o evento cancelado), si genera comisión o es solo de seguimiento, clicks válidos, registros y ventas atribuidas. Lo crea y edita Seeker.
- **Mensaje listo**: el texto para compartir de un link, con su descuento y el link corto.
- **QR**: la imagen del link corto en PNG y SVG.
- **Historia**: la imagen de 1080 × 1920 px del link, generada por Seeker con plantilla fija (contenido en FR-019).
- **Configuración del afiliado**: si comparte links, si tiene la sección habilitada, si está en pausa (ya existe por la spec 003).

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: Una persona ve sus links en menos de 3 segundos con una conexión móvil normal.
- **SC-002**: Desde que abre Mis links, copia el link de un evento puntual en menos de 15 segundos, con hasta 50 links.
- **SC-003**: Filtrar o buscar muestra el resultado en menos de 1 segundo, sin esperar al sistema de Seeker.
- **SC-004**: En ningún modo de configuración la pantalla ni los datos que recibe contienen lo prohibido en FR-026.
- **SC-005**: Todos los estados se ven completos, sin desplazamiento horizontal de la página, entre 320 y 1440 px.
- **SC-006**: El 100 % de los QR y las historias descargados llevan al link corto de la tarjeta elegida.

## Supuestos

- **Link corto**: donde esta spec dice "link corto" es el link que entrega el sistema de Seeker. Mientras no haya acortador es el link completo del sitio, con sus parámetros; el QR, el mensaje y la historia llevan ese mismo link.
- **Datos simulados**: como en las specs 001 a 003, se construye con mocks. El ajuste al backend se hace junto, cuando cierre.
- **Dirección**: la sección vive en `/mis-links`, que ya existe en la navegación y en "Todos los links" de Mi panel; el documento funcional la llama `/partners/links`.
- **Reemplaza el aviso provisional**: hoy `/mis-links` muestra "Estamos construyendo esta sección." (spec 003, FR-025).
- **"Más"**: es el menú para compartir del dispositivo; "WhatsApp" es el acceso directo.
- **Mensaje**: lo entrega el sistema de Seeker ya armado, para que el texto y el descuento sean siempre los vigentes.
- **Historia y QR**: los genera el sistema de Seeker (`AGENTS.md`: la historia la resuelve el backend); el portal solo los pide y los descarga.
- **"Al vencer"**: decide a dónde redirige un link vencido o de un afiliado pausado; lo configura Seeker y no se muestra al afiliado. Lo que ve el cliente final no es parte de este portal.
- **Descuento**: el link aplica el descuento del afiliado solo si es «Cupón para sus clientes»; con otras modalidades, el link solo atribuye y la tarjeta dice "Sin descuento".
- **Sin paginación**: se muestran todos los links; se espera que un afiliado tenga decenas, no miles.
- **Filtro y búsqueda**: se aplican sobre la lista ya cargada y no se recuerdan al salir de la sección.
- **Fuera de alcance**: crear, editar o pausar links, configurar "Al vencer", la página que ve el cliente final, Ventas (4.4), Pagos (4.5), Resumen de eventos (4.7) y Cuenta y equipo (4.8).

## Dependencias

**De las specs 001 y 003**: sesión, afiliado elegido, configuración del afiliado (si comparte links, secciones habilitadas, pausa), navegación del portal, barra inferior y la forma de copiar y compartir de Mi panel.

**Datos que hay que pedir al backend antes de que cierre**:

1. La lista de links del afiliado con destino, link corto, descuento, vencimiento, estado, si genera comisión (para todos los afiliados), y clicks válidos, registros y ventas totales desde su creación.
2. El mensaje listo de cada link.
3. La descarga del QR en PNG y SVG.
4. La descarga de la historia, con su respuesta cuando el link venció (el documento funcional dice HTTP 410).
5. Que la lista no se entregue con la sección apagada (el documento funcional dice HTTP 403).
