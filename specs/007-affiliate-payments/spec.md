# Especificación: Pagos y facturas

**Rama**: `007-affiliate-payments`

**Creada**: 2026-12-18

**Estado**: Borrador, sin aclaraciones pendientes

**Pedido original**: "Pagos y facturas (pantalla 4.5, ruta /partners/pagos): centraliza el cobro de comisiones, la carga de facturas, la gestión de datos bancarios y el historial de liquidaciones. Visible solo si está habilitada la opción «Comisión y pagos» del Paso 4 del alta; si está apagada, no aparece en la navegación y el sistema la rechaza (403). En el celular es una de las 4 pestañas de la barra inferior. Solo Admin y Finanzas del afiliado pueden subir facturas y editar datos bancarios; Lectura solo ve. Las liquidaciones se generan según la frecuencia configurada (mensual, quincenal o 72 h después del cierre de cada evento) con las comisiones confirmadas más ajustes de períodos anteriores. Si el total no llega al mínimo de pago del país ($500 MXN o ARS 50.000, configurable), queda «Acumulada» y se suma al período siguiente. Si el afiliado factura con IVA, la comisión se paga más IVA (16 % en México; 21 % en Argentina para responsables inscriptos). La pantalla muestra el monto a cobrar del período y una barra Liquidado → Factura → Revisión → Pagado. Al cerrarse el período se avisa al afiliado (email y portal, hasta 3 recordatorios cada 3 días); sin factura obligatoria pasa directo a «Lista para pagar». Se muestran los datos fiscales de Seeker (razón social, RFC/CUIT, concepto, monto y uso de CFDI) con copiado rápido. El afiliado sube su PDF (y XML/CFDI en México, hasta 10 MB); el sistema valida RFC/CUIT, monto (tolerancia $1) y presencia del XML; mientras no esté aprobada se puede reemplazar. Finanzas de Seeker aprueba o rechaza; el rechazo lleva un motivo obligatorio visible en el portal y por email. Pagada: fecha, medio, referencia y comprobante descargable (PDF o imagen). La cuenta de cobro (CLABE / CBU) se muestra enmascarada y se puede actualizar o completar; el cambio exige confirmación por email y bloquea los pagos 24 h. El historial lista las liquidaciones con período, ventas, monto, factura, estado, fecha de pago y comprobante. En Mi panel, un resumen con a cobrar, por confirmar, anulado y cobrado en el año."

## Referencias de diseño

Archivo de Figma "Seeker Side Proyects + Ajustes", página "Seeker Parking V.2 - Afiliados_V2".

| Pantalla | Nodo | Estado del diseño |
|----------|------|-------------------|
| 4.5 Pagos y facturas | [5357:26369](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=5357-26369) | Escritorio, México, liquidación esperando factura, historial de 5 períodos |
| Nota de flujo de 4.5 | 6075:2250 | Texto: "Liquidado → Subí la factura → Revisión de Seeker → Pagado. PDF + XML (México). Si Finanzas la rechaza, ve el motivo y sube otra." |
| 4.6 Panel móvil | 5684:19540 | Barra inferior: Panel, Links, Ventas, Pagos |
| Versión para celular, Argentina, factura en revisión, rechazada, pagada, acumulada, sin factura obligatoria, sin liquidaciones, carga, error, formularios de datos bancarios y rol Lectura | (no existe) | Se definen en esta feature |

**Lo que muestra el diseño**: título "Pagos"; una tarjeta con "Liquidación de octubre 2026", el monto destacado "$20,855.00 MXN", "640 ventas confirmadas · cierre 31 oct", la etiqueta "Falta tu factura", una barra de cuatro pasos ("Liquidado", "Subí la factura", "Revisión de Seeker", "Pagado"), una zona punteada "Arrastrá tu factura o hacé click para subirla" con "PDF + XML (CFDI) · hasta 10 MB" y la nota "Te avisamos por email cuando Finanzas la apruebe. El pago sale dentro de los 10 días hábiles siguientes."; a la derecha, "Datos para facturar" (Razón social, RFC, Concepto "Comisión por intermediación · octubre 2026", Monto "$20,855.00 + IVA", Uso CFDI) con el botón "Copiar datos", y "Tu cuenta de cobro" con "CLABE terminada en 4821" y el enlace "Actualizar datos bancarios"; abajo, "Historial" con "Cobrado en 2026: $118,400" y una tabla con Período, Ventas, Monto, Factura, Estado ("Falta factura" o "Pagado"), "Fecha de pago" y Comprobante ("Descargar").

**Diferencias con el pedido**: el pedido nombra los pasos "Liquidado → Factura → Revisión → Pagado"; el diseño dice "Liquidado", "Subí la factura", "Revisión de Seeker" y "Pagado", y esta spec sigue el diseño. El pedido pide copiado rápido de cada dato; el diseño tiene un solo botón "Copiar datos", y esta spec sigue el diseño. El resumen de Mi panel ya existe (spec 003) y no cambia.

## Aclaraciones

### Sesión 2026-12-18

- P: Con liquidación al cierre de cada evento puede haber varias liquidaciones abiertas a la vez y el diseño muestra una sola tarjeta; ¿qué muestra? → R: la liquidación abierta más antigua, con un aviso de cuántas más hay por facturar; cada una se abre desde el historial para trabajar con ella en la tarjeta (FR-007, FR-008).
- P: Si la factura no coincide en RFC/CUIT, monto (tolerancia $1) o falta el XML, ¿qué pasa? → R: se rechaza al subirla: el afiliado ve al momento qué no coincide y la factura no se envía a Finanzas (FR-016).
- P: ¿Qué se puede hacer desde Pagos con los datos para cobrar? → R: "Actualizar datos bancarios" cambia solo la CLABE / CBU (con confirmación por email y 24 h de espera); si los datos para cobrar quedaron pendientes al activar la cuenta, en su lugar aparece "Completar datos para cobrar" con el mismo formulario de la activación (FR-022 a FR-025).
- P: ¿Cómo se muestra un historial largo? → R: de la liquidación más nueva a la más vieja, en páginas de 12 con "Anterior" y "Siguiente" (FR-027).
- P: La documentación pide avisos "por email y en el portal" y el diseño no tiene un centro de avisos; ¿qué es el aviso en el portal? → R: un punto en "Pagos" de la navegación (encabezado y barra inferior) cuando hay una factura por subir, una factura rechazada o un pago que la persona todavía no vio; el estado de la tarjeta explica qué pasó (FR-033).
- P: Si los datos para cobrar quedaron pendientes, ¿se puede subir la factura? → R: sí; se sube normalmente y se ve un aviso de que el pago no sale hasta completar los datos para cobrar (FR-024).
- P: ¿Qué se pide al cambiar la CLABE / CBU? → R: solo la cuenta nueva; la seguridad la dan la confirmación por email y las 24 h de espera, sin pedir la contraseña (FR-022).
- P: ¿El rol Lectura puede descargar los comprobantes de pago? → R: sí; descargar es ver, no cambiar (FR-003).
- P: Si Seeker habilitó «Comisión y pagos» pero el afiliado no ve su comisión, ¿qué pasa con Pagos? → R: Pagos se ve igual, con sus montos, porque el afiliado necesita saber cuánto facturar y cobrar; no ver la comisión aplica a Mi panel, Eventos y Ventas. La tarjeta "Tus pagos" de Mi panel sigue oculta como hoy (FR-001).
- P: ¿Qué muestra la tarjeta si la liquidación más reciente quedó acumulada y no hay abiertas? → R: la acumulada; una acumulada no cuenta como abierta (FR-007).
- P: ¿Cuándo se apaga el punto de "Pagos" por un pago nuevo? → R: al abrir Pagos, aunque esa liquidación no esté en la tarjeta (FR-033).

## Escenarios de usuario y pruebas *(obligatorio)*

### Historia de usuario 1 - Saber cuánto cobra y en qué paso está (Prioridad: P1)

Una persona del afiliado entra a Pagos y ve cuánto le corresponde cobrar del último período, en qué paso está ese cobro y qué tiene que hacer.

**Por qué esta prioridad**: es la pregunta principal de la sección; sin ella el resto no tiene contexto.

**Prueba independiente**: abrir Pagos con afiliados simulados en cada estado de liquidación y comprobar monto, etiqueta, barra y texto de cada uno.

**Escenarios de aceptación**:

1. **Dado** una liquidación esperando factura, **Cuando** abre Pagos, **Entonces** ve "Liquidación de <período>", el monto con su moneda, "<n> ventas confirmadas · cierre <fecha>", la etiqueta "Falta tu factura" y la barra con "Liquidado" completo y "Subí la factura" como paso actual, como el diseño.
2. **Dado** una factura subida y en revisión, **Cuando** abre Pagos, **Entonces** ve la etiqueta de revisión, la barra con "Revisión de Seeker" como paso actual y el nombre de la factura subida.
3. **Dado** una factura rechazada, **Cuando** abre Pagos, **Entonces** ve que fue rechazada, el motivo que escribió Finanzas y la zona para subir otra.
4. **Dado** una liquidación pagada sin otra abierta, **Cuando** abre Pagos, **Entonces** ve la barra completa con "Pagado", la fecha, el medio y la referencia del pago, y puede descargar el comprobante.
5. **Dado** un afiliado sin factura obligatoria, **Cuando** su liquidación está lista para pagar, **Entonces** la barra no tiene los pasos de factura y no ve la zona para subirla.
6. **Dado** una liquidación que no llegó al mínimo de pago, **Cuando** abre Pagos, **Entonces** ve que quedó "Acumulada", el mínimo del país y que se suma al período siguiente, sin zona para subir factura.
7. **Dado** dos liquidaciones más esperando factura, **Cuando** abre Pagos, **Entonces** la tarjeta muestra la más antigua y un aviso de que tiene 2 más por facturar.
8. **Dado** Admin o Finanzas con una factura por subir, una rechazada o un pago que no vio, **Cuando** mira la navegación en cualquier sección, **Entonces** "Pagos" tiene un punto de aviso, también en la barra inferior del celular.

---

### Historia de usuario 2 - Subir la factura (Prioridad: P1)

Admin o Finanzas del afiliado copian los datos de Seeker, emiten la factura y la suben desde la misma pantalla.

**Por qué esta prioridad**: sin factura no hay pago; es la única tarea que el afiliado tiene que hacer.

**Prueba independiente**: con una liquidación esperando factura, copiar los datos, subir archivos válidos e inválidos y reemplazar una factura en revisión, en México y en Argentina.

**Escenarios de aceptación**:

1. **Dado** una liquidación esperando factura, **Cuando** pulsa "Copiar datos", **Entonces** se copian razón social, RFC, concepto, monto y uso de CFDI de Seeker y ve una confirmación.
2. **Dado** el portal de México, **Cuando** arrastra o elige el PDF y el XML de su factura, **Entonces** se suben, la liquidación pasa a revisión y ve el nombre de la factura.
3. **Dado** el portal de México, **Cuando** elige solo el PDF, **Entonces** ve que falta el XML y no se envía nada.
4. **Dado** una factura cuyo monto no coincide con la liquidación, **Cuando** la sube, **Entonces** ve "El monto de la factura no coincide con la liquidación (<monto>)." y la factura no se envía.
5. **Dado** un archivo de más de 10 MB o que no es PDF ni XML, **Cuando** lo elige, **Entonces** ve por qué no se puede subir.
6. **Dado** una factura en revisión, **Cuando** elige reemplazarla y sube otra válida, **Entonces** queda la nueva en revisión.
7. **Dado** el portal de Argentina, **Cuando** sube la factura, **Entonces** se pide solo el PDF y los datos de Seeker muestran CUIT, sin uso de CFDI.
8. **Dado** el rol Lectura, **Cuando** abre Pagos, **Entonces** ve el estado, los datos para facturar y el historial, pero no la zona para subir ni la opción de reemplazar.

---

### Historia de usuario 3 - Ver el historial y descargar comprobantes (Prioridad: P2)

La persona revisa las liquidaciones anteriores, cuánto cobró en el año y descarga los comprobantes de pago.

**Por qué esta prioridad**: sirve para conciliar y para contabilidad, pero no bloquea el cobro.

**Prueba independiente**: con un afiliado con muchas liquidaciones, recorrer las páginas, descargar comprobantes y abrir una liquidación abierta desde el historial.

**Escenarios de aceptación**:

1. **Dado** un afiliado con liquidaciones anteriores, **Cuando** baja al historial, **Entonces** ve "Cobrado en <año>: <monto>" y cada liquidación con período, ventas, monto, factura, estado, fecha de pago y "Descargar" si hay comprobante, de la más nueva a la más vieja.
2. **Dado** más de 12 liquidaciones, **Cuando** pulsa "Siguiente", **Entonces** ve las 12 siguientes y "Mostrando 13–24 de <total>".
3. **Dado** una liquidación pagada, **Cuando** pulsa "Descargar", **Entonces** se descarga el comprobante (PDF o imagen).
4. **Dado** varias liquidaciones abiertas, **Cuando** elige una en el historial, **Entonces** la tarjeta de arriba pasa a mostrar esa liquidación con su estado, sus datos para facturar y su zona para subir la factura.

---

### Historia de usuario 4 - Mantener la cuenta de cobro (Prioridad: P2)

Admin o Finanzas actualizan la CLABE / CBU o completan los datos para cobrar que dejaron pendientes al activar la cuenta.

**Por qué esta prioridad**: sin cuenta no se puede pagar, pero se cambia pocas veces.

**Prueba independiente**: actualizar la cuenta, confirmar el aviso de 24 h, completar datos pendientes y probar con el rol Lectura.

**Escenarios de aceptación**:

1. **Dado** una cuenta cargada, **Cuando** abre Pagos, **Entonces** ve "CLABE terminada en <4 dígitos>" (o "CBU / CVU terminado en <4 dígitos>" en Argentina) y "Actualizar datos bancarios".
2. **Dado** "Actualizar datos bancarios", **Cuando** ingresa una CLABE válida y guarda, **Entonces** ve "Te enviamos un email para confirmar la nueva cuenta. Los pagos quedan en espera 24 h." y la cuenta muestra que está esperando confirmación.
3. **Dado** una cuenta cambiada en las últimas 24 h, **Cuando** abre Pagos, **Entonces** ve hasta cuándo quedan en espera los pagos.
4. **Dado** datos para cobrar pendientes, **Cuando** abre Pagos, **Entonces** en lugar de la cuenta ve que faltan sus datos para cobrar y "Completar datos para cobrar", que abre el mismo formulario de la activación.
5. **Dado** el rol Lectura, **Cuando** abre Pagos, **Entonces** ve la cuenta enmascarada pero no "Actualizar datos bancarios" ni "Completar datos para cobrar".
6. **Dado** datos para cobrar pendientes y una liquidación esperando factura, **Cuando** abre Pagos, **Entonces** puede subir la factura y ve que el pago no sale hasta completar sus datos para cobrar.

---

### Historia de usuario 5 - Entender estados sin datos (Prioridad: P3)

La persona entiende qué pasa cuando todavía no tiene liquidaciones, cuando algo falla o cuando la sección no está habilitada.

**Por qué esta prioridad**: evita confusión, pero no es el uso habitual.

**Prueba independiente**: abrir Pagos con un afiliado nuevo, sin conexión, con la sección apagada y en pausa.

**Escenarios de aceptación**:

1. **Dado** un afiliado sin ninguna liquidación, **Cuando** abre Pagos, **Entonces** ve que todavía no tiene liquidaciones y cuándo se genera la primera, junto a los datos de su cuenta de cobro.
2. **Dado** una falla al cargar, **Cuando** abre Pagos, **Entonces** ve un error con "Reintentar".
3. **Dado** un afiliado sin «Comisión y pagos», **Cuando** entra a la dirección de Pagos, **Entonces** termina en Mi panel y Pagos no está en la navegación.
4. **Dado** un afiliado en pausa, **Cuando** abre Pagos, **Entonces** ve y cobra lo pendiente igual que antes.
5. **Dado** un afiliado con «Comisión y pagos» que no ve su comisión, **Cuando** abre el portal, **Entonces** Pagos está en la navegación y muestra sus montos, aunque Mi panel no tenga la tarjeta "Tus pagos".

---

### Casos límite

- **Sección apagada durante el uso**: si Seeker apaga «Comisión y pagos» mientras la persona está en Pagos, al pedir datos el sistema los rechaza; la sección desaparece de la navegación y la persona termina en Mi panel.
- **Cambio de afiliado**: la tarjeta, el historial y la cuenta pasan a los del nuevo afiliado.
- **Factura aprobada mientras la persona está en la pantalla**: al intentar reemplazarla, el sistema la rechaza; la pantalla muestra el estado nuevo sin perder el resto.
- **Subida que falla por la conexión**: la persona ve el error, puede volver a intentarlo y la liquidación no cambia de estado.
- **Ajuste negativo** (reembolso de una comisión ya liquidada): la liquidación siguiente muestra el monto que entregue el sistema de Seeker, ya con el ajuste.
- **Monto acumulado de períodos anteriores**: la liquidación que lo incluye lo muestra en su total; el sistema de Seeker entrega el monto.
- **Liquidación por evento**: el período es el nombre del evento en lugar de un mes.
- **Liquidación quincenal**: el período muestra las fechas de la quincena.
- **Afiliado que no factura con IVA** (p. ej. Monotributo o Exento en Argentina): el monto para facturar no dice "+ IVA".
- **Comprobante que no se puede descargar**: la persona ve el error y puede reintentar sin perder la pantalla.
- **Cambio de cuenta no confirmado por email**: la cuenta anterior sigue vigente y el aviso de espera sigue a la vista hasta que el sistema de Seeker informe otra cosa.
- **Nombres de archivo largos**: pasan de línea sin desbordar la tarjeta ni la tabla.
- **Fechas**: en la zona horaria del país del afiliado (México o Argentina).
- **Aviso de otro afiliado**: el punto de "Pagos" corresponde al afiliado elegido; al cambiar de afiliado, se actualiza.
- **Pago visto**: el punto por un pago nuevo se apaga cuando la persona abre Pagos, según lo que registre el sistema de Seeker.

## Requisitos *(obligatorio)*

### Requisitos funcionales

**Acceso**

- **FR-001**: Pagos DEBE aparecer en la navegación (encabezado y barra inferior del celular) solo si Seeker habilitó «Comisión y pagos» para el afiliado elegido, como ya hace la navegación (spec 003). Sin ella, la dirección de Pagos DEBE llevar a Mi panel. Que el afiliado no vea su comisión NO DEBE ocultar Pagos ni sus montos.
- **FR-002**: Si el sistema de Seeker rechaza los datos porque la sección se apagó, la sección DEBE desaparecer de la navegación y la persona DEBE terminar en Mi panel.
- **FR-003**: Los tres roles DEBEN ver Pagos y descargar los comprobantes. Solo Admin y Finanzas DEBEN ver y usar la subida y el reemplazo de facturas, "Actualizar datos bancarios" y "Completar datos para cobrar"; Lectura NO DEBE verlos. El permiso real lo valida el sistema de Seeker.

**Liquidación actual**

- **FR-004**: DEBE mostrar el título "Pagos" y una tarjeta con "Liquidación de <período>", el monto en la moneda del afiliado con 2 decimales y el código de moneda ("$20,855.00 MXN"), "<n> ventas confirmadas · cierre <fecha>" y la etiqueta del estado, como el diseño.
- **FR-005**: Los estados DEBEN ser: esperando factura ("Falta tu factura"), factura por revisar, factura rechazada, lista para pagar, pagada y acumulada, cada uno con su etiqueta en texto y su color.
- **FR-006**: DEBE mostrar una barra de cuatro pasos ("Liquidado", "Subí la factura", "Revisión de Seeker" y "Pagado") que marque los pasos completos y el actual, como el diseño. Sin factura obligatoria, la barra DEBE tener solo "Liquidado" y "Pagado". Una liquidación acumulada no muestra la barra.
- **FR-007**: La tarjeta DEBE mostrar la liquidación abierta más antigua (abierta: esperando factura, en revisión, con la factura rechazada o lista para pagar). Sin abiertas, DEBE mostrar la más reciente, sea pagada o acumulada.
- **FR-008**: Si hay más liquidaciones abiertas que la de la tarjeta, DEBE mostrar cuántas más hay por facturar o por cobrar, y elegir una en el historial DEBE mostrarla en la tarjeta.
- **FR-009**: Esperando factura o con la factura rechazada, la tarjeta DEBE mostrar la zona para subir la factura y la nota "Te avisamos por email cuando Finanzas la apruebe. El pago sale dentro de los 10 días hábiles siguientes.". Con la factura rechazada, DEBE mostrar además el motivo de Finanzas tal como llega.
- **FR-010**: Con la factura en revisión, DEBE mostrar el nombre de la factura subida y la opción de reemplazarla.
- **FR-011**: Pagada, DEBE mostrar la fecha, el medio y la referencia del pago, y permitir descargar el comprobante.
- **FR-012**: Acumulada, DEBE decir que no llegó al mínimo de pago del país (el monto lo entrega el sistema de Seeker) y que se suma al período siguiente.

**Datos para facturar y factura**

- **FR-013**: Mientras la liquidación de la tarjeta necesite factura (esperando, rechazada o en revisión), DEBE mostrar "Datos para facturar" con los datos de Seeker tal como los entrega el sistema: en México, razón social, RFC, concepto, monto y uso de CFDI; en Argentina, razón social, CUIT, concepto y monto. El monto DEBE llevar "+ IVA" solo si el afiliado factura con IVA.
- **FR-014**: "Copiar datos" DEBE copiar todos los datos para facturar en un texto con un dato por línea y confirmar la copia, como el resto del portal.
- **FR-015**: La zona para subir DEBE aceptar arrastrar o elegir archivos y pedir, en México, un PDF y un XML (CFDI), y en Argentina, un PDF, cada uno de hasta 10 MB. DEBE avisar antes de enviar si falta un archivo, si no es del tipo pedido o si supera el tamaño.
- **FR-016**: Si el sistema de Seeker no acepta la factura porque el RFC/CUIT o el monto (con tolerancia de $1) no coinciden o falta el XML, DEBE mostrar el motivo y la factura NO DEBE quedar enviada.
- **FR-017**: Mientras se sube, DEBE indicarlo y no permitir otra subida; si falla por la conexión, DEBE explicarlo y permitir reintentar sin cambiar el estado.

**Historial**

- **FR-018**: DEBE mostrar "Historial" con "Cobrado en <año>: <monto>" del año en curso y, por cada liquidación, período, cantidad de ventas, monto, nombre de la factura (o "—"), estado, fecha de pago (o "—") y "Descargar" si hay comprobante, como el diseño.
- **FR-019**: El período DEBE ser el mes ("Octubre 2026"), la quincena ("1–15 oct 2026") o el nombre del evento, según la frecuencia del afiliado.
- **FR-020**: Descargar un comprobante DEBE guardar el archivo que entrega el sistema de Seeker; si falla, DEBE explicarlo y permitir reintentar.

**Cuenta de cobro**

- **FR-021**: DEBE mostrar "Tu cuenta de cobro" con la cuenta enmascarada ("CLABE terminada en 4821"; en Argentina, "CBU / CVU terminado en …"), sin mostrar nunca la cuenta completa.
- **FR-022**: "Actualizar datos bancarios" DEBE pedir solo la nueva CLABE (18 dígitos) o CBU / CVU (22 dígitos), con la misma validación y normalización que la activación (spec 001) y sin pedir la contraseña, y al guardar DEBE mostrar "Te enviamos un email para confirmar la nueva cuenta. Los pagos quedan en espera 24 h.".
- **FR-023**: Mientras la cuenta nueva espera confirmación o dentro de las 24 h de espera, DEBE mostrar que los pagos están en espera y hasta cuándo, según lo que entregue el sistema de Seeker.
- **FR-024**: Si los datos para cobrar quedaron pendientes, en lugar de la cuenta DEBE decir que faltan y ofrecer "Completar datos para cobrar", que abre el mismo formulario del paso 2 de la activación (spec 001, FR-014 y FR-037) con sus textos y reglas, salvo los botones, que son "Guardar" y "Cancelar" (plan A14). Con los datos pendientes, la factura se DEBE poder subir igual, con un aviso de que el pago no sale hasta completarlos.
- **FR-025**: La CLABE, el CBU / CVU, el RFC y el CUIT completos NO DEBEN guardarse en el navegador ni aparecer en registros (como spec 001, FR-025).

**Estados, privacidad y formato**

- **FR-026**: DEBE tener estados de carga, error con "Reintentar" y sin liquidaciones; en este último, la cuenta de cobro se sigue viendo.
- **FR-027**: El historial DEBE mostrarse de la liquidación más nueva a la más vieja, en páginas de 12 con "Anterior", "Siguiente" y "Mostrando <desde>–<hasta> de <total>".
- **FR-028**: Ni la pantalla ni los datos que recibe el navegador DEBEN contener porcentajes, bases ni forma de cálculo de la comisión, ni datos de otros afiliados.
- **FR-029**: Los montos DEBEN mostrarse con el formato del país y la moneda del afiliado; las fechas, en su zona horaria.

**Celular y accesibilidad**

- **FR-030**: Debajo de 768 px, la tarjeta, los datos para facturar, la cuenta y el historial DEBEN ir uno debajo del otro, y cada liquidación del historial como una tarjeta con todos sus datos. La página no DEBE desplazarse horizontalmente entre 320 y 1440 px.
- **FR-031**: La subida, los botones, los enlaces y las páginas DEBEN poder usarse con teclado y lector de pantalla (la zona para subir también se abre con teclado), con áreas táctiles de al menos 44 px en el celular. La barra de pasos DEBE decir en texto cuál es el paso actual.

**Datos simulados**

- **FR-032**: Todas las respuestas DEBEN ser simuladas, con casos reproducibles para: cada estado de liquidación, varias abiertas, sin factura obligatoria, sin IVA, quincenal, por evento, historial largo, sin liquidaciones, datos para cobrar pendientes, sin ver la comisión, cuenta en espera de 24 h, factura con monto o RFC que no coincide, falla de subida y de descarga, aviso en la navegación, sección apagada, en pausa y Argentina.

**Aviso en la navegación**

- **FR-033**: Para Admin y Finanzas, "Pagos" DEBE mostrar un punto de aviso en el encabezado y en la barra inferior cuando el sistema de Seeker indique una factura por subir, una factura rechazada o un pago que la persona todavía no vio. El aviso por un pago nuevo DEBE apagarse al abrir Pagos. El punto DEBE tener un texto para lectores de pantalla y no se muestra al rol Lectura.

### Entidades clave

- **Liquidación**: período (mes, quincena o evento), fecha de cierre, cantidad de ventas, monto, moneda, si necesita factura, estado (esperando factura, por revisar, rechazada, lista para pagar, pagada o acumulada), factura asociada, motivo de rechazo y pago.
- **Factura**: nombre del archivo, fecha de subida y si se puede reemplazar.
- **Pago**: fecha, medio, referencia y comprobante.
- **Datos para facturar**: datos fiscales de Seeker del país, concepto, monto y si lleva IVA.
- **Cuenta de cobro**: cuenta enmascarada, si está pendiente, en espera de confirmación o con pagos en espera hasta una fecha.
- **Resumen del historial**: cobrado en el año.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: Una persona ve el monto y el estado de su liquidación en menos de 3 segundos con una conexión móvil normal.
- **SC-002**: Una persona de Finanzas del afiliado copia los datos y sube una factura válida en menos de 2 minutos desde que abre Pagos.
- **SC-003**: Una factura que no coincide se rechaza con su motivo antes de llegar a Finanzas de Seeker, en el 100 % de los casos simulados.
- **SC-004**: En ningún rol ni modo, la pantalla, los datos que recibe el navegador ni el almacenamiento del navegador contienen la cuenta, RFC o CUIT completos, ni porcentajes o bases de comisión.
- **SC-005**: El rol Lectura no ve ninguna acción de subir, reemplazar ni editar en ningún estado.
- **SC-006**: Todos los estados se ven completos, sin desplazamiento horizontal de la página, entre 320 y 1440 px.

## Supuestos

- **Datos simulados**: como en las specs 001 a 006, se construye con mocks. El ajuste al backend se hace junto, cuando cierre.
- **Dirección**: la sección vive en `/pagos`, que ya existe con un aviso provisional; el documento funcional la llama `/partners/pagos`.
- **Navegación**: la regla de mostrar Pagos según «Comisión y pagos» ya está construida (spec 003); esta spec la confirma.
- **Avisos por email y recordatorios**: los envía el sistema de Seeker; en el portal, el aviso es el punto de "Pagos" (FR-033) y el estado de la tarjeta.
- **Montos y estados**: los calcula el sistema de Seeker (frecuencia, mínimo, IVA, ajustes, acumulados); el portal solo los muestra.
- **Textos sin diseño** (estados en revisión, rechazada, pagada, acumulada, sin factura obligatoria, sin liquidaciones, errores y formularios de cuenta): se proponen en el plan como agregados y se aprueban antes de las tareas.
- **Resumen de Mi panel**: ya existe (spec 003, "Tus pagos") y no cambia.
- **Fuera de alcance**: la pantalla de Finanzas de Seeker, el archivo bancario, los pagos programados, retenciones, la vista en USD, Cuenta y equipo (4.8) y la configuración que hace Seeker.

## Dependencias

**De las specs 001 y 003**: sesión, afiliado elegido, configuración del afiliado (incluida la sección de pagos), navegación y barra inferior, el formulario de datos para cobrar de la activación con sus validaciones por país, el copiado con confirmación y el formato de cifras y fechas.

**Datos que hay que pedir al backend antes de que cierre**:

1. Las liquidaciones del afiliado por páginas de 12, de la más nueva a la más vieja, con período, cierre, ventas, monto, moneda, si necesita factura, estado, factura, motivo de rechazo y pago (fecha, medio, referencia y si tiene comprobante); y el cobrado en el año.
2. Cuál es la liquidación abierta más antigua y cuántas más hay abiertas.
3. Los datos de Seeker para facturar por país, con concepto, monto y si lleva IVA.
4. La subida de la factura (PDF y, en México, XML; hasta 10 MB) con su validación de RFC/CUIT, monto y XML, y los motivos de rechazo; y el reemplazo mientras no esté aprobada.
5. La descarga del comprobante de pago.
6. La cuenta de cobro enmascarada con su estado (pendiente, esperando confirmación, pagos en espera hasta una fecha) y el cambio de CLABE / CBU con su confirmación por email.
7. Que nada de esto se entregue sin «Comisión y pagos» (el documento funcional dice HTTP 403), que siempre se filtre por el afiliado de la sesión y que subir o editar se rechace para el rol Lectura.
8. Para el punto de aviso de "Pagos": si hay una factura por subir, una rechazada o un pago no visto por esa persona, y marcar el pago como visto al abrir Pagos.
