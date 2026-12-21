# Especificación: Cuenta y equipo

**Rama**: `008-account-team`

**Creada**: 2026-12-21

**Estado**: Borrador, sin aclaraciones pendientes

**Pedido original**: "Cuenta y equipo (pantalla 4.8, ruta /partners/cuenta): el afiliado autogestiona sus datos fiscales y bancarios para cobrar, y su Admin gestiona los usuarios y permisos del portal sin intervención de Seeker. Todos ven los datos fiscales y la cuenta enmascarada; Admin y Finanzas completan o actualizan los datos bancarios (CLABE / CBU); solo Admin ve el equipo e invita, cambia el rol o desactiva usuarios. Admin de Seeker en «Ver como afiliado» ve en solo lectura y queda registrado. Datos visibles: nombre comercial, país, razón social, RFC / CUIT, régimen o condición frente al IVA, constancia fiscal (PDF) y cuenta de cobro enmascarada. Si se omitieron al activar la cuenta, «Completar datos para cobrar» con el formulario completo; si ya están, «Actualizar datos bancarios» cambia la CLABE / CBU, sin pedir la contraseña, con confirmación por email y pagos en espera 24 h (BANK_CHANGE). El equipo lista email, rol y estado (Activo, Invitación pendiente, Invitación vencida, Desactivado). Invitar pide email y rol; si el email ya está en el equipo, USER_EXISTS; la invitación es de un solo uso y dura 7 días; si vence, el Admin puede reenviarla. Si el afiliado ya tiene datos para cobrar, el invitado se saltea ese paso en la activación. Cambiar el rol o desactivar sin borrar el historial; no se puede quitar el rol Admin ni desactivar al único Admin activo (ROLE_LAST_ADMIN). Pendiente de diseño: «Editar datos» e «Invitar usuario», la constancia fiscal una vez cargada y si la primera carga de la cuenta también dispara el email y las 24 h."

## Referencias de diseño

Archivo de Figma "Seeker Side Proyects + Ajustes", página "Seeker Parking V.2 - Afiliados_V2".

| Pantalla | Nodo | Estado del diseño |
|----------|------|-------------------|
| 4.8 Cuenta y equipo | [6047:10319](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=6047-10319) | Escritorio, México, rol Admin, equipo de 3 personas, datos para cobrar cargados |
| 4.6 Panel móvil | 5684:19540 | Barra inferior: Panel, Links, Ventas, Pagos (sin Cuenta) |
| Versión para celular, Argentina, roles Finanzas y Lectura, datos para cobrar pendientes, cuenta en espera, invitar, cambiar rol, quitar, invitación vencida, desactivado, carga, error y vacío | (no existe) | Se definen en esta feature |

**Lo que muestra el diseño**: en el encabezado, una sección nueva "Cuenta" (marcada); el título "Cuenta y equipo"; a la izquierda, "Usuarios de tu equipo" con el botón "+ Invitar usuario", el texto "Solo el rol Admin puede invitar o quitar usuarios.", una tabla con Nombre, Email, Rol, Estado y una columna de acciones ("Ana Torres (vos)" Admin Activo sin acción; "Juan Pérez" Finanzas Activo con "Quitar"; "Lucía Ruiz" Lectura "Invitación pendiente" con "Reenviar") y la nota "Admin: todo, incluido equipo y datos de cobro. Finanzas: ver todo, subir facturas y editar datos de cobro. Lectura: solo ver. Ningún rol ve el % ni la base de la comisión."; a la derecha, "Datos de la empresa y cobro" (Razón social, RFC, Régimen fiscal, Cuenta de cobro "CLABE terminada en 4821", Constancia fiscal "constancia_2026.pdf"), el botón "Editar datos" y la nota "Cambiar la CLABE o el CBU pide confirmar por email y bloquea pagos por 24 h."; debajo, "Notificaciones" con tres interruptores: "Resumen semanal de resultados" ("Los lunes por email.", encendido), "Avisos de pagos y facturas" (encendido) y "Links por vencer" ("7 días antes.", apagado).

**Diferencias con el pedido**:
- El pedido nombra "nombre comercial" y "país" entre los datos visibles; el diseño no los muestra (el nombre del afiliado ya está en el encabezado y el país lo define el portal). Esta spec sigue el diseño.
- El pedido dice que invitar pide email y rol; el diseño muestra el nombre de una persona con la invitación pendiente, y la activación (spec 001) no pide el nombre. Esta spec pide nombre, email y rol al invitar.
- El pedido permite cambiar el rol; el diseño no muestra cómo. La forma se propone en el plan.
- El pedido no menciona las notificaciones; el diseño sí. Esta spec las incluye como el diseño (FR-028 a FR-030).
- El pedido separa «Completar datos para cobrar» y «Actualizar datos bancarios»; el diseño tiene un solo "Editar datos". Qué cambia ese botón queda pendiente (FR-008).
- El pedido dice "desactivar"; el diseño dice "Quitar". Esta spec usa "Quitar" en el botón y "Desactivado" como estado.

## Aclaraciones

### Sesión 2026-12-21

- P: El diseño tiene "Notificaciones" con tres interruptores y el documento funcional no las menciona; ¿entran? → R: sí, como el diseño. Cada persona elige sus avisos para el afiliado elegido, con los tres roles (FR-028 a FR-030). Va al documento "Dudas afiliados" como duda resuelta.
- P: ¿El modo «Ver como afiliado» de un Admin de Seeker es parte de esta feature? → R: no; es una feature aparte porque abarca todo el portal (FR-003).
- P: Con los datos cargados, ¿qué cambia "Editar datos"? → R: queda pendiente de producto. Por ahora el botón se ve como el diseño y muestra el aviso provisional del portal; la CLABE / CBU se sigue cambiando desde Pagos (FR-008). Va al documento "Dudas afiliados" como duda pendiente.
- P: Al invitar, ¿qué se pide, si el documento dice email y rol y el diseño muestra el nombre de una invitación pendiente? → R: nombre, email y rol (FR-015).
- P: Con una invitación pendiente o vencida, ¿qué puede hacer el Admin? → R: solo "Reenviar", como el diseño; no se cancela ni se cambia su rol (FR-017, FR-018).
- P: En el celular, ¿cómo se llega a Cuenta y equipo, si la barra inferior tiene cuatro secciones? → R: desde el menú de la cuenta del encabezado; la barra queda como el diseño (FR-001).
- P: Sin «Comisión y pagos», ¿se muestra "Datos de la empresa y cobro"? → R: no; la sección queda con el equipo (Admin) y las notificaciones (FR-005).

## Escenarios de usuario y pruebas *(obligatorio)*

### Historia de usuario 1 - Ver los datos de la empresa y de cobro (Prioridad: P1)

Una persona del afiliado entra a Cuenta y equipo y ve con qué datos fiscales y con qué cuenta le paga Seeker.

**Por qué esta prioridad**: es lo único que ven los tres roles; sin estos datos no se puede facturar ni cobrar.

**Prueba independiente**: abrir Cuenta y equipo con cada rol, en México y Argentina, con datos cargados y pendientes.

**Escenarios de aceptación**:

1. **Dado** un afiliado de México con los datos cargados, **Cuando** abre Cuenta y equipo, **Entonces** ve "Datos de la empresa y cobro" con Razón social, RFC, Régimen fiscal, "CLABE terminada en <4 dígitos>" y el nombre de la constancia fiscal, como el diseño.
2. **Dado** un afiliado de Argentina, **Cuando** abre Cuenta y equipo, **Entonces** ve CUIT, condición frente al IVA y "CBU / CVU terminado en <4 dígitos>".
3. **Dado** el rol Lectura, **Cuando** abre Cuenta y equipo, **Entonces** ve los datos de la empresa y cobro, pero no "Editar datos" ni "Completar datos para cobrar", y no ve el equipo.
4. **Dado** una cuenta cambiada en las últimas 24 h, **Cuando** abre Cuenta y equipo, **Entonces** ve hasta cuándo quedan en espera los pagos.
5. **Dado** el portal en el celular, **Cuando** la persona quiere ir a Cuenta y equipo, **Entonces** la encuentra en el menú de la cuenta del encabezado.

---

### Historia de usuario 2 - Completar los datos para cobrar (Prioridad: P1)

Admin o Finanzas completan los datos que dejaron pendientes al activar la cuenta.

**Por qué esta prioridad**: sin datos para cobrar Seeker no puede pagar.

**Prueba independiente**: completar datos pendientes, pulsar "Editar datos" con los datos cargados y probar con Lectura.

**Escenarios de aceptación**:

1. **Dado** datos para cobrar pendientes, **Cuando** Admin o Finanzas abren Cuenta y equipo, **Entonces** en lugar de los datos ven que faltan y "Completar datos para cobrar", que abre el mismo formulario de la activación.
2. **Dado** el formulario completo y válido, **Cuando** guarda, **Entonces** vuelve a Cuenta y equipo con los datos cargados y un aviso de que se guardaron.
3. **Dado** un formulario con una CLABE de menos de 18 dígitos (o un CBU / CVU de menos de 22), **Cuando** guarda, **Entonces** ve el error del campo y no se envía nada.
4. **Dado** datos cargados, **Cuando** Admin o Finanzas pulsan "Editar datos", **Entonces** ven el aviso provisional de que esa opción todavía no está disponible, sin que cambie nada.

---

### Historia de usuario 3 - Ver el equipo e invitar personas (Prioridad: P2)

El Admin del afiliado ve quién tiene acceso al portal e invita a otras personas con su rol.

**Por qué esta prioridad**: evita que Seeker tenga que dar de alta a cada persona, pero el portal funciona sin ella.

**Prueba independiente**: con el rol Admin, ver el equipo, invitar con cada rol, invitar un email que ya está y reenviar una invitación vencida.

**Escenarios de aceptación**:

1. **Dado** el rol Admin, **Cuando** abre Cuenta y equipo, **Entonces** ve "Usuarios de tu equipo" con nombre, email, rol y estado de cada persona, su propia fila marcada "(vos)" y la nota de roles, como el diseño.
2. **Dado** el rol Admin, **Cuando** pulsa "+ Invitar usuario", completa nombre, email y rol y envía, **Entonces** la persona aparece en la tabla con "Invitación pendiente" y ve una confirmación.
3. **Dado** un email que ya está en el equipo, **Cuando** lo invita, **Entonces** ve "Ese usuario ya tiene acceso a este afiliado." y no se agrega nada.
4. **Dado** una invitación pendiente o vencida, **Cuando** pulsa "Reenviar", **Entonces** ve una confirmación y la invitación queda pendiente por 7 días más.
5. **Dado** el rol Finanzas o Lectura, **Cuando** abre Cuenta y equipo, **Entonces** no ve "Usuarios de tu equipo".

---

### Historia de usuario 4 - Cambiar el rol o quitar el acceso (Prioridad: P2)

El Admin cambia el rol de alguien del equipo o le quita el acceso al portal.

**Por qué esta prioridad**: es necesario cuando alguien cambia de puesto o se va, pero pasa pocas veces.

**Prueba independiente**: cambiar roles, quitar una persona, intentar dejar al afiliado sin Admin.

**Escenarios de aceptación**:

1. **Dado** una persona activa del equipo que no es quien está usando el portal, **Cuando** el Admin le cambia el rol, **Entonces** la tabla muestra el rol nuevo y ve una confirmación.
2. **Dado** una persona activa, **Cuando** el Admin pulsa "Quitar" y confirma, **Entonces** queda "Desactivado", sin acciones, y ya no puede entrar a ese afiliado.
3. **Dado** que el sistema de Seeker rechaza el cambio porque dejaría al afiliado sin Admin, **Cuando** el Admin lo intenta, **Entonces** ve "Tiene que quedar al menos un Admin en el equipo." y nada cambia.
4. **Dado** la propia fila del Admin, **Cuando** mira la tabla, **Entonces** no tiene acciones.

---

### Historia de usuario 5 - Elegir qué avisos recibe por email (Prioridad: P3)

Cada persona del afiliado elige qué emails quiere recibir de Seeker.

**Por qué esta prioridad**: mejora la experiencia, pero el portal funciona sin ella.

**Prueba independiente**: con cada rol, prender y apagar cada aviso, recargar y comprobar que se conserva; simular una falla al guardar.

**Escenarios de aceptación**:

1. **Dado** cualquier rol, **Cuando** abre Cuenta y equipo, **Entonces** ve "Notificaciones" con "Resumen semanal de resultados" ("Los lunes por email."), "Avisos de pagos y facturas" y "Links por vencer" ("7 días antes."), cada uno con su interruptor en el estado guardado, como el diseño.
2. **Dado** un aviso apagado, **Cuando** lo prende, **Entonces** queda prendido y se conserva al volver a la pantalla.
3. **Dado** una falla al guardar, **Cuando** cambia un aviso, **Entonces** el interruptor vuelve a como estaba y ve que no se pudo guardar.
4. **Dado** una persona en dos afiliados, **Cuando** cambia un aviso en uno, **Entonces** el otro no cambia.

---

### Casos límite

- **Cambio de afiliado**: los datos, el equipo y los permisos pasan a los del afiliado nuevo; el rol puede ser otro.
- **Rol cambiado mientras está en la pantalla**: si el sistema de Seeker rechaza una acción porque la persona ya no tiene permiso, ve "No tenés permiso para hacer esto." y la pantalla se actualiza con lo que su rol puede ver. Si después vuelve a ser Admin, el aviso se va.
- **Acceso quitado mientras está en la pantalla**: se comporta como cuando se pierde el acceso a un afiliado en el resto del portal (spec 003).
- **Invitación a un email con cuenta de Seeker**: se invita igual; al abrir el enlace, la persona va al ingreso (spec 001, FR-020).
- **Invitación con el email o el rol equivocado**: no se puede cancelar ni corregir; queda en la lista hasta que venza, y se invita de nuevo con los datos correctos.
- **Invitación a un email desactivado en este afiliado**: lo decide el sistema de Seeker; la pantalla muestra lo que responda.
- **Dos Admin y uno quita al otro a la vez**: si el sistema de Seeker rechaza el segundo cambio por ROLE_LAST_ADMIN, se ve el mensaje y la tabla se actualiza.
- **Primera carga de la cuenta desde el portal**: si el sistema de Seeker informa pagos en espera, se muestran como en un cambio; si no, se ve el aviso de datos guardados.
- **Cambio de cuenta no confirmado por email**: la cuenta anterior sigue vigente y el aviso de espera sigue a la vista hasta que el sistema de Seeker informe otra cosa.
- **Nombres, emails, razones sociales y archivos largos**: pasan de línea sin desbordar la tabla ni las tarjetas.
- **Equipo grande**: todos los miembros se ven en la tabla, sin páginas, de los activos a los desactivados.
- **Envío que falla por la conexión**: la persona ve el error, lo puede reintentar y nada cambia.
- **Sin «Comisión y pagos»**: ver FR-005.

## Requisitos *(obligatorio)*

### Requisitos funcionales

**Acceso y navegación**

- **FR-001**: "Cuenta" DEBE aparecer en la navegación del encabezado después de "Pagos", como el diseño, para los tres roles. En el celular NO DEBE ir en la barra inferior; DEBE estar en el menú de la cuenta del encabezado como "Cuenta y equipo".
- **FR-002**: Los tres roles DEBEN ver "Datos de la empresa y cobro" (con «Comisión y pagos», FR-005). Solo Admin y Finanzas DEBEN ver y usar "Editar datos" y "Completar datos para cobrar". Solo Admin DEBE ver "Usuarios de tu equipo" y sus acciones. Lo que un rol no ve NO DEBE llegar al navegador. El permiso real lo valida el sistema de Seeker.
- **FR-003**: El modo «Ver como afiliado» de un Admin de Seeker NO es parte de esta feature; se especifica aparte para todo el portal.
- **FR-004**: El título DEBE ser "Cuenta y equipo". Desde 1024 px, el equipo DEBE ir a la izquierda y los datos de la empresa a la derecha, como el diseño. Sin el equipo (Finanzas y Lectura), los datos de la empresa DEBEN ocupar el lugar principal.
- **FR-005**: Si Seeker no habilitó «Comisión y pagos» para el afiliado, "Datos de la empresa y cobro" NO DEBE mostrarse; el resto de la sección sigue igual.

**Datos de la empresa y cobro**

- **FR-006**: DEBE mostrar los datos tal como los entrega el sistema de Seeker: en México, Razón social, RFC, Régimen fiscal, Cuenta de cobro ("CLABE terminada en <4 dígitos>") y Constancia fiscal (nombre del archivo); en Argentina, Razón social, CUIT, Condición frente al IVA, Cuenta de cobro ("CBU / CVU terminado en <4 dígitos>") y Constancia (nombre del archivo).
- **FR-007**: La cuenta de cobro NUNCA DEBE mostrarse completa; RFC y CUIT se muestran como los entregue el sistema de Seeker.
- **FR-008**: Con los datos cargados, Admin y Finanzas DEBEN ver "Editar datos" y la nota del diseño con la cuenta del país: "Cambiar la CLABE pide confirmar por email y bloquea pagos por 24 h." en México y "Cambiar el CBU / CVU pide…" en Argentina. Hasta que se defina qué cambia, "Editar datos" DEBE mostrar el aviso provisional que usa el portal para lo pendiente, anunciarlo cada vez que se pulsa, y NO DEBE cambiar ningún dato.
- **FR-009**: Qué datos se pueden cambiar desde "Editar datos" queda pendiente de producto; cambiar la CLABE / CBU se hace desde Pagos (spec 007, FR-022).
- **FR-010**: Mientras la cuenta nueva espera confirmación o dentro de las 24 h, DEBE mostrar que los pagos están en espera y hasta cuándo, según lo que entregue el sistema de Seeker, igual que Pagos.
- **FR-011**: Con los datos pendientes, en lugar de los datos DEBE decir que faltan y, para Admin y Finanzas, ofrecer "Completar datos para cobrar", que abre el mismo formulario que Pagos (spec 007, FR-024). Al guardar o cancelar, DEBE volver a Cuenta y equipo; al guardar, con un aviso de que se guardaron, que se muestra una sola vez (no vuelve al recargar ni al volver atrás).
- **FR-012**: La CLABE (18 dígitos), el CBU / CVU (22 dígitos), el RFC y el CUIT completos que escriba la persona en "Completar datos para cobrar" se validan como en la activación (spec 001) y NO DEBEN guardarse en el navegador ni aparecer en registros (spec 001, FR-025).

**Equipo**

- **FR-013**: "Usuarios de tu equipo" DEBE mostrar, por persona, nombre, email, rol ("Admin", "Finanzas" o "Lectura") y estado ("Activo", "Invitación pendiente", "Invitación vencida" o "Desactivado", cada uno con su texto y su color), con la fila de quien usa el portal marcada "(vos)", y las notas del diseño ("Solo el rol Admin puede invitar o quitar usuarios." y la de roles).
- **FR-014**: La tabla DEBE ordenar primero a quien usa el portal y después activos, pendientes, vencidos y desactivados, y dentro de cada grupo por nombre.
- **FR-015**: "+ Invitar usuario" DEBE pedir nombre, email y rol (Admin, Finanzas o Lectura), validar que el email tenga formato de email antes de enviar y, al enviar, agregar a la persona con "Invitación pendiente" y confirmar que se le envió la invitación.
- **FR-016**: Si el sistema de Seeker responde que el email ya está en el equipo, DEBE mostrar "Ese usuario ya tiene acceso a este afiliado." junto al email y no agregar a nadie.
- **FR-017**: Las invitaciones pendientes y vencidas DEBEN tener solo "Reenviar", como el diseño; no se cancelan ni se les cambia el rol. Al reenviar, DEBE confirmarlo y la invitación DEBE quedar pendiente según lo que entregue el sistema de Seeker.
- **FR-018**: Las personas activas, salvo quien usa el portal, DEBEN permitir cambiar el rol entre Admin, Finanzas y Lectura; al cambiarlo, DEBE avisar que se cambió.
- **FR-019**: Las personas activas, salvo quien usa el portal, DEBEN tener "Quitar", que pide confirmar y deja a la persona "Desactivado" sin borrar lo que hizo. Una persona desactivada NO DEBE tener acciones.
- **FR-020**: Si el sistema de Seeker rechaza un cambio de rol o un "Quitar" porque el afiliado se quedaría sin Admin activo, DEBE mostrar "Tiene que quedar al menos un Admin en el equipo." y no cambiar nada.
- **FR-021**: Mientras se envía una invitación, un reenvío, un cambio de rol o un "Quitar", DEBE indicarlo y no permitir repetirlo; si falla por la conexión, DEBE explicarlo y permitir reintentar sin cambiar nada.
- **FR-022**: La pantalla NO DEBE dar por hecho un cambio del equipo hasta que el sistema de Seeker lo confirme; después DEBE mostrar el equipo como lo entregue.

**Estados, privacidad y formato**

- **FR-023**: Los datos de la empresa y el equipo DEBEN tener cada uno su estado de carga y su error con "Reintentar", sin tapar al otro.
- **FR-024**: Ni la pantalla ni los datos que recibe el navegador DEBEN contener porcentajes, bases ni forma de cálculo de la comisión, ni datos de otros afiliados, ni datos de clientes finales.
- **FR-025**: Las fechas (p. ej. hasta cuándo están en espera los pagos) DEBEN mostrarse en la zona horaria del país del afiliado.

**Celular y accesibilidad**

- **FR-026**: Debajo de 768 px, el equipo DEBE mostrarse como una tarjeta por persona con todos sus datos y acciones, y todo DEBE ir en una columna. La página no DEBE desplazarse horizontalmente entre 320 y 1440 px.
- **FR-027**: Formularios, confirmaciones, botones y enlaces DEBEN poder usarse con teclado y lector de pantalla, con áreas táctiles de al menos 44 px en el celular. Las acciones de cada fila DEBEN nombrar a la persona para lectores de pantalla. Al cambiar el rol, el foco DEBE quedar en el selector; al quitar el acceso, DEBE ir a un lugar estable de la tarjeta del equipo. Una confirmación abierta DEBE seguir abierta si cambia el ancho de la pantalla.

**Notificaciones**

- **FR-028**: Los tres roles DEBEN ver "Notificaciones" con "Resumen semanal de resultados" ("Los lunes por email."), "Avisos de pagos y facturas" y "Links por vencer" ("7 días antes."), cada uno con un interruptor en el estado que entregue el sistema de Seeker, como el diseño.
- **FR-029**: Cambiar un interruptor DEBE guardarse al momento, solo para la persona y el afiliado elegido. Mientras se guarda, ese interruptor NO DEBE poder cambiarse otra vez; si falla, DEBE volver a su estado anterior y avisar que no se pudo guardar. El aviso de error DEBE nombrar el aviso que no se guardó.
- **FR-030**: Los interruptores DEBEN anunciar su nombre y si están prendidos o apagados a los lectores de pantalla y poder usarse con teclado.

**Datos simulados**

- **FR-031**: Todas las respuestas DEBEN ser simuladas, con casos reproducibles para: cada rol, México y Argentina, datos cargados, pendientes y cuenta en espera, sin «Comisión y pagos», equipo de cada estado, equipo grande, un solo Admin, email ya en el equipo, falla al cargar, falla al enviar y pérdida de permiso.

### Entidades clave

- **Preferencias de avisos**: por persona y afiliado, si recibe el resumen semanal, los avisos de pagos y facturas y los de links por vencer.
- **Datos de la empresa y cobro**: razón social, RFC / CUIT, régimen o condición frente al IVA, nombre de la constancia, cuenta enmascarada y su estado (pendiente, activa, esperando confirmación o con pagos en espera hasta una fecha).
- **Miembro del equipo**: nombre, email, rol, estado (activo, invitación pendiente, invitación vencida o desactivado) y si es quien usa el portal.
- **Invitación**: nombre, email, rol y vencimiento (7 días, un solo uso).

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: Una persona ve los datos de su empresa y de cobro en menos de 3 segundos con una conexión móvil normal.
- **SC-002**: Un Admin invita a una persona en menos de 1 minuto desde que abre Cuenta y equipo.
- **SC-003**: En ningún rol ni caso simulado se puede dejar al afiliado sin Admin activo desde la pantalla.
- **SC-004**: En ningún rol, la pantalla, los datos que recibe el navegador ni el almacenamiento del navegador contienen la cuenta completa, ni porcentajes o bases de comisión; Finanzas y Lectura no reciben el equipo.
- **SC-005**: Lectura no ve ninguna acción de editar, invitar, cambiar rol ni quitar en ningún caso (sí sus propias notificaciones).
- **SC-006**: Todos los estados se ven completos, sin desplazamiento horizontal de la página, entre 320 y 1440 px.

## Supuestos

- **Datos simulados**: como en las specs 001 a 007, se construye con mocks. El ajuste al backend se hace junto, cuando cierre.
- **Dirección**: la sección vive en `/cuenta`; el documento funcional la llama `/partners/cuenta`.
- **Mismo formulario que Pagos**: "Completar datos para cobrar" es el de la spec 007; se reutiliza, no se diseña de nuevo.
- **Notificaciones**: los emails los envía el sistema de Seeker según las preferencias; el portal solo las muestra y las guarda. Los tres avisos se ven aunque el afiliado no tenga habilitadas las secciones a las que se refieren.
- **Primera carga de la cuenta**: si dispara el email y las 24 h lo decide el sistema de Seeker; la pantalla muestra el estado que entregue (pendiente en el documento funcional).
- **Constancia fiscal**: se muestra solo el nombre del archivo, como el diseño; ver o descargar el archivo queda fuera hasta que se defina (pendiente en el documento funcional).
- **Invitación vencida y activación**: la pantalla de invitación vencida y que el invitado se saltee los datos para cobrar si el afiliado ya los tiene ya existen (spec 001); esta spec no las cambia.
- **Emails**: invitaciones, confirmación del cambio de cuenta y avisos a Admin, Finanzas y Finanzas de Seeker los envía el sistema de Seeker.
- **Reactivar a una persona desactivada**: fuera de alcance; no está en el pedido ni en el diseño.
- **Diseños faltantes** (invitar, cambiar rol, confirmar "Quitar", celular, datos pendientes, estados): se proponen en el plan como agregados y se aprueban antes de las tareas.
- **Fuera de alcance**: «Ver como afiliado» (feature aparte), qué cambia "Editar datos" (pendiente), la configuración que hace Seeker, el historial de auditoría, cambiar el nombre, el email o la contraseña de la propia persona y eliminar personas.

## Dependencias

**De las specs 001, 003 y 007**: sesión, afiliado elegido y su rol, configuración del afiliado (incluida «Comisión y pagos»), navegación y menú de la cuenta, el formulario de datos para cobrar con sus validaciones por país y el aviso de pagos en espera.

**Datos que hay que pedir al backend antes de que cierre**:

1. Los datos de la empresa y cobro del afiliado de la sesión, con la cuenta enmascarada y su estado (puede ser la misma operación de Pagos).
2. El equipo del afiliado (solo para Admin): nombre, email, rol, estado y si es la persona de la sesión.
3. Invitar (nombre, email y rol), reenviar, cambiar el rol y quitar, con los errores USER_EXISTS y ROLE_LAST_ADMIN.
4. Que Finanzas y Lectura no reciban el equipo y que cambiar datos se rechace para Lectura (el documento funcional filtra siempre por el afiliado de la sesión).
5. Si la primera carga de la cuenta pone los pagos en espera.
6. Leer y guardar las preferencias de avisos de cada persona por afiliado, y que el envío de emails las respete.
7. Qué datos se podrán cambiar desde "Editar datos" (pendiente de producto).
