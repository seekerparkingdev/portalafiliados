# Feature Specification: Ingreso al portal y activación de cuenta

**Feature Branch**: `001-portal-access`

**Created**: 2026-12-16

**Status**: Draft

**Input**: User description: "Cuenta de acceso: los usuarios ingresan con su cuenta de Seeker; si tienen acceso a más de un afiliado, eligen con cuál ingresar. Activación inicial: quienes reciben una invitación por primera vez acceden por un enlace único en su correo (pantalla 4.1), válido 7 días, para crear la contraseña y registrar los datos de cobro. Seguridad y bloqueo: ante demasiados intentos fallidos (LOGIN_LOCKED), el acceso se bloquea 15 minutos con el mensaje 'Demasiados intentos. Probá de nuevo en 15 minutos'. Solo maquetación, sin conexión con el backend; lo necesario se simula. No hay diseño responsivo: lo definimos nosotros."

## Referencias de diseño

Archivo de Figma "Seeker Side Proyects + Ajustes", página "Seeker Parking V.2 - Afiliados_V2".

| Pantalla | Nodo | Estado del diseño |
|----------|------|-------------------|
| 4.0 Ingreso al portal | [6047:10064](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=6047-10064) | Escritorio |
| 4.1.2 Activar cuenta: Creá tu contraseña (paso 1) | [8121:8815](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=8121-8815) | Escritorio |
| 4.1 Activar cuenta: Datos para cobrar (paso 2) | [8121:9005](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=8121-9005) | Escritorio |
| 4.1.3 Activar cuenta: Listo (paso 3) | [8121:8941](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=8121-8941) | Escritorio |
| Invitación vencida (dentro de 6.1) | [5357:26636](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=5357-26636) | Tarjeta con textos |
| Selector de afiliado | (no existe) | **Pendiente: lo entrega diseño** |
| Recuperar contraseña | (no existe) | **Pendiente: lo entrega diseño** |
| Activación sin paso 2 (rol Lectura, o afiliado con datos para cobrar ya cargados) | (no existe) | **Pendiente: lo entrega diseño** |
| Errores, bloqueo y vistas móviles | (no existe) | Se definen en esta feature |

## Clarifications

### Session 2026-12-16

- Q: Si la persona crea su contraseña en el paso 1 y cierra la página antes de terminar, ¿su cuenta ya queda activa? → A: Sí. La cuenta se activa y el enlace queda usado al terminar el paso 1; los datos para cobrar quedan pendientes y se completan desde Pagos.
- Q: Si se invita a otra persona con rol Admin o Finanzas, sin cuenta de Seeker, a un afiliado que ya tiene cargados sus datos para cobrar, ¿debe ver ese paso? → A: No. Crea su contraseña y pasa directo a "Listo".
- Q: Cuando una persona con varios afiliados vuelve a abrir el portal con la sesión iniciada, ¿debe elegir afiliado otra vez? → A: No. Entra directo al último afiliado elegido; el selector aparece solo al ingresar con email y contraseña.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Ingresar al portal (Priority: P1)

Una persona que ya tiene cuenta de Seeker escribe su email y contraseña en "Ingresá a tu panel de afiliado" y entra al panel de su afiliado.

**Why this priority**: Es la puerta de entrada; sin ella no se llega a ninguna otra sección.

**Independent Test**: Ingresar con un usuario simulado que pertenece a un solo afiliado y comprobar que llega al panel; repetir con credenciales incorrectas.

**Acceptance Scenarios**:

1. **Given** una persona con un solo afiliado, **When** ingresa credenciales válidas y pulsa "Ingresar", **Then** entra directamente al panel de ese afiliado.
2. **Given** la pantalla de ingreso, **When** envía el formulario con el email vacío o mal escrito, o sin contraseña, **Then** ve el error junto a cada campo y no se intenta el ingreso.
3. **Given** credenciales incorrectas, **When** pulsa "Ingresar", **Then** ve un mensaje genérico que no revela si falló el email o la contraseña, y conserva el email escrito.
4. **Given** un ingreso en curso, **When** todavía no hay respuesta, **Then** el botón indica que está procesando y no admite otro envío.

---

### User Story 2 - Activar la cuenta desde la invitación (Priority: P1)

Una persona invitada abre el enlace de su correo, ve la bienvenida con el nombre de su afiliado y completa tres pasos: "1. Contraseña", "2. Datos para cobrar" y "3. Listo".

**Why this priority**: Es la única forma en que un afiliado nuevo obtiene acceso.

**Independent Test**: Abrir un enlace simulado vigente, completar los pasos y comprobar el resumen y la entrada al panel, tanto con datos de cobro como eligiendo "Completar después".

**Acceptance Scenarios**:

1. **Given** un enlace vigente, **When** lo abre, **Then** ve el paso 1 con el nombre del afiliado y su correo de acceso en solo lectura.
2. **Given** el paso 1, **When** la contraseña tiene menos de 10 caracteres, no combina letras y números, no coincide con la repetición, o no aceptó los términos, **Then** ve el error correspondiente y no avanza.
3. **Given** el paso 1 válido, una persona con rol Admin o Finanzas y un afiliado sin datos para cobrar, **When** pulsa "Continuar", **Then** su cuenta queda activa con la sesión iniciada, el enlace queda usado, pasa al paso 2 y el indicador de progreso lo refleja.
4. **Given** el paso 2 con todos los datos válidos, **When** pulsa "Guardar y continuar", **Then** llega a "Tu cuenta está lista" con sus datos guardados, con RFC y CLABE enmascarados, y el aviso de revisión de Finanzas.
5. **Given** el paso 2, **When** pulsa "Completar después", **Then** llega al paso 3 sin que se validen ni guarden los campos, y el resumen indica que los datos para cobrar están pendientes y se completan desde Pagos.
6. **Given** el paso 3, **When** pulsa "Ir a mi panel", **Then** entra al panel con la sesión iniciada.
7. **Given** un enlace vigente cuyo correo ya tiene cuenta de Seeker, **When** lo abre, **Then** ve el ingreso con su email cargado y el aviso con el nombre del afiliado, y al ingresar accede a ese afiliado (o al selector, si tiene más de uno).
8. **Given** que terminó el paso 1 y cerró la página en el paso 2, **When** vuelve a abrir el enlace, **Then** ve que la invitación ya se utilizó y puede ir al ingreso; sus datos para cobrar siguen pendientes.
9. **Given** una persona invitada con rol Lectura, o un afiliado que ya tiene datos para cobrar, **When** completa el paso 1, **Then** pasa directo a "Listo" y no se le piden ni muestran esos datos.

---

### User Story 3 - Elegir con qué afiliado trabajar (Priority: P2)

Una persona que pertenece a varios afiliados elige con cuál trabajar después de ingresar.

**Why this priority**: Todo lo que se ve en el portal depende del afiliado elegido, pero afecta solo a quienes tienen más de uno.

**Independent Test**: Ingresar con un usuario simulado con dos o más afiliados, elegir uno y comprobar que el panel corresponde a ese afiliado.

**Acceptance Scenarios**:

1. **Given** credenciales válidas y más de un afiliado, **When** ingresa, **Then** ve la lista de sus afiliados antes de llegar al panel.
2. **Given** la lista, **When** elige un afiliado, **Then** entra al panel de ese afiliado.
3. **Given** que aún no eligió, **When** intenta abrir una sección privada, **Then** vuelve al selector.
4. **Given** una sesión iniciada con un afiliado ya elegido, **When** vuelve a abrir el portal, **Then** entra directo al panel de ese afiliado, sin ver el selector.
5. **Given** una cuenta sin ningún afiliado, **When** ingresa, **Then** ve un mensaje que explica que no tiene acceso y puede volver al ingreso.

---

### User Story 4 - Entender el bloqueo por intentos fallidos (Priority: P2)

Quien falla demasiadas veces ve por qué no puede ingresar y cuánto debe esperar.

**Why this priority**: Es un requisito de seguridad y evita consultas a soporte, pero no forma parte del camino principal.

**Independent Test**: Fallar 5 veces con un usuario simulado y comprobar el mensaje y el bloqueo.

**Acceptance Scenarios**:

1. **Given** 4 intentos fallidos seguidos, **When** falla el quinto, **Then** ve exactamente "Demasiados intentos. Probá de nuevo en 15 minutos".
2. **Given** una cuenta bloqueada, **When** intenta ingresar incluso con la contraseña correcta antes de los 15 minutos, **Then** sigue bloqueada y ve el mismo mensaje.
3. **Given** una cuenta bloqueada, **When** pasan 15 minutos, **Then** puede volver a intentar.

---

### User Story 5 - Resolver un enlace de invitación que no sirve (Priority: P3)

Quien abre un enlace vencido, usado o inválido entiende qué pasó y cómo seguir.

**Why this priority**: Evita callejones sin salida, aunque es un caso menos frecuente.

**Independent Test**: Abrir un enlace simulado de cada tipo y comprobar el mensaje y la acción ofrecida.

**Acceptance Scenarios**:

1. **Given** un enlace con más de 7 días, **When** lo abre, **Then** ve "Esta invitación venció", "Las invitaciones duran 7 días. Pedí una nueva y te llega por email." y el botón "Pedir nueva invitación".
2. **Given** la invitación vencida, **When** pide una nueva, **Then** ve la confirmación de que le llegará por email y no puede repetir el pedido de inmediato.
3. **Given** un enlace ya usado, **When** lo abre, **Then** ve que la invitación ya se utilizó y puede ir al ingreso.
4. **Given** un enlace inexistente o incompleto, **When** lo abre, **Then** ve que no es válido, sin datos del afiliado ni del correo.

### Edge Cases

- El enlace vence mientras la persona completa el paso 1: al pulsar "Continuar" ve el estado de invitación vencida. Después del paso 1 el vencimiento ya no la afecta.
- Recarga la página durante la activación: las contraseñas y los datos de cobro escritos no se recuperan; en el paso 1 empieza de nuevo; en el paso 2 el enlace ya figura como usado y los datos para cobrar quedan pendientes.
- Falla la conexión al ingresar, guardar o validar el enlace: ve un error con opción de reintentar y conserva lo escrito mientras no recargue.
- Adjunta un archivo que no es PDF o supera el tamaño máximo: ve el motivo y puede elegir otro.
- Pega la CLABE con espacios o el RFC en minúsculas: se normalizan antes de validar.
- Una persona con sesión iniciada abre la pantalla de ingreso: va directo al panel del último afiliado elegido, o al selector si aún no eligió.
- La persona ya no pertenece al último afiliado elegido: si le quedan otros, se aplica FR-007; si no, ve el mensaje de cuenta sin afiliados.
- Nombres de afiliado o razón social muy largos: se acomodan sin romper el diseño.

## Requirements *(mandatory)*

### Functional Requirements

**Ingreso (4.0)**

- **FR-001**: La pantalla MUST permitir ingresar con email y contraseña, e incluir "Recordarme", "¿Olvidaste tu contraseña?", "Ingresar" y el texto informativo del diseño.
- **FR-002**: El sistema MUST validar que el email tenga formato correcto y que la contraseña no esté vacía antes de enviar.
- **FR-003**: Ante credenciales incorrectas, el sistema MUST mostrar un mensaje genérico, sin revelar si el email existe.
- **FR-004**: Tras 5 intentos fallidos, el sistema MUST mostrar el bloqueo de 15 minutos con el texto exacto "Demasiados intentos. Probá de nuevo en 15 minutos".
- **FR-005**: Con "Recordarme" marcado, la sesión MUST mantenerse al cerrar y reabrir el navegador; sin marcar, MUST terminar al cerrarlo.
- **FR-006**: "¿Olvidaste tu contraseña?" MUST llevar a la recuperación de contraseña. Su pantalla está pendiente de diseño; hasta recibirla, el enlace MUST llevar a un aviso provisional.

**Selector de afiliado**

- **FR-007**: El sistema MUST llevar directo al panel a quien tiene un solo afiliado, y mostrar el selector, como pantalla intermedia entre el ingreso y el panel, a quien tiene más de uno cada vez que ingresa con email y contraseña. Mientras la sesión siga iniciada, MUST recordar el último afiliado elegido y no volver a preguntar. Su aspecto está pendiente de diseño.
- **FR-008**: El selector MUST mostrar el nombre de cada afiliado y el rol de la persona en él, y permitir cerrar sesión.
- **FR-009**: Las secciones privadas MUST ser inaccesibles sin sesión iniciada y afiliado elegido.

**Activación (4.1)**

- **FR-010**: El sistema MUST comprobar el enlace antes de mostrar el formulario y distinguir entre vigente, vencido (más de 7 días), ya usado (un solo uso) e inválido. El enlace MUST quedar usado, y la cuenta activa, al completar el paso 1.
- **FR-011**: La activación MUST mostrar el nombre del afiliado en la bienvenida y un indicador de los pasos que le corresponden (tres, o dos según FR-019) con el paso actual.
- **FR-012**: El paso 1 MUST mostrar el correo de acceso sin permitir editarlo, y pedir contraseña, repetición y aceptación de los términos del programa y el aviso de privacidad.
- **FR-013**: La contraseña MUST tener al menos 10 caracteres y combinar letras y números. La sugerencia de evitar el nombre o el correo se muestra como ayuda y no impide avanzar.
- **FR-014**: El paso 2 MUST pedir razón social, RFC (12 o 13 caracteres), régimen fiscal (lista), CLABE (18 dígitos) y constancia de situación fiscal (PDF). Todos son obligatorios para "Guardar y continuar".
- **FR-015**: El paso 2 MUST poder saltarse con "Completar después".
- **FR-016**: Tras elegir la constancia, el sistema MUST mostrar el nombre del archivo y permitir reemplazarlo o quitarlo.
- **FR-017**: El paso 3 MUST mostrar razón social, RFC y CLABE enmascarados (de la CLABE, solo los últimos 4 dígitos) y nombre de la constancia, junto con el aviso de revisión de Finanzas.
- **FR-018**: Si los datos para cobrar se saltaron, el paso 3 MUST indicarlo en lugar del resumen y omitir el aviso de revisión.
- **FR-019**: El paso 2 MUST mostrarse solo si la persona invitada tiene rol Admin o Finanzas y el afiliado aún no tiene datos para cobrar. En los demás casos se pasa de la contraseña a "Listo", sin pedir ni mostrar esos datos. Esta variante de dos pasos está pendiente de diseño.
- **FR-020**: Si el correo invitado ya tiene cuenta de Seeker, el enlace vigente MUST llevar al ingreso (4.0), sin pasar por los pasos de activación, con el email ya cargado y un aviso que nombre al afiliado (p. ej. "Ya tenés cuenta de Seeker. Ingresá para acceder a Ocesa"). Al ingresar, ese afiliado MUST figurar entre los suyos y se aplica FR-007.
- **FR-021**: Desde una invitación vencida se MUST poder pedir una nueva y ver la confirmación. El texto "¿El enlace venció? Pedí uno nuevo." del paso 1 MUST ofrecer la misma acción.

**Generales**

- **FR-022**: Las pantallas MUST respetar los textos, la jerarquía y el aspecto del diseño en escritorio.
- **FR-023**: Todas las pantallas MUST ser utilizables desde 320 px de ancho, sin desplazamiento horizontal: la tarjeta de ingreso ocupa el ancho disponible, el panel de bienvenida pasa a un encabezado compacto sobre el formulario, los campos en dos columnas y los botones se apilan, y el indicador de pasos sigue visible.
- **FR-024**: Los campos MUST tener etiqueta visible, los errores MUST anunciarse a lectores de pantalla y todo el flujo MUST poder completarse con teclado.
- **FR-025**: Contraseñas, enlaces de invitación, RFC y CLABE completos MUST NOT guardarse en el navegador ni aparecer en registros.
- **FR-026**: Todas las respuestas MUST ser simuladas, con casos reproducibles para: un afiliado, varios afiliados, ningún afiliado, credenciales incorrectas, bloqueo, error de conexión, y enlace vigente, vigente con cuenta de Seeker existente, vigente sin paso 2 (FR-019), vencido, usado e inválido.

### Key Entities

- **Usuario**: persona con cuenta de Seeker; tiene email y pertenece a cero o más afiliados.
- **Afiliado**: empresa asociada a Seeker (p. ej. Ocesa); tiene nombre.
- **Pertenencia**: relación entre usuario y afiliado, con un rol (Admin, Finanzas o Lectura).
- **Invitación**: enlace de un solo uso, con correo, afiliado, rol, vencimiento a 7 días y estado (vigente, vencida, usada, inválida).
- **Datos para cobrar**: razón social, RFC, régimen fiscal, CLABE y constancia fiscal de un afiliado; pueden estar pendientes, en revisión o validados.
- **Sesión**: acceso activo de un usuario, con el afiliado elegido.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Una persona con un solo afiliado llega al panel en menos de 30 segundos desde que abre el ingreso.
- **SC-002**: Una persona invitada completa la activación con datos de cobro en menos de 5 minutos, y en menos de 2 si los deja para después.
- **SC-003**: El 100 % de los casos simulados de FR-026 se puede reproducir y muestra su mensaje y una acción para continuar.
- **SC-004**: Todas las pantallas se usan sin desplazamiento horizontal ni contenido cortado a 320, 390, 768, 1024 y 1440 px.
- **SC-005**: A 1440 px, la revisión contra el diseño no encuentra diferencias de textos, estructura ni colores sin justificar.
- **SC-006**: El ingreso y la activación se completan de principio a fin solo con teclado.

## Assumptions

- **Alcance**: solo maquetación con respuestas simuladas. El envío de correos, la validación real del enlace y el bloqueo efectivo corresponden al backend.
- **Idioma**: se usan los textos exactos del diseño, con voseo ("Ingresá", "Probá"), aunque la convención del repo sea español de México/LatAm. Los textos nuevos siguen el mismo tono.
- **País**: solo se maquetan los datos de cobro de México. La nota sobre Argentina se muestra como texto, sin su formulario.
- **"Recordarme"**: el diseño muestra solo el texto; se agrega una casilla.
- **Diseños pendientes**: selector de afiliado, recuperación de contraseña y activación sin paso 2 se maquetan cuando diseño los entregue; si cambian el comportamiento descrito aquí, se actualiza la spec. El resto no depende de ellos.
- **Bloqueo y errores**: se diseñan con el estilo de la tarjeta de ingreso. El bloqueo muestra el mensaje fijo, sin cuenta regresiva.
- **Constancia**: PDF de hasta 10 MB; el límite definitivo lo confirma el backend.
- **Validación de RFC y CLABE**: solo longitud y tipo de caracteres; la verificación real es del backend.
- **Panel (4.2)**: aún no existe; el destino es una pantalla provisional que muestra el afiliado elegido.
- **Términos y aviso de privacidad**: faltan las direcciones de los documentos; los enlaces quedan provisionales.
- **Invitado con cuenta de Seeker**: completa los datos para cobrar después, desde Pagos. El backend vincula la cuenta con el afiliado.
- **Pendiente con negocio/legal**: ese invitado no pasa por la casilla de términos del programa de afiliados; falta definir dónde los acepta. No bloquea la maquetación.
- **Fuera de alcance**: vista compartida `/r/<token>` y su PIN (5.x, spec aparte), cambio de afiliado desde dentro del portal (por ahora se cambia cerrando sesión y volviendo a ingresar), edición posterior de datos de cobro (4.5 y 4.6) y pantallas del backoffice.
