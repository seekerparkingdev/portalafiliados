# Especificación: Ingreso al portal y activación de cuenta

**Rama**: `001-portal-access`

**Creada**: 2026-12-16

**Estado**: Implementada con datos simulados (2026-12-17). Incluye las variantes por rol de la activación. Pendiente: la conexión con el backend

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
| 4.0 Elegir afiliado | [8194:59777](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=8194-59777) | Escritorio |
| Menú para cambiar de afiliado (dentro de 4.2) | [8194:59990](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=8194-59990) | Escritorio |
| Cuenta sin ningún afiliado | (no existe) | Se define en esta feature, con la tarjeta del ingreso |
| Recuperar contraseña: pedir código, verificarlo, contraseña nueva y confirmación, con sus errores | [8175:55962](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=8175-55962) | Escritorio; incluye los dos emails, que envía el backend |
| 4.1 Activar cuenta, Argentina: Datos para cobrar (paso 2) | [8185:55965](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=8185-55965) | Escritorio |
| 4.1.3 Activar cuenta, Argentina: Listo (paso 3) | [8185:56024](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=8185-56024) | Escritorio |
| 4.1.3 Activar cuenta, Lectura: Listo, en dos pasos | [8185:56092](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=8185-56092) | Escritorio |
| 4.1.3 Activar cuenta: Listo con datos para cobrar pendientes (Admin y Finanzas) | [8216:1188](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=8216-1188) | Escritorio |
| Activación en dos pasos de Admin o Finanzas (afiliado con datos para cobrar ya cargados) | (no existe) | Se define en esta feature, con la pantalla de dos pasos de Lectura |
| Errores, bloqueo y vistas móviles | (no existe) | Se definen en esta feature |

## Aclaraciones

### Sesión 2026-12-16

- P: Si la persona crea su contraseña en el paso 1 y cierra la página antes de terminar, ¿su cuenta ya queda activa? → R: Sí. La cuenta se activa y el enlace queda usado al terminar el paso 1; los datos para cobrar quedan pendientes y se completan desde Pagos.
- P: Si se invita a otra persona con rol Admin o Finanzas, sin cuenta de Seeker, a un afiliado que ya tiene cargados sus datos para cobrar, ¿debe ver ese paso? → R: No. Crea su contraseña y pasa directo a "Listo".
- P: Cuando una persona con varios afiliados vuelve a abrir el portal con la sesión iniciada, ¿debe elegir afiliado otra vez? → R: No. Entra directo al último afiliado elegido; el selector aparece solo al ingresar con email y contraseña.
- P: Si se abre una invitación vigente para otro email en un navegador con una sesión iniciada, ¿qué pasa? → R: Se cierra la sesión abierta y sigue la activación o el ingreso de la persona invitada.
- P: ¿El bloqueo por 5 intentos fallidos se aplica también a emails sin cuenta? → R: Sí, a cualquier email, para no revelar cuáles tienen cuenta.
- P: En la recuperación de contraseña, ¿hay una pantalla "¡Listo!" entre pedir el código y escribirlo? → R: No. Diseño la quitó; se pasa directo a "Revisá tu email".
- P: ¿Qué regla de contraseña se usa, si la activación pedía 10 caracteres y la recuperación pide 8 con mayúsculas y minúsculas? → R: La misma en ambas: 8 caracteres o más, con letras, números, mayúsculas y minúsculas.
- P: ¿Cuánto dura el código y cuántos intentos admite? → R: 10 minutos y 5 intentos; después hay que pedir otro. El backend lo confirma.
- P: Después de verificar el código, ¿cuánto tiempo hay para crear la contraseña nueva? → R: 10 minutos propios, desde la verificación, y para un solo cambio. El backend lo confirma.
- P: Si se pulsa "Usar otro email" y se escribe el mismo, ¿se envía otro código? → R: No mientras dure la espera de 60 segundos: vuelve a la pantalla del código y la cuenta regresiva sigue.
- P: Si el código vence por el quinto intento antes de los 60 segundos, ¿se puede reenviar enseguida? → R: No. Se mantiene la espera, aunque el diseño muestre el botón con el código vencido.
- P: ¿Cómo sabe el portal si pide los datos para cobrar de México o los de Argentina? → R: Por una variable de entorno con valor `mx` o `ar`. Cada publicación del portal atiende a un solo país.
- P: ¿Qué se hace con la nota "En Argentina se piden CUIT…" de la pantalla de México? → R: Se quita, porque Argentina tiene su propia pantalla.
- P: ¿Qué se valida del CUIT y del CBU/CVU? → R: Solo la cantidad de dígitos, igual que con RFC y CLABE.

### Sesión 2026-12-17

- P: El diseño del selector trae también el menú del encabezado para cambiar de afiliado y cerrar sesión, que estaba fuera de alcance. ¿Se hace ahora? → R: Sí, sin los enlaces de navegación ni el panel (4.2).
- P: FR-008 pedía poder cerrar sesión desde el selector y el diseño no lo muestra. ¿Qué vale? → R: El diseño. Se cierra sesión desde el menú, después de elegir.
- P: ¿Qué ve quien no pertenece a ningún afiliado, si no hay diseño? → R: Un mensaje con la misma tarjeta y "Volver a ingresar", que cierra la sesión.
- P: ¿Cómo se nombra cada opción? → R: Como en el diseño: primer nombre y afiliado ("Ana · Ocesa"), y el rol como "Admin", "Finanzas" o "Solo lectura".
- P: El diseño de la activación en dos pasos es solo para Lectura. ¿Qué ve un Admin o Finanzas cuyo afiliado ya tiene datos para cobrar? → R: Los mismos dos pasos, con la bienvenida habitual y "Ya podés entrar a tu panel.", sin mencionar solo lectura.
- P: Con los datos pendientes, el diseño nombra el paso 2 "Datos de cobro" y en las demás pantallas "Datos para cobrar". ¿Cuál se usa? → R: Siempre "Datos para cobrar".
- P: Si se saltea el paso 2 y después se pulsa "Cargar datos ahora", ¿se recupera lo escrito? → R: No. El formulario vuelve vacío.
- P: ¿Qué bienvenida ve Lectura en el paso 1, si el diseño solo muestra "Listo"? → R: La misma bienvenida reducida en los dos pasos.
- P: ¿El aviso de datos para cobrar pendientes y "Cargar datos ahora" valen también para Argentina, si el diseño los muestra solo en México? → R: Sí, igual en los dos países.
- P: Si otra persona del mismo afiliado guarda los datos para cobrar mientras alguien completa el paso 2, ¿qué pasa al guardar? → R: No se reemplazan. Pasa a "Listo" con un aviso de que ya estaban cargados, sin mostrarlos.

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

Una persona invitada abre el enlace de su correo, ve la bienvenida con el nombre de su afiliado y completa tres pasos: "1. Contraseña", "2. Datos para cobrar" y "3. Listo". Si no le corresponde cargar los datos para cobrar, son dos: "1. Contraseña" y "2. Listo".

**Por qué esta prioridad**: Es la única forma en que un afiliado nuevo obtiene acceso.

**Prueba independiente**: Abrir un enlace simulado vigente, completar los pasos y comprobar el resumen y la entrada al panel, tanto con datos de cobro como eligiendo "Completar después". Repetir con una invitación de Lectura y con una de Admin o Finanzas cuyo afiliado ya tiene esos datos, y comprobar que son dos pasos.

**Escenarios de aceptación**:

1. **Dado** un enlace vigente, **Cuando** lo abre, **Entonces** ve el paso 1 con el nombre del afiliado y su correo de acceso en solo lectura.
2. **Dado** el paso 1, **Cuando** la contraseña tiene menos de 8 caracteres, no combina letras y números o mayúsculas y minúsculas, no coincide con la repetición, o no aceptó los términos, **Entonces** ve el error correspondiente y no avanza.
3. **Dado** el paso 1 válido, una persona con rol Admin o Finanzas y un afiliado sin datos para cobrar, **Cuando** pulsa "Continuar", **Entonces** su cuenta queda activa con la sesión iniciada, el enlace queda usado, pasa al paso 2 y el indicador de progreso lo refleja.
4. **Dado** el paso 2 con todos los datos válidos, **Cuando** pulsa "Guardar y continuar", **Entonces** llega a "Tu cuenta está lista" con sus datos guardados, con RFC y CLABE enmascarados (en Argentina, escenario 11), y el aviso de revisión de Finanzas.
5. **Dado** el paso 2, **Cuando** pulsa "Completar después", **Entonces** llega al paso 3 sin que se validen ni guarden los campos, y en lugar del resumen ve el aviso de que los datos para cobrar quedan pendientes, con "Ir a mi panel" y "Cargar datos ahora".
6. **Dado** el paso 3, **Cuando** pulsa "Ir a mi panel", **Entonces** entra al panel con la sesión iniciada.
7. **Dado** un enlace vigente cuyo correo ya tiene cuenta de Seeker, **Cuando** lo abre, **Entonces** ve el ingreso con su email cargado y el aviso con el nombre del afiliado, y al ingresar accede a ese afiliado (o al selector, si tiene más de uno).
8. **Dado** que terminó el paso 1 y cerró la página en el paso 2, **Cuando** vuelve a abrir el enlace, **Entonces** ve que la invitación ya se utilizó y puede ir al ingreso; sus datos para cobrar siguen pendientes.
9. **Dado** una persona invitada con rol Lectura, **Cuando** abre el enlace y completa el paso 1, **Entonces** ve un indicador de dos pasos y una bienvenida que no menciona facturación ni pagos, y pasa directo a "Listo", con "Tenés acceso de solo lectura." y sin nada sobre los datos para cobrar.
10. **Dado** el portal configurado para Argentina y el paso 2, **Cuando** lo abre, **Entonces** ve razón social, CUIT, condición frente al IVA, CBU / CVU y constancia de inscripción en ARCA, y ningún dato de México.
11. **Dado** el portal configurado para Argentina y el paso 2 con todos los datos válidos, **Cuando** pulsa "Guardar y continuar", **Entonces** ve el resumen con CUIT y CBU / CVU enmascarados, la condición frente al IVA y el aviso de que Finanzas revisa la constancia de ARCA.
12. **Dado** una persona invitada con rol Admin o Finanzas y un afiliado que ya tiene datos para cobrar, **Cuando** completa el paso 1, **Entonces** pasa directo a "Listo" con el indicador de dos pasos y la bienvenida habitual, sin que se le pidan ni muestren esos datos ni se mencione solo lectura.
13. **Dado** "Listo" con los datos para cobrar pendientes, **Cuando** pulsa "Cargar datos ahora", **Entonces** vuelve al paso 2 con el formulario vacío y puede guardarlo o saltearlo otra vez.
14. **Dado** el paso 2 y otra persona del mismo afiliado que ya guardó los datos para cobrar, **Cuando** pulsa "Guardar y continuar", **Entonces** llega a "Listo" con el aviso de que ya estaban cargados, sin resumen, sin ver esos datos y sin reemplazarlos.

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
6. **Dado** el panel de un afiliado y una persona con varios, **Cuando** abre el menú del encabezado y elige otro, **Entonces** pasa al panel de ese afiliado y el menú muestra su nombre y rol.
7. **Dado** el menú del encabezado, **Cuando** pulsa "Cerrar sesión", **Entonces** termina la sesión y vuelve al ingreso.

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

---

### Historia de usuario 6 - Recuperar la contraseña (Prioridad: P2)

Quien olvidó su contraseña pide un código por email, lo escribe y crea una contraseña nueva.

**Por qué esta prioridad**: Sin ella, quien olvida su contraseña depende de soporte para volver a entrar, pero no forma parte del camino principal.

**Prueba independiente**: Desde el login, pedir un código para un usuario simulado, verificarlo, crear la contraseña y volver al ingreso.

**Escenarios de aceptación**:

1. **Dado** el login, **Cuando** pulsa "¿Olvidaste tu contraseña?", **Entonces** ve la pantalla para escribir su email, con "Enviarme el código" y "Volver a ingresar".
2. **Dado** esa pantalla, **Cuando** envía el email vacío o mal escrito, **Entonces** ve el error en el campo y no se envía nada.
3. **Dado** un email con formato válido, tenga cuenta o no, **Cuando** pulsa "Enviarme el código", **Entonces** ve "Revisá tu email" con ese email y seis casillas para el código.
4. **Dado** "Revisá tu email", **Cuando** faltan dígitos, **Entonces** "Verificar código" está inactivo; **Cuando** completa o pega los seis, **Entonces** se activa.
5. **Dado** un código incorrecto, **Cuando** lo verifica, **Entonces** ve "El código no es correcto.", las casillas se vacían y puede intentar de nuevo.
6. **Dado** un código vencido, o 4 intentos incorrectos, **Cuando** lo verifica o falla el quinto, **Entonces** ve "El código venció. Pedí uno nuevo.".
7. **Dado** que terminó la espera para reenviar, **Cuando** pide otro código, **Entonces** ve "Te enviamos un código nuevo.", la espera vuelve a empezar y el código anterior deja de servir.
8. **Dado** un código correcto, **Cuando** lo verifica, **Entonces** ve "Creá una contraseña nueva" y cada requisito se marca al cumplirse.
9. **Dado** esa pantalla, **Cuando** falta algún requisito o la repetición no coincide, **Entonces** "Guardar contraseña" está inactivo y, si no coinciden, al salir del campo ve "Las contraseñas no coinciden".
10. **Dado** una contraseña válida, **Cuando** la guarda, **Entonces** ve "Cambiaste tu contraseña" y con "Ir a ingresar" vuelve al login.

### Casos límite


- El enlace vence mientras la persona completa el paso 1: al pulsar "Continuar" ve el estado de invitación vencida. Después del paso 1 el vencimiento ya no la afecta.
- Recarga la página durante la activación: las contraseñas y los datos de cobro escritos no se recuperan; en el paso 1 empieza de nuevo; en el paso 2, o en "Listo" con los datos pendientes, el enlace ya figura como usado y los datos para cobrar quedan pendientes.
- Falla la conexión al ingresar, guardar, validar el enlace o en cualquier paso de la recuperación de contraseña: ve un error con opción de reintentar y conserva lo escrito mientras no recargue.
- Adjunta un archivo que no es PDF o supera el tamaño máximo: ve el motivo y puede elegir otro.
- Pega la CLABE con espacios o el RFC en minúsculas: se normalizan antes de validar.
- Pega el CUIT con guiones ("30-12345678-7") o el CBU / CVU con espacios: se normalizan antes de validar.
- Una persona con sesión iniciada abre la pantalla de ingreso: va directo al panel del último afiliado elegido, o al selector si aún no eligió.
- La persona ya no pertenece al último afiliado elegido: si le quedan otros, se aplica FR-007; si no, ve el mensaje de cuenta sin afiliados.
- Se abre una invitación vigente para otro email con una sesión iniciada: se cierra esa sesión, se descartan sus datos y continúa la persona invitada. Si el enlace está vencido, usado o es inválido, o la invitación es para el mismo email, la sesión se mantiene.
- Cierra sesión sin conexión o con el servidor sin responder: sale igual y vuelve al ingreso.
- Tiene una sesión sin "Recordarme" en una pestaña y otra recordada en el mismo navegador: cambiar de afiliado en la primera no modifica la recordada.
- Llega tarde el rechazo de un pedido de una sesión ya cerrada: no cierra la sesión nueva.
- Nombres de afiliado o razón social muy largos: se acomodan sin romper el diseño.
- Recarga la página durante la recuperación de contraseña: empieza de nuevo desde el email.
- Pega el código completo, con o sin espacios: se reparte en las seis casillas.
- Pasan más de 10 minutos entre verificar el código y guardar la contraseña: al guardar, vuelve a "Revisá tu email" con "El código venció. Pedí uno nuevo.".
- Pulsa "Usar otro email": vuelve a la pantalla del email. Con un email distinto se envía otro código; con el mismo, antes de los 60 segundos, vuelve al código ya enviado y la espera sigue.
- Una persona con sesión iniciada abre la recuperación de contraseña: va al panel, igual que en el ingreso.

## Requisitos *(obligatorio)*

### Requisitos funcionales

**Ingreso (4.0)**

- **FR-001**: La pantalla DEBE permitir ingresar con email y contraseña, e incluir "Recordarme", "¿Olvidaste tu contraseña?" e "Ingresar". El texto informativo del diseño ("Es la misma cuenta de Seeker…") no se muestra, por decisión del usuario (2026-12-16).
- **FR-002**: El sistema DEBE validar que el email tenga formato correcto y que la contraseña no esté vacía antes de enviar.
- **FR-003**: Ante credenciales incorrectas, el sistema DEBE marcar los dos campos y mostrar bajo la contraseña "El email o la contraseña no coinciden.", sin revelar si el email existe.
- **FR-004**: Tras 5 intentos fallidos seguidos con un mismo email, tenga cuenta o no, el sistema DEBE mostrar el bloqueo de 15 minutos con el texto exacto "Demasiados intentos. Probá de nuevo en 15 minutos".
- **FR-005**: Con "Recordarme" marcado, la sesión DEBE mantenerse al cerrar y reabrir el navegador; sin marcar, DEBE valer solo en la pestaña donde se ingresó y terminar al cerrarla.
- **FR-006**: "¿Olvidaste tu contraseña?" DEBE llevar a la recuperación de contraseña (FR-029 a FR-035).

**Selector de afiliado**

- **FR-007**: El sistema DEBE llevar directo al panel a quien tiene un solo afiliado, y mostrar el selector, como pantalla intermedia entre el ingreso y el panel, a quien tiene más de uno cada vez que ingresa con email y contraseña. Mientras la sesión siga iniciada, DEBE recordar el último afiliado elegido y no volver a preguntar.
- **FR-008**: El selector DEBE mostrar "¿Con cuál querés trabajar?", una opción por afiliado con el primer nombre de la persona, el afiliado y el rol ("Admin", "Finanzas" o "Solo lectura"), y el texto que indica que se puede cambiar después desde el menú. No incluye "Cerrar sesión", como en el diseño.
- **FR-040**: Quien no pertenece a ningún afiliado DEBE ver "Tu cuenta no tiene acceso a ningún afiliado", la indicación de pedir acceso y "Volver a ingresar", que cierra la sesión.
- **FR-041**: Con un afiliado elegido, el encabezado DEBE mostrar las iniciales, el primer nombre y el afiliado, y abrir un menú con el perfil actual y su rol, la lista de afiliados con el actual marcado y "Cerrar sesión". Elegir otro afiliado DEBE llevar a su panel. Con un solo afiliado no se muestra la lista. El menú DEBE cerrarse con Escape, con un clic afuera o al salir de él con el teclado.

**Sesión**

- **FR-042**: "Cerrar sesión" DEBE terminar la sesión en el navegador de inmediato, sin esperar la respuesta del servidor y aunque no haya conexión. El aviso al servidor se envía en segundo plano.
- **FR-043**: Con "Recordarme" y el portal abierto en varias pestañas, si en una se cierra la sesión o ingresa otra persona, las demás DEBEN reflejarlo sin recargar y sin mostrar datos de la sesión anterior. Mientras la sesión sea la misma, cada pestaña conserva su afiliado.
- **FR-009**: Las secciones privadas DEBEN ser inaccesibles sin sesión iniciada y afiliado elegido.

**Activación (4.1)**

- **FR-010**: El sistema DEBE comprobar el enlace antes de mostrar el formulario y distinguir entre vigente, vencido (más de 7 días), ya usado (un solo uso) e inválido. El enlace DEBE quedar usado, y la cuenta activa, al completar el paso 1.
- **FR-011**: La activación DEBE mostrar el nombre del afiliado en la bienvenida y un indicador de los pasos que le corresponden (tres, o dos según FR-019) con el paso actual.
- **FR-012**: El paso 1 DEBE mostrar el correo de acceso sin permitir editarlo, y pedir contraseña, repetición y aceptación de los términos del programa y el aviso de privacidad.
- **FR-013**: La contraseña DEBE tener al menos 8 caracteres e incluir letras, números, mayúsculas y minúsculas, tanto en la activación como en la recuperación. Los textos del diseño de la activación que dicen "10 caracteres" pasan a decir "8 caracteres", y la ayuda menciona mayúsculas y minúsculas. La sugerencia de evitar el nombre o el correo se muestra como ayuda y no impide avanzar.
- **FR-014**: En México, el paso 2 DEBE pedir razón social, RFC (12 o 13 caracteres), régimen fiscal (lista), CLABE (18 dígitos) y constancia de situación fiscal (PDF). Todos son obligatorios para "Guardar y continuar".
- **FR-015**: El paso 2 DEBE poder saltarse con "Completar después".
- **FR-016**: Tras elegir la constancia, el sistema DEBE mostrar el nombre del archivo y permitir reemplazarlo o quitarlo.
- **FR-017**: En México, el paso 3 DEBE mostrar razón social, RFC y CLABE enmascarados (de la CLABE, solo los últimos 4 dígitos) y nombre de la constancia, junto con el aviso de revisión de Finanzas.
- **FR-018**: Si los datos para cobrar se saltaron, el paso 3 DEBE mostrar "Ya podés entrar a tu panel." y, en lugar del resumen y del aviso de revisión, el aviso "**Los datos para cobrar quedan pendientes de carga.** Podés cargarlos más adelante, pero hasta entonces no vas a poder subir facturas ni cobrar.". El paso 2 conserva el nombre "Datos para cobrar" en el indicador, aunque el diseño de esta pantalla diga "Datos de cobro". Vale para los dos países.
- **FR-045**: Con los datos pendientes, el paso 3 DEBE ofrecer "Ir a mi panel" como acción principal y "Cargar datos ahora" como secundaria, que vuelve al paso 2 con el formulario vacío.
- **FR-046**: Si al guardar el paso 2 el afiliado ya tiene datos para cobrar, porque otra persona los cargó mientras tanto, el sistema NO DEBE reemplazarlos ni mostrarlos. DEBE pasar a "Listo" con "Ya podés entrar a tu panel.", el aviso "Tu afiliado ya tenía cargados los datos para cobrar. No guardamos los que escribiste." e "Ir a mi panel", sin "Cargar datos ahora". El texto del aviso no está en el diseño; el comportamiento lo aprobó el usuario (2026-12-17).
- **FR-019**: El paso 2 DEBE mostrarse solo si la persona invitada tiene rol Admin o Finanzas y el afiliado aún no tiene datos para cobrar. En los demás casos la activación DEBE tener dos pasos, "1. Contraseña" y "2. Listo", sin pedir, mostrar ni mencionar esos datos. "Listo" DEBE mostrar "Tu cuenta está lista", "Ya podés entrar a tu panel." e "Ir a mi panel".
- **FR-044**: Para el rol Lectura, la bienvenida DEBE decir "Desde tu panel vas a ver las ventas de estacionamiento de tus eventos y tu comisión." y omitir "Facturación y pagos en un solo lugar", en los dos pasos, y "Listo" DEBE agregar "Tenés acceso de solo lectura.". Admin y Finanzas ven siempre la bienvenida habitual.
- **FR-020**: Si el correo invitado ya tiene cuenta de Seeker, el enlace vigente DEBE llevar al ingreso (4.0), sin pasar por los pasos de activación, con el email ya cargado y un aviso que nombre al afiliado (p. ej. "Ya tenés cuenta de Seeker. Ingresá para acceder a Ocesa"). Al ingresar, ese afiliado DEBE figurar entre los suyos y se aplica FR-007.
- **FR-021**: Desde una invitación vencida se DEBE poder pedir una nueva y ver la confirmación. El texto "¿El enlace venció? Pedí uno nuevo." del paso 1 DEBE ofrecer la misma acción. En la simulación, pedir una nueva no anula el enlace actual; el comportamiento real lo define el backend.
- **FR-036**: El país del portal DEBE definirse en la configuración de cada publicación, con valor `mx` o `ar`, y determinar los campos del paso 2 y el resumen del paso 3. Sin configurar, DEBE usarse México; un valor distinto DEBE impedir que el portal funcione con datos del país equivocado. La persona no elige el país ni ve datos del otro.
- **FR-037**: En Argentina, el paso 2 DEBE pedir razón social, CUIT (11 dígitos), condición frente al IVA (Responsable inscripto, Monotributo o Exento), CBU / CVU (22 dígitos) y constancia de inscripción en ARCA (PDF), con los textos de su diseño. Todos son obligatorios para "Guardar y continuar".
- **FR-038**: En Argentina, el paso 3 DEBE mostrar razón social, CUIT enmascarado (solo los 2 primeros dígitos y el último), condición frente al IVA, CBU / CVU enmascarado (solo los últimos 4 dígitos) y nombre de la constancia, junto con el aviso de que Finanzas revisa la constancia de ARCA.
- **FR-039**: El paso 2 de México NO DEBE mostrar la nota "En Argentina se piden CUIT, condición frente al IVA y CBU/CVU.", por decisión del usuario (2026-12-16), aunque siga en el diseño.

**Recuperar contraseña**

- **FR-029**: La primera pantalla DEBE pedir el email, validarlo como FR-002 y ofrecer "Enviarme el código" y "Volver a ingresar".
- **FR-030**: Tras pedir el código, el sistema DEBE mostrar "Revisá tu email" con el email escrito, tenga cuenta o no, sin revelar si existe.
- **FR-031**: El código DEBE tener 6 dígitos y escribirse en seis casillas, que avanzan solas y admiten pegarlo completo. "Verificar código" DEBE estar inactivo hasta completarlas.
- **FR-032**: El código DEBE vencer a los 10 minutos, al quinto intento incorrecto o al pedir otro. El sistema DEBE distinguir "El código no es correcto." de "El código venció. Pedí uno nuevo.", que se muestra desde el quinto intento. Verificarlo DEBE dar 10 minutos para crear la contraseña, válidos para un solo cambio.
- **FR-033**: La pantalla del código DEBE permitir reenviarlo tras una espera de 60 segundos, también si el código venció antes, con cuenta regresiva visible ("Reenviar código en 0:45"), confirmar el reenvío, usar otro email (sin acortar la espera si se escribe el mismo) y mostrar "¿No te llegó? Revisá tu bandeja de spam".
- **FR-034**: La pantalla de contraseña nueva DEBE mostrar los requisitos de FR-013 y marcar cada uno al cumplirse, pedir la repetición y avisar que al guardar se cierran las sesiones abiertas en otros dispositivos. "Guardar contraseña" DEBE estar inactivo hasta que todo sea válido. "Las contraseñas no coinciden" DEBE aparecer al salir del campo y, desde entonces, actualizarse al escribir.
- **FR-035**: Al guardar, el sistema DEBE mostrar "Cambiaste tu contraseña", con el texto del diseño y "Ir a ingresar", que lleva al login sin iniciar sesión.

**Generales**

- **FR-022**: Las pantallas DEBEN respetar los textos, la jerarquía y el aspecto del diseño en escritorio.
- **FR-023**: Todas las pantallas DEBEN ser utilizables desde 320 px de ancho, sin desplazamiento horizontal: la tarjeta de ingreso ocupa el ancho disponible, el panel de bienvenida pasa a un encabezado compacto sobre el formulario, los campos en dos columnas y los botones se apilan, y el indicador de pasos sigue visible.
- **FR-024**: Los campos DEBEN tener etiqueta visible, los errores DEBEN anunciarse a lectores de pantalla y todo el flujo DEBE poder completarse con teclado.
- **FR-025**: Contraseñas, códigos de recuperación, enlaces de invitación, RFC, CLABE, CUIT y CBU / CVU completos NO DEBEN guardarse en el almacenamiento de la aplicación ni aparecer en registros. La dirección del enlace en el historial del navegador queda fuera de este requisito.
- **FR-026**: Todas las respuestas DEBEN ser simuladas, con casos reproducibles para: un afiliado, varios afiliados, ningún afiliado, credenciales incorrectas, bloqueo, error de conexión, y enlace vigente, vigente con cuenta de Seeker existente, vigente sin paso 2 (uno de Lectura y otro de Admin o Finanzas con datos para cobrar ya cargados), vigente cuyos datos para cobrar carga otra persona durante el paso 2 (FR-046), vencido, usado e inválido. También para la recuperación: código correcto, incorrecto, vencido y reenviado, email sin cuenta y error de conexión en cada paso. La activación DEBE poder probarse en los dos países.
- **FR-027**: Los campos de contraseña DEBEN tener un botón para mostrar u ocultar lo escrito. El diseño lo incluye solo en la recuperación; en las demás pantallas lo aprobó el usuario.
- **FR-028**: Una dirección que no existe DEBE mostrar un mensaje que lo explique y la opción de ir al inicio. No está en el diseño; aprobado por el usuario.

### Entidades clave

- **Usuario**: persona con cuenta de Seeker; tiene email y pertenece a cero o más afiliados.
- **Afiliado**: empresa asociada a Seeker (p. ej. Ocesa); tiene nombre.
- **Pertenencia**: relación entre usuario y afiliado, con un rol (Admin, Finanzas o Lectura).
- **Código de recuperación**: 6 dígitos enviados por email, con vencimiento a 10 minutos y hasta 5 intentos.
- **Invitación**: enlace de un solo uso, con correo, afiliado, rol, vencimiento a 7 días y estado (vigente, vencida, usada, inválida).
- **Datos para cobrar**: datos fiscales y bancarios de un afiliado. En México: razón social, RFC, régimen fiscal, CLABE y constancia fiscal. En Argentina: razón social, CUIT, condición frente al IVA, CBU / CVU y constancia de ARCA; pueden estar pendientes, en revisión o validados.
- **Sesión**: acceso activo de un usuario, con el afiliado elegido.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: Una persona con un solo afiliado llega al panel en menos de 30 segundos desde que abre el ingreso.
- **SC-002**: Una persona invitada completa la activación con datos de cobro en menos de 5 minutos, y en menos de 2 si los deja para después.
- **SC-003**: El 100 % de los casos simulados de FR-026 se puede reproducir y muestra su mensaje y una acción para continuar.
- **SC-004**: Todas las pantallas se usan sin desplazamiento horizontal ni contenido cortado a 320, 390, 768, 1024 y 1440 px.
- **SC-005**: A 1440 px, la revisión contra el diseño no encuentra diferencias de textos, estructura ni colores sin justificar.
- **SC-006**: El ingreso, la activación y la recuperación de contraseña se completan de principio a fin solo con teclado.

## Supuestos

- **Alcance**: solo maquetación con respuestas simuladas. El envío de correos, la validación real del enlace y el bloqueo efectivo corresponden al backend.
- **Idioma**: se usan los textos exactos del diseño, con voseo ("Ingresá", "Probá"), aunque la convención del repo sea español de México/LatAm. Los textos nuevos siguen el mismo tono.
- **País**: se maquetan los datos para cobrar de México y Argentina. Lo demás del acceso (login, contraseña, enlaces y recuperación) es igual en los dos. Como cada publicación atiende a un solo país, hace falta una para México y otra para Argentina, y los enlaces de invitación deben apuntar a la que corresponde; lo resuelven el backend y el despliegue.
- **"Recordarme"**: el diseño muestra solo el texto; se agrega una casilla.
- **Activación en dos pasos**: el diseño muestra solo "Listo" de Lectura; el paso 1 usa la pantalla existente con el indicador de dos pasos y la bienvenida de su rol.
- **Bloqueo y errores**: se diseñan con el estilo de la tarjeta de ingreso. El bloqueo muestra el mensaje fijo, sin cuenta regresiva.
- **Recuperar contraseña**: los dos emails (código y aviso del cambio) y el cierre de las otras sesiones corresponden al backend. Cambiar la contraseña levanta el bloqueo por intentos (FR-004), porque la persona demostró que controla el correo; el backend lo confirma.
- **Texto informativo del login**: el diseño de la recuperación lo sigue mostrando, pero no se muestra (FR-001).
- **Datos para cobrar cargados por otra persona**: el backend detecta el caso y rechaza el segundo guardado; el portal solo refleja esa respuesta.
- **Constancia**: PDF de hasta 10 MB; el límite definitivo lo confirma el backend.
- **Validación de RFC, CLABE, CUIT y CBU / CVU**: solo longitud y tipo de caracteres; la verificación real es del backend.
- **Cierre de sesión**: si el aviso no llega al servidor, la sesión sigue siendo válida ahí hasta que venza; el vencimiento lo define el backend.
- **Panel (4.2)**: aún no existe; el destino es una pantalla provisional que muestra el afiliado elegido.
- **Términos y aviso de privacidad**: faltan las direcciones de los documentos; los enlaces quedan provisionales.
- **Invitado con cuenta de Seeker**: completa los datos para cobrar después, desde Pagos. El backend vincula la cuenta con el afiliado.
- **Pendiente con negocio/legal**: ese invitado no pasa por la casilla de términos del programa de afiliados; falta definir dónde los acepta. No bloquea la maquetación.
- **Fuera de alcance**: vista compartida `/r/<token>` y su PIN (5.x, spec aparte), enlaces de navegación del encabezado (llegan con el panel 4.2), edición posterior de datos de cobro (4.5 y 4.6) y pantallas del backoffice.
