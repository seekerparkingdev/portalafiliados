# Especificación: Ingreso al portal y activación de cuenta

**Rama**: `001-portal-access`

**Creada**: 2026-12-16

**Estado**: Borrador

**Pedido original**: "Cuenta de acceso: los usuarios ingresan con su cuenta de Seeker; si tienen acceso a más de un afiliado, eligen con cuál ingresar. Activación inicial: quienes reciben una invitación por primera vez acceden por un enlace único en su correo (pantalla 4.1), válido 7 días, para crear la contraseña y registrar los datos de cobro. Seguridad y bloqueo: ante demasiados intentos fallidos (LOGIN_LOCKED), el acceso se bloquea 15 minutos con el mensaje 'Demasiados intentos. Probá de nuevo en 15 minutos'. Solo maquetación, sin conexión con el backend; lo necesario se simula. No hay diseño responsivo: lo definimos nosotros."

## Referencias de diseño

Archivo de Figma "Seeker Side Proyects + Ajustes", página "Seeker Parking V.2 - Afiliados_V2".

| Pantalla | Nodo | Estado del diseño |
|----------|------|-------------------|
| 4.0 Ingreso al portal | [6047:10064](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=6047-10064) | Escritorio |
| 4.1.2 Activar cuenta: Creá tu contraseña (paso 1) | [8121:8815](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=8121-8815) | Escritorio |
| 4.1 Activar cuenta: Datos para cobrar (paso 2) | [8121:9005](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=8121-9005) | Escritorio |
| 4.1.3 Activar cuenta: Listo (paso 3) | [8121:8941](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=8121-8941) | Escritorio |
| Invitación vencida (dentro de 6.1) | [5357:26636](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=5357-26636) | Tarjeta con textos |
| Selector de afiliado, incluido el caso sin ningún afiliado | (no existe) | **Pendiente: lo entrega diseño** |
| Recuperar contraseña | (no existe) | **Pendiente: lo entrega diseño** |
| Activación sin paso 2 (rol Lectura, o afiliado con datos para cobrar ya cargados) | (no existe) | **Pendiente: lo entrega diseño** |
| Errores, bloqueo y vistas móviles | (no existe) | Se definen en esta feature |

## Aclaraciones

### Sesión 2026-12-16

- P: Si la persona crea su contraseña en el paso 1 y cierra la página antes de terminar, ¿su cuenta ya queda activa? → R: Sí. La cuenta se activa y el enlace queda usado al terminar el paso 1; los datos para cobrar quedan pendientes y se completan desde Pagos.
- P: Si se invita a otra persona con rol Admin o Finanzas, sin cuenta de Seeker, a un afiliado que ya tiene cargados sus datos para cobrar, ¿debe ver ese paso? → R: No. Crea su contraseña y pasa directo a "Listo".
- P: Cuando una persona con varios afiliados vuelve a abrir el portal con la sesión iniciada, ¿debe elegir afiliado otra vez? → R: No. Entra directo al último afiliado elegido; el selector aparece solo al ingresar con email y contraseña.
- P: Si se abre una invitación vigente para otro email en un navegador con una sesión iniciada, ¿qué pasa? → R: Se cierra la sesión abierta y sigue la activación o el ingreso de la persona invitada.
- P: ¿El bloqueo por 5 intentos fallidos se aplica también a emails sin cuenta? → R: Sí, a cualquier email, para no revelar cuáles tienen cuenta.

## Escenarios de usuario y pruebas *(obligatorio)*

### Historia de usuario 1 - Ingresar al portal (Prioridad: P1)

Una persona que ya tiene cuenta de Seeker escribe su email y contraseña en "Ingresá a tu panel de afiliado" y entra al panel de su afiliado.

**Por qué esta prioridad**: Es la puerta de entrada; sin ella no se llega a ninguna otra sección.

**Prueba independiente**: Ingresar con un usuario simulado que pertenece a un solo afiliado y comprobar que llega al panel; repetir con credenciales incorrectas.

**Escenarios de aceptación**:

1. **Dado** una persona con un solo afiliado, **Cuando** ingresa credenciales válidas y pulsa "Ingresar", **Entonces** entra directamente al panel de ese afiliado.
2. **Dado** la pantalla de ingreso, **Cuando** envía el formulario con el email vacío o mal escrito, o sin contraseña, **Entonces** ve el error junto a cada campo y no se intenta el ingreso.
3. **Dado** credenciales incorrectas, **Cuando** pulsa "Ingresar", **Entonces** ve un mensaje genérico que no revela si falló el email o la contraseña, y conserva el email escrito.
4. **Dado** un ingreso en curso, **Cuando** todavía no hay respuesta, **Entonces** el botón indica que está procesando y no admite otro envío.

---

### Historia de usuario 2 - Activar la cuenta desde la invitación (Prioridad: P1)

Una persona invitada abre el enlace de su correo, ve la bienvenida con el nombre de su afiliado y completa tres pasos: "1. Contraseña", "2. Datos para cobrar" y "3. Listo".

**Por qué esta prioridad**: Es la única forma en que un afiliado nuevo obtiene acceso.

**Prueba independiente**: Abrir un enlace simulado vigente, completar los pasos y comprobar el resumen y la entrada al panel, tanto con datos de cobro como eligiendo "Completar después".

**Escenarios de aceptación**:

1. **Dado** un enlace vigente, **Cuando** lo abre, **Entonces** ve el paso 1 con el nombre del afiliado y su correo de acceso en solo lectura.
2. **Dado** el paso 1, **Cuando** la contraseña tiene menos de 10 caracteres, no combina letras y números, no coincide con la repetición, o no aceptó los términos, **Entonces** ve el error correspondiente y no avanza.
3. **Dado** el paso 1 válido, una persona con rol Admin o Finanzas y un afiliado sin datos para cobrar, **Cuando** pulsa "Continuar", **Entonces** su cuenta queda activa con la sesión iniciada, el enlace queda usado, pasa al paso 2 y el indicador de progreso lo refleja.
4. **Dado** el paso 2 con todos los datos válidos, **Cuando** pulsa "Guardar y continuar", **Entonces** llega a "Tu cuenta está lista" con sus datos guardados, con RFC y CLABE enmascarados, y el aviso de revisión de Finanzas.
5. **Dado** el paso 2, **Cuando** pulsa "Completar después", **Entonces** llega al paso 3 sin que se validen ni guarden los campos, y el resumen indica que los datos para cobrar están pendientes y se completan desde Pagos.
6. **Dado** el paso 3, **Cuando** pulsa "Ir a mi panel", **Entonces** entra al panel con la sesión iniciada.
7. **Dado** un enlace vigente cuyo correo ya tiene cuenta de Seeker, **Cuando** lo abre, **Entonces** ve el ingreso con su email cargado y el aviso con el nombre del afiliado, y al ingresar accede a ese afiliado (o al selector, si tiene más de uno).
8. **Dado** que terminó el paso 1 y cerró la página en el paso 2, **Cuando** vuelve a abrir el enlace, **Entonces** ve que la invitación ya se utilizó y puede ir al ingreso; sus datos para cobrar siguen pendientes.
9. **Dado** una persona invitada con rol Lectura, o un afiliado que ya tiene datos para cobrar, **Cuando** completa el paso 1, **Entonces** pasa directo a "Listo" y no se le piden ni muestran esos datos.

---

### Historia de usuario 3 - Elegir con qué afiliado trabajar (Prioridad: P2)

Una persona que pertenece a varios afiliados elige con cuál trabajar después de ingresar.

**Por qué esta prioridad**: Todo lo que se ve en el portal depende del afiliado elegido, pero afecta solo a quienes tienen más de uno.

**Prueba independiente**: Ingresar con un usuario simulado con dos o más afiliados, elegir uno y comprobar que el panel corresponde a ese afiliado.

**Escenarios de aceptación**:

1. **Dado** credenciales válidas y más de un afiliado, **Cuando** ingresa, **Entonces** ve la lista de sus afiliados antes de llegar al panel.
2. **Dado** la lista, **Cuando** elige un afiliado, **Entonces** entra al panel de ese afiliado.
3. **Dado** que aún no eligió, **Cuando** intenta abrir una sección privada, **Entonces** vuelve al selector.
4. **Dado** una sesión iniciada con un afiliado ya elegido, **Cuando** vuelve a abrir el portal, **Entonces** entra directo al panel de ese afiliado, sin ver el selector.
5. **Dado** una cuenta sin ningún afiliado, **Cuando** ingresa, **Entonces** ve un mensaje que explica que no tiene acceso y puede volver al ingreso.

---

### Historia de usuario 4 - Entender el bloqueo por intentos fallidos (Prioridad: P2)

Quien falla demasiadas veces ve por qué no puede ingresar y cuánto debe esperar.

**Por qué esta prioridad**: Es un requisito de seguridad y evita consultas a soporte, pero no forma parte del camino principal.

**Prueba independiente**: Fallar 5 veces con un usuario simulado y comprobar el mensaje y el bloqueo.

**Escenarios de aceptación**:

1. **Dado** 4 intentos fallidos seguidos, **Cuando** falla el quinto, **Entonces** ve exactamente "Demasiados intentos. Probá de nuevo en 15 minutos".
2. **Dado** una cuenta bloqueada, **Cuando** intenta ingresar incluso con la contraseña correcta antes de los 15 minutos, **Entonces** sigue bloqueada y ve el mismo mensaje.
3. **Dado** una cuenta bloqueada, **Cuando** pasan 15 minutos, **Entonces** puede volver a intentar.

---

### Historia de usuario 5 - Resolver un enlace de invitación que no sirve (Prioridad: P3)

Quien abre un enlace vencido, usado o inválido entiende qué pasó y cómo seguir.

**Por qué esta prioridad**: Evita callejones sin salida, aunque es un caso menos frecuente.

**Prueba independiente**: Abrir un enlace simulado de cada tipo y comprobar el mensaje y la acción ofrecida.

**Escenarios de aceptación**:

1. **Dado** un enlace con más de 7 días, **Cuando** lo abre, **Entonces** ve "Esta invitación venció", "Las invitaciones duran 7 días. Pedí una nueva y te llega por email." y el botón "Pedir nueva invitación".
2. **Dado** la invitación vencida, **Cuando** pide una nueva, **Entonces** ve la confirmación de que le llegará por email y no puede repetir el pedido de inmediato.
3. **Dado** un enlace ya usado, **Cuando** lo abre, **Entonces** ve que la invitación ya se utilizó y puede ir al ingreso.
4. **Dado** un enlace inexistente o incompleto, **Cuando** lo abre, **Entonces** ve que no es válido, sin datos del afiliado ni del correo.

### Casos límite

- El enlace vence mientras la persona completa el paso 1: al pulsar "Continuar" ve el estado de invitación vencida. Después del paso 1 el vencimiento ya no la afecta.
- Recarga la página durante la activación: las contraseñas y los datos de cobro escritos no se recuperan; en el paso 1 empieza de nuevo; en el paso 2 el enlace ya figura como usado y los datos para cobrar quedan pendientes.
- Falla la conexión al ingresar, guardar o validar el enlace: ve un error con opción de reintentar y conserva lo escrito mientras no recargue.
- Adjunta un archivo que no es PDF o supera el tamaño máximo: ve el motivo y puede elegir otro.
- Pega la CLABE con espacios o el RFC en minúsculas: se normalizan antes de validar.
- Una persona con sesión iniciada abre la pantalla de ingreso: va directo al panel del último afiliado elegido, o al selector si aún no eligió.
- La persona ya no pertenece al último afiliado elegido: si le quedan otros, se aplica FR-007; si no, ve el mensaje de cuenta sin afiliados.
- Se abre una invitación vigente para otro email con una sesión iniciada: se cierra esa sesión, se descartan sus datos y continúa la persona invitada. Si el enlace está vencido, usado o es inválido, o la invitación es para el mismo email, la sesión se mantiene.
- Nombres de afiliado o razón social muy largos: se acomodan sin romper el diseño.

## Requisitos *(obligatorio)*

### Requisitos funcionales

**Ingreso (4.0)**

- **FR-001**: La pantalla DEBE permitir ingresar con email y contraseña, e incluir "Recordarme", "¿Olvidaste tu contraseña?" e "Ingresar". El texto informativo del diseño ("Es la misma cuenta de Seeker…") no se muestra, por decisión del usuario (2026-12-16).
- **FR-002**: El sistema DEBE validar que el email tenga formato correcto y que la contraseña no esté vacía antes de enviar.
- **FR-003**: Ante credenciales incorrectas, el sistema DEBE mostrar un mensaje genérico, sin revelar si el email existe.
- **FR-004**: Tras 5 intentos fallidos seguidos con un mismo email, tenga cuenta o no, el sistema DEBE mostrar el bloqueo de 15 minutos con el texto exacto "Demasiados intentos. Probá de nuevo en 15 minutos".
- **FR-005**: Con "Recordarme" marcado, la sesión DEBE mantenerse al cerrar y reabrir el navegador; sin marcar, DEBE terminar al cerrarlo.
- **FR-006**: "¿Olvidaste tu contraseña?" DEBE llevar a la recuperación de contraseña. Su pantalla está pendiente de diseño; hasta recibirla, el enlace DEBE llevar a un aviso provisional.

**Selector de afiliado**

- **FR-007**: El sistema DEBE llevar directo al panel a quien tiene un solo afiliado, y mostrar el selector, como pantalla intermedia entre el ingreso y el panel, a quien tiene más de uno cada vez que ingresa con email y contraseña. Mientras la sesión siga iniciada, DEBE recordar el último afiliado elegido y no volver a preguntar. La pantalla está pendiente de diseño; hasta recibirla, quien tiene varios afiliados o ninguno DEBE ver un aviso provisional con la opción de cerrar sesión.
- **FR-008**: El selector DEBE mostrar el nombre de cada afiliado y el rol de la persona en él, y permitir cerrar sesión. Se implementa cuando llegue su diseño.
- **FR-009**: Las secciones privadas DEBEN ser inaccesibles sin sesión iniciada y afiliado elegido.

**Activación (4.1)**

- **FR-010**: El sistema DEBE comprobar el enlace antes de mostrar el formulario y distinguir entre vigente, vencido (más de 7 días), ya usado (un solo uso) e inválido. El enlace DEBE quedar usado, y la cuenta activa, al completar el paso 1.
- **FR-011**: La activación DEBE mostrar el nombre del afiliado en la bienvenida y un indicador de los pasos que le corresponden (tres, o dos según FR-019) con el paso actual.
- **FR-012**: El paso 1 DEBE mostrar el correo de acceso sin permitir editarlo, y pedir contraseña, repetición y aceptación de los términos del programa y el aviso de privacidad.
- **FR-013**: La contraseña DEBE tener al menos 10 caracteres y combinar letras y números. La sugerencia de evitar el nombre o el correo se muestra como ayuda y no impide avanzar.
- **FR-014**: El paso 2 DEBE pedir razón social, RFC (12 o 13 caracteres), régimen fiscal (lista), CLABE (18 dígitos) y constancia de situación fiscal (PDF). Todos son obligatorios para "Guardar y continuar".
- **FR-015**: El paso 2 DEBE poder saltarse con "Completar después".
- **FR-016**: Tras elegir la constancia, el sistema DEBE mostrar el nombre del archivo y permitir reemplazarlo o quitarlo.
- **FR-017**: El paso 3 DEBE mostrar razón social, RFC y CLABE enmascarados (de la CLABE, solo los últimos 4 dígitos) y nombre de la constancia, junto con el aviso de revisión de Finanzas.
- **FR-018**: Si los datos para cobrar se saltaron, el paso 3 DEBE indicarlo en lugar del resumen y omitir el aviso de revisión.
- **FR-019**: El paso 2 DEBE mostrarse solo si la persona invitada tiene rol Admin o Finanzas y el afiliado aún no tiene datos para cobrar. En los demás casos se pasa de la contraseña a "Listo", sin pedir ni mostrar esos datos. Esta variante de dos pasos está pendiente de diseño; hasta recibirla, al abrir esos enlaces DEBE mostrarse un aviso provisional.
- **FR-020**: Si el correo invitado ya tiene cuenta de Seeker, el enlace vigente DEBE llevar al ingreso (4.0), sin pasar por los pasos de activación, con el email ya cargado y un aviso que nombre al afiliado (p. ej. "Ya tenés cuenta de Seeker. Ingresá para acceder a Ocesa"). Al ingresar, ese afiliado DEBE figurar entre los suyos y se aplica FR-007.
- **FR-021**: Desde una invitación vencida se DEBE poder pedir una nueva y ver la confirmación. El texto "¿El enlace venció? Pedí uno nuevo." del paso 1 DEBE ofrecer la misma acción. En la simulación, pedir una nueva no anula el enlace actual; el comportamiento real lo define el backend.

**Generales**

- **FR-022**: Las pantallas DEBEN respetar los textos, la jerarquía y el aspecto del diseño en escritorio.
- **FR-023**: Todas las pantallas DEBEN ser utilizables desde 320 px de ancho, sin desplazamiento horizontal: la tarjeta de ingreso ocupa el ancho disponible, el panel de bienvenida pasa a un encabezado compacto sobre el formulario, los campos en dos columnas y los botones se apilan, y el indicador de pasos sigue visible.
- **FR-024**: Los campos DEBEN tener etiqueta visible, los errores DEBEN anunciarse a lectores de pantalla y todo el flujo DEBE poder completarse con teclado.
- **FR-025**: Contraseñas, enlaces de invitación, RFC y CLABE completos NO DEBEN guardarse en el almacenamiento de la aplicación ni aparecer en registros. La dirección del enlace en el historial del navegador queda fuera de este requisito.
- **FR-026**: Todas las respuestas DEBEN ser simuladas, con casos reproducibles para: un afiliado, varios afiliados, ningún afiliado, credenciales incorrectas, bloqueo, error de conexión, y enlace vigente, vigente con cuenta de Seeker existente, vigente sin paso 2 (FR-019), vencido, usado e inválido.
- **FR-027**: Los campos de contraseña DEBEN tener un botón para mostrar u ocultar lo escrito. No está en el diseño; aprobado por el usuario.
- **FR-028**: Una dirección que no existe DEBE mostrar un mensaje que lo explique y la opción de ir al inicio. No está en el diseño; aprobado por el usuario.

### Entidades clave

- **Usuario**: persona con cuenta de Seeker; tiene email y pertenece a cero o más afiliados.
- **Afiliado**: empresa asociada a Seeker (p. ej. Ocesa); tiene nombre.
- **Pertenencia**: relación entre usuario y afiliado, con un rol (Admin, Finanzas o Lectura).
- **Invitación**: enlace de un solo uso, con correo, afiliado, rol, vencimiento a 7 días y estado (vigente, vencida, usada, inválida).
- **Datos para cobrar**: razón social, RFC, régimen fiscal, CLABE y constancia fiscal de un afiliado; pueden estar pendientes, en revisión o validados.
- **Sesión**: acceso activo de un usuario, con el afiliado elegido.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: Una persona con un solo afiliado llega al panel en menos de 30 segundos desde que abre el ingreso.
- **SC-002**: Una persona invitada completa la activación con datos de cobro en menos de 5 minutos, y en menos de 2 si los deja para después.
- **SC-003**: El 100 % de los casos simulados de FR-026 se puede reproducir y muestra su mensaje y una acción para continuar.
- **SC-004**: Todas las pantallas se usan sin desplazamiento horizontal ni contenido cortado a 320, 390, 768, 1024 y 1440 px.
- **SC-005**: A 1440 px, la revisión contra el diseño no encuentra diferencias de textos, estructura ni colores sin justificar.
- **SC-006**: El ingreso y la activación se completan de principio a fin solo con teclado.

## Supuestos

- **Alcance**: solo maquetación con respuestas simuladas. El envío de correos, la validación real del enlace y el bloqueo efectivo corresponden al backend.
- **Idioma**: se usan los textos exactos del diseño, con voseo ("Ingresá", "Probá"), aunque la convención del repo sea español de México/LatAm. Los textos nuevos siguen el mismo tono.
- **País**: solo se maquetan los datos de cobro de México. La nota sobre Argentina se muestra como texto, sin su formulario.
- **"Recordarme"**: el diseño muestra solo el texto; se agrega una casilla.
- **Diseños pendientes**: selector de afiliado, recuperación de contraseña y activación sin paso 2 se maquetan cuando diseño los entregue; mientras tanto muestran un aviso provisional, y los escenarios que dependen de ellos se validan recién entonces. Si cambian el comportamiento descrito aquí, se actualiza la spec. El resto no depende de ellos.
- **Bloqueo y errores**: se diseñan con el estilo de la tarjeta de ingreso. El bloqueo muestra el mensaje fijo, sin cuenta regresiva.
- **Constancia**: PDF de hasta 10 MB; el límite definitivo lo confirma el backend.
- **Validación de RFC y CLABE**: solo longitud y tipo de caracteres; la verificación real es del backend.
- **Panel (4.2)**: aún no existe; el destino es una pantalla provisional que muestra el afiliado elegido.
- **Términos y aviso de privacidad**: faltan las direcciones de los documentos; los enlaces quedan provisionales.
- **Invitado con cuenta de Seeker**: completa los datos para cobrar después, desde Pagos. El backend vincula la cuenta con el afiliado.
- **Pendiente con negocio/legal**: ese invitado no pasa por la casilla de términos del programa de afiliados; falta definir dónde los acepta. No bloquea la maquetación.
- **Fuera de alcance**: vista compartida `/r/<token>` y su PIN (5.x, spec aparte), cambio de afiliado desde dentro del portal y cierre de sesión desde el panel (llegan con el diseño del panel 4.2; hasta entonces, para salir hay que borrar los datos del sitio), edición posterior de datos de cobro (4.5 y 4.6) y pantallas del backoffice.
