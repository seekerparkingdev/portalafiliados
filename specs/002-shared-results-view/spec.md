# Especificación: Vista compartida de resultados

**Rama**: `002-shared-results-view`

**Creada**: 2026-12-17

**Estado**: Construida con datos simulados: historias 1 a 4 (2026-12-17). Contrato del backend acordado el 2026-12-21 (sección 4); falta conectar la API

**Pedido original**: "La 'Vista Compartida' es una página pública de solo lectura que muestra los resultados consolidados de un afiliado en la URL `seekerparking.<país>/r/<token>`, administrada (creada, regenerada o revocada) por un Admin Seeker. Puede ser pública o pedir un PIN de 6 dígitos; el admin decide si muestra la comisión (por defecto, no) y el valor generado, el período y el vencimiento. Tras 5 intentos fallidos desde una misma IP se bloquea 15 minutos. Nunca muestra datos personales de clientes ni detalle por reserva."

## Aclaraciones

### Sesión 2026-12-17

- P: ¿Cuánto dura el acceso después de ingresar el PIN? → R: Hasta cerrar la pestaña, con un máximo de 12 horas.
- P: ¿Qué comisión se ve cuando el link la muestra? → R: ~~La confirmada y, debajo, la que está por confirmar.~~ Reemplazada el 2026-12-21: un solo monto.
- P: ¿El bloqueo afecta a un link o a todos los abiertos desde la misma IP? → R: Solo a ese link; se cuenta por IP y por link.
- P: ¿Cuándo se actualizan las cifras de una pestaña abierta? → R: Al volver a la pestaña y cada 5 minutos mientras está a la vista.
- P: ¿Cómo se muestra un desglose largo? → R: Las 10 filas con más reservas y un botón "Ver todos" que despliega el resto.
- P: ¿Qué pasa con el link de un afiliado en pausa? → R: ~~Sigue abriendo hasta que se revoque o venza.~~ Reemplazada el 2026-12-21: deja de estar disponible.
- P: ¿Qué se puede hacer en la pantalla del PIN durante el bloqueo? → R: Las casillas siguen activas y cada intento muestra el mismo mensaje. A los 15 minutos funciona sin recargar.
- P: Si alguien acierta el PIN después de algunos fallos, ¿la cuenta vuelve a cero? → R: Sí. El bloqueo llega con 5 fallos seguidos.
- P: ¿El desglose incluye venues y eventos sin reservas? → R: No. Solo los que tuvieron reservas en el período.
- P: ¿Qué textos se usan donde el diseño no los trae? → R: "Todavía no hay reservas en este período.", "actualizado hace un momento" (menos de 1 minuto) y "Verificando…" en el botón.
- P: ¿Qué se lee cuando las cifras tienen horas o días? → R: "hace 5 min", "hace 3 h" o "hace 2 días" ("hace 1 día" en singular).
- P: ¿Cómo se reparte el error de conexión a pantalla completa? → R: Título "No pudimos conectarnos" y texto "Probá de nuevo.".

### Sesión 2026-12-21

Se comparó la página con el backend real (`backoffice-backend`, rama `feature-portal-afiliados`) y se ajustaron los dos lados.

- P: ¿Qué contrato usa la página? → R: El del backend (`vistas-compartidas/{token}` y `…/desbloquear`), con sus nombres y formatos, sin traducirlos (sección 4).
- P: ¿Qué comisión se ve cuando el link la muestra? → R: Un solo monto, como dice la documentación funcional (§11). No se separa lo que está por confirmar ni se muestra nada de pagos o liquidaciones.
- P: ¿Qué pasa con el link de un afiliado en pausa, eliminado o en borrador? → R: Deja de estar disponible, como uno vencido, y vuelve a funcionar si Seeker reactiva al afiliado (decisión del backend del 2026-12-18).
- P: ¿Cómo sabe la página si el link pide PIN? → R: Pide los resultados: con un link público llegan; con uno con PIN y sin acceso vigente, el backend responde que falta el PIN y envía solo el nombre del afiliado.
- P: ¿Cuándo se calculan las cifras? → R: Al momento de cada pedido; "actualizado hace…" sale de la hora que envía el backend.
- P: ¿De dónde sale el país del antetítulo? → R: De la moneda: cada país tiene su propia publicación del backend (MXN es México y ARS, Argentina).

### Sesión 2026-12-22

- P: El backend puede enviar vacía la hora de actualización, si todavía no pidió los clicks al acortador. ¿Qué hace la página? → R: muestra los resultados igual; "actualizado hace…" se cuenta desde que llegaron las cifras, como hasta ahora.

## 1. Resumen y objetivo

Un afiliado suele tener que mostrar sus resultados a personas que no usan el portal: dirección, marketing o un socio. La vista compartida les da una página de solo lectura, sin cuenta ni contraseña, con los resultados consolidados del período.

**Objetivo**: que quien recibe el link vea los resultados en segundos, y que Seeker controle qué se muestra, a quién y hasta cuándo, sin exponer datos de clientes.

**Quiénes participan**

- **Visitante**: cualquier persona que tiene el link y, si corresponde, el PIN. No inicia sesión.
- **Admin Seeker**: crea, configura, regenera y revoca el link desde el backoffice.

**Alcance**

| Parte | Dónde se construye |
|-------|--------------------|
| Página `/r/<token>`: PIN, resultados, bloqueo y link no disponible | Este repositorio, con datos simulados hasta que exista la API |
| Configuración del link (pantalla 1.3 del backoffice) | Backoffice de Seeker, otro proyecto |
| Token, PIN, bloqueo por IP, vencimiento, registro de accesos y cálculo de cifras | Backend de Seeker, otro proyecto |

Las dos últimas partes se describen aquí porque la página depende de ellas, pero no generan tareas en este repositorio.

## 2. Historias de usuario y criterios de aceptación *(obligatorio)*

### Historia de usuario 1 - Ver los resultados con un link público (Prioridad: P1)

Una persona abre un link sin PIN y ve directamente los resultados del afiliado.

**Por qué esta prioridad**: Es el valor central; sin la pantalla de resultados, el resto no sirve.

**Prueba independiente**: Abrir un link simulado público y comprobar indicadores, desglose, período y última actualización.

**Escenarios de aceptación**:

1. **Dado** un link vigente sin PIN, **Cuando** la persona lo abre, **Entonces** ve los resultados sin ningún paso previo.
2. **Dado** un link que muestra el valor generado, **Cuando** se abren los resultados, **Entonces** aparecen Clicks, Personas registradas, Reservas y Valor generado.
3. **Dado** un link que no muestra el valor generado, **Cuando** se abren los resultados, **Entonces** ese indicador no aparece, los demás ocupan el espacio y la página no recibe el dato.
4. **Dado** un link con la comisión en su valor por defecto, **Cuando** se abren los resultados, **Entonces** no hay ninguna mención a la comisión y la página no recibe el dato.
5. **Dado** un link que muestra la comisión, **Cuando** se abren los resultados, **Entonces** aparece el indicador "Comisión" con un solo monto, sin lo que está por confirmar, el porcentaje ni la base de cálculo.
6. **Dado** un afiliado sin actividad en el período, **Cuando** se abren los resultados, **Entonces** los indicadores están en cero y el desglose dice "Todavía no hay reservas en este período.".
7. **Dado** que falla la conexión, **Cuando** se piden los resultados, **Entonces** se muestra el error con la opción de reintentar.
8. **Dado** un desglose de más de 10 filas, **Cuando** se abren los resultados, **Entonces** se ven las 10 con más reservas y "Ver todos", que despliega el resto.
9. **Dado** que los resultados están a la vista, **Cuando** pasan 5 minutos o la persona vuelve a la pestaña, **Entonces** las cifras se actualizan sin recargar ni tapar la página.
10. **Dado** un afiliado en pausa con un link vigente, **Cuando** se abre, **Entonces** se ve el aviso de link no disponible (historia 4); si Seeker lo reactiva, el link vuelve a funcionar.

---

### Historia de usuario 2 - Entrar con PIN (Prioridad: P1)

Una persona abre un link protegido, ingresa el código de 6 dígitos que le compartieron y ve los resultados.

**Por qué esta prioridad**: Es la forma de acceso del diseño principal y la que protege los resultados si el link se reenvía.

**Prueba independiente**: Abrir un link simulado con PIN, fallar una vez y después ingresar el correcto.

**Escenarios de aceptación**:

1. **Dado** un link vigente con PIN, **Cuando** la persona lo abre, **Entonces** ve "Resultados de <afiliado>", las seis casillas y el aviso del bloqueo, y la página no recibió ninguna cifra.
2. **Dado** el formulario del PIN, **Cuando** faltan dígitos, **Entonces** "Ver resultados" no se puede usar.
3. **Dado** el PIN correcto, **Cuando** elige "Ver resultados", **Entonces** ve los resultados.
4. **Dado** un PIN incorrecto, **Cuando** elige "Ver resultados", **Entonces** ve "El código no es correcto.", las casillas se vacían y puede volver a intentar.
5. **Dado** que ya ingresó con el PIN, **Cuando** recarga la página, **Entonces** sigue viendo los resultados; si cerró la pestaña o pasaron 12 horas, se le pide el PIN otra vez.
6. **Dado** que un Admin Seeker regeneró el PIN, **Cuando** alguien ingresa el anterior en el mismo link, **Entonces** cuenta como incorrecto; con el nuevo, entra.

---

### Historia de usuario 3 - Bloqueo por intentos fallidos (Prioridad: P2)

Tras 5 códigos incorrectos seguidos desde la misma dirección IP, el acceso se bloquea 15 minutos.

**Por qué esta prioridad**: Un PIN de 6 dígitos se puede adivinar si no hay límite, pero no forma parte del camino principal.

**Prueba independiente**: Fallar 5 veces en un link simulado y comprobar el bloqueo, también después de recargar.

**Escenarios de aceptación**:

1. **Dado** 4 intentos fallidos seguidos desde una IP, **Cuando** falla el quinto, **Entonces** ve "Demasiados intentos. Probá de nuevo en 15 minutos".
2. **Dado** un acceso bloqueado, **Cuando** ingresa el PIN correcto antes de los 15 minutos, **Entonces** sigue bloqueado y ve el mismo mensaje.
3. **Dado** un acceso bloqueado, **Cuando** recarga la página e intenta de nuevo, **Entonces** sigue bloqueado.
4. **Dado** que pasaron los 15 minutos, **Cuando** ingresa el PIN correcto, aunque no haya recargado, **Entonces** ve los resultados.
5. **Dado** un bloqueo en una IP, **Cuando** otra persona abre el link desde otra IP, **Entonces** puede ingresar normalmente.
6. **Dado** un bloqueo en un link, **Cuando** la misma persona abre otro link con PIN, **Entonces** puede ingresar normalmente.
7. **Dado** 4 intentos fallidos, **Cuando** ingresa el PIN correcto y más tarde vuelve a fallar una vez, **Entonces** ve "El código no es correcto." y no queda bloqueado.

---

### Historia de usuario 4 - Abrir un link que ya no está disponible (Prioridad: P2)

Una persona abre un link vencido, revocado, reemplazado, mal copiado o de un afiliado en pausa y entiende qué hacer.

**Por qué esta prioridad**: Evita un callejón sin salida y confirma que Seeker puede cortar el acceso.

**Prueba independiente**: Abrir un link simulado de cada tipo y comprobar que todos muestran lo mismo.

**Escenarios de aceptación**:

1. **Dado** un link vencido, **Cuando** se abre, **Entonces** se ve «Este link ya no está disponible» y "Pedile a quien te lo compartió uno nuevo.".
2. **Dado** un link revocado, reemplazado por uno nuevo, que nunca existió o de un afiliado en pausa, eliminado o en borrador, **Cuando** se abre, **Entonces** se ve exactamente lo mismo, sin el nombre del afiliado ni el motivo.
3. **Dado** un link con PIN que está vencido, **Cuando** se abre, **Entonces** no se pide el PIN.
4. **Dado** que el link deja de estar disponible mientras alguien ve los resultados, **Cuando** la página se actualiza (5 minutos como máximo si está a la vista), **Entonces** se reemplazan por el aviso.

---

### Historia de usuario 5 - Administrar el link (Prioridad: P2, fuera de este repositorio)

Un Admin Seeker crea el link, decide qué muestra y puede regenerarlo o revocarlo. Se construye en el backoffice y el backend; aquí queda el comportamiento esperado.

**Por qué esta prioridad**: La página se puede construir y probar con links simulados, pero no se puede publicar sin esto.

**Prueba independiente**: Desde el backoffice, crear un link, cambiar cada opción y comprobar el efecto al abrirlo.

**Escenarios de aceptación**:

1. **Dado** un afiliado sin vista compartida, **Cuando** el admin la crea, **Entonces** obtiene un link nuevo con la comisión oculta.
2. **Dado** un link vigente, **Cuando** el admin regenera el link, **Entonces** el anterior deja de funcionar de inmediato.
3. **Dado** un link con PIN, **Cuando** el admin regenera el PIN, **Entonces** la dirección no cambia y solo sirve el PIN nuevo.
4. **Dado** un link vigente, **Cuando** el admin lo revoca, **Entonces** deja de abrir de inmediato.
5. **Dado** un link con accesos, **Cuando** se consulta su registro, **Entonces** figura cada visita e intento con fecha, IP (guardada como hash) y resultado.

## 3. Mapeo de UI/UX (Figma)

Archivo: [Seeker Side Proyects - Ajustes](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes), sección 5 (`5684:19611`).

| Pantalla o estado | Nodo | Diseño |
|-------------------|------|--------|
| Ingreso con PIN (5.1) | [`5357:26544`](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=5357-26544) | Entregado |
| Resultados (5.2) | [`5357:26581`](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=5357-26581) | Entregado |
| Link no disponible (6.1) | [`5357:26733`](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=5357-26733) | Entregado; no estaba en el pedido |
| Tarjeta de configuración del admin (1.3) | [`6075:609`](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=6075-609) | Solo referencia: es del backoffice |
| PIN incorrecto, bloqueado, carga, error, sin actividad, indicador de comisión y celular | — | **Sin diseño**: se resuelven con los estilos existentes |

**Elementos comunes**: encabezado con el logo "Seeker partners" y "Vista de solo lectura". No hay menú, enlaces ni botón de ingreso.

**Ingreso con PIN**

| Elemento | Contenido |
|----------|-----------|
| Ícono | Candado |
| Título | "Resultados de <afiliado>" |
| Texto | "Ingresá el código de 6 dígitos que te compartieron." |
| Código | Seis casillas, con el mismo comportamiento que el código de recuperar contraseña |
| Botón | "Ver resultados"; mientras se valida, "Verificando…" |
| Aviso | "Después de 5 intentos fallidos el acceso se bloquea por 15 minutos." |
| Estado: incorrecto | "El código no es correcto." bajo las casillas |
| Estado: bloqueado | "Demasiados intentos. Probá de nuevo en 15 minutos" |

**Resultados**

| Elemento | Contenido |
|----------|-----------|
| Antetítulo y título | "Afiliado Seeker · <país>" y "Resultados de <afiliado>" |
| Período y actualización | "Octubre 2026 · actualizado hace 5 min"; con menos de 1 minuto, "actualizado hace un momento"; después, en horas ("hace 3 h") o días ("hace 2 días") |
| Indicadores | Clicks, Personas registradas, Reservas y, según la configuración, Valor generado (destacado) y Comisión |
| "Por venue y evento" | Una fila por venue o evento con reservas: nombre, detalle, barra y cantidad de reservas ("1 reserva" en singular). Con más de 10, botón "Ver todos" (agregado: no está en el diseño) |
| Pie | "Esta vista fue compartida por Seeker. No muestra datos personales de clientes." |

## 4. Especificación de backend y APIs

> **Contrato del backend** (`backoffice-backend`, rama `feature-portal-afiliados`, `specs/001-portal-afiliado`), revisado y ajustado el 2026-12-21. Este repositorio solo consume las dos operaciones del visitante y usa sus nombres tal cual.

### Operaciones del visitante (las usa esta página)

Base `/api/admin/v1`. Ninguna lleva la sesión del portal. Todas las respuestas, también los errores, llegan con `X-Robots-Tag: noindex` y `Cache-Control: no-store, private`. Límite: 60 pedidos por minuto por IP.

| Operación | Método y ruta | Envía | Recibe |
|-----------|---------------|-------|--------|
| Consultar el link y sus resultados | `GET vistas-compartidas/{token}` | Cabecera `X-Vista-Acceso` con el `access` de desbloquear, si el link pide PIN | Resultados (abajo) |
| Validar el PIN | `POST vistas-compartidas/{token}/desbloquear` | `{ pin }` en el cuerpo | `{ access, expires_at }`: el acceso vale 12 h y deja de servir si se regenera el PIN o el link |

Las respuestas llegan como `{ status, data, codigo }`; la página usa `data` y, en los errores, `codigo`.

### Resultados (`data` del `GET`)

| Campo | Tipo | Regla |
|-------|------|-------|
| `affiliate.name` | texto | |
| `currency` | `MXN` \| `ARS` | Define el país del antetítulo y el formato de las cifras |
| `period` | `type` (`current_month` \| `last_30_days` \| `fixed`), `date_from`, `date_to` | Fechas ya resueltas por el backend (AAAA-MM-DD) |
| `updated_at` | `AAAA-MM-DD HH:MM:SS` | Hora del cálculo, sin zona horaria: es la hora del backend |
| `kpis.clicks`, `kpis.registrations`, `kpis.sales` | enteros | Siempre. `sales` son las reservas (órdenes sin anular): se muestra como "Reservas" |
| `kpis.generated_value` | número | **Ausente** si el link o el modo de comisión del afiliado no lo muestran |
| `kpis.average_ticket` | número | Ausente como el anterior. La página no lo muestra: no está en el diseño |
| `kpis.commission` | número | Un solo monto. **Ausente** si el link o el modo de comisión del afiliado no lo muestran |
| `by_venue_event[]` | `venue { id, name }`, `event { id, name, date }` o `null`, `other_events`, `sales` y, como en `kpis`, `generated_value` y `commission` | Sin datos de clientes ni de reservas individuales. Llega ordenado por valor y puede traer filas con `sales` en 0: la página las ordena por reservas y deja afuera las que no tienen |

Cada fila del desglose se lee así: con `event`, el evento y debajo "<venue> · <fecha>"; sin `event` y con `other_events`, el venue y debajo "Otros eventos"; sin ninguno de los dos, el venue y debajo "Venue".

### Errores

| HTTP | `codigo` | Cuándo | Qué ve la persona |
|------|----------|--------|-------------------|
| 401 | 19006 | Link con PIN sin acceso vigente (falta, venció o cambió el PIN). `data` trae solo `affiliate { name }` | El ingreso con PIN |
| 422 | 19007 | PIN incorrecto, del primero al cuarto fallo seguido | "El código no es correcto." |
| 429 | 19008 | Quinto fallo seguido, o cualquier intento durante los 15 minutos de bloqueo | "Demasiados intentos. Probá de nuevo en 15 minutos" |
| 429 | — | Límite de pedidos por IP | Igual que el anterior en el ingreso con PIN; en los resultados, el error con reintento |
| 404 | 19005 | Vencido, revocado, reemplazado, inexistente o de un afiliado en pausa, eliminado o en borrador | «Este link ya no está disponible» |
| Sin conexión, 500 u otro | — | | "No pudimos conectarnos. Probá de nuevo." con reintento. A pantalla completa, la primera frase es el título |

El 401 no cierra la sesión del portal: estos pedidos nunca la llevan. Los casos del 404 comparten código y texto a propósito: distinguirlos le confirmaría a un extraño que el link existió.

### Operaciones del Admin Seeker (backoffice, otro proyecto)

`afiliados/{id}/vista-compartida`: `GET`, `POST` (crear), `PUT` (cambiar la configuración), `DELETE` (revocar), y `PATCH …/regenerar-link` y `PATCH …/regenerar-pin`.

**Vista compartida** (backend): `token` de 32 caracteres al azar; acceso `public` o `pin`; PIN de 6 dígitos guardado cifrado; `show_commission` (por defecto, no) y `show_sales_value`; período `current_month`, `last_30_days` o `fixed` (con `date_from` y `date_to`); vencimiento opcional, al final del día; revocar es una baja lógica. Un afiliado tiene una sola vista vigente.

**Registro de accesos** (backend): cada visita y cada intento de PIN, con fecha, IP como hash y resultado (`vista`, `pin_ok` o `pin_fallido`). Nunca guarda el PIN ingresado.

### Preguntas para el backend

1. ~~¿Las cifras se calculan al momento o cada cierto tiempo?~~ Al momento (Aclaraciones, 2026-12-21).
2. ¿La dirección `seekerparking.<país>/r/` sirve esta página, si el portal se publica en otro dominio? **Abierta**: además choca con `/r/[code]` de los links de cupones del sitio público (pregunta abierta en el backend).
3. ~~¿Quién agrega el encabezado `noindex` en la respuesta de `/r/`?~~ Las respuestas de la API lo traen; la página pone la etiqueta y el servidor que sirve el HTML de `/r/` tiene que enviar el encabezado (pendiente antes de publicar).
4. ~~¿Hay además un límite de intentos por link?~~ No: el bloqueo es por IP y por link, más 60 pedidos por minuto por IP.
5. ¿Cuánto tiempo se conserva el registro de accesos? **Abierta**: lo define legal. La IP se guarda como hash.
6. ¿El vencimiento ("hasta las 23:59") y los períodos usan la hora del país del afiliado? **Abierta**: hoy el backend usa la hora de Argentina también en México (ticket aparte en el backend).

## 5. Casos límite y manejo de excepciones

- **PIN con ceros iniciales** (`004821`): se conserva y se valida completo.
- **PIN pegado con espacios** ("482 913", como lo muestra el backoffice): se aceptan los seis dígitos.
- **Doble clic en "Ver resultados"**: se envía un solo intento.
- **Falla la conexión al validar el PIN**: se conservan los dígitos y la página no lo muestra como código incorrecto.
- **Personas que comparten IP** (una oficina): comparten los intentos y el bloqueo del mismo link.
- **Link público que pasa a tener PIN, o acceso que vence, con la página abierta**: en la siguiente actualización se pide el PIN.
- **Vence hoy**: el link funciona hasta las 23:59 del país del afiliado (ver pregunta 6 de la sección 4).
- **Rango fijo con fechas futuras o sin actividad**: se ven ceros, no un error.
- **Primer día del mes con "Mes en curso"**: se ve el mes nuevo, aunque esté en cero.
- **Desglose de 10 filas o menos**: no aparece "Ver todos".
- **Desglose desplegado**: sigue desplegado cuando se actualizan las cifras.
- **Falla una actualización automática**: se conservan las últimas cifras con su hora de actualización y se vuelve a intentar en la siguiente.
- **Nombres largos** de afiliado, venue o evento: pasan a otra línea sin cortar el contenido.
- **Cifras grandes**: no se desbordan en un celular de 320 px.
- **Una persona con sesión en el portal abre un link**: ve lo mismo que cualquier visitante y su sesión no cambia.
- **Link incompleto** (`/r/` sin token): se ve la página "no encontrada" del portal.

## 6. Requisitos *(obligatorio)*

### Requisitos funcionales

**Acceso**

- **FR-001**: La página DEBE abrirse en `/r/<token>` sin iniciar sesión y sin usar ni alterar una sesión del portal.
- **FR-002**: Con un link público vigente, DEBE mostrar los resultados sin pasos previos.
- **FR-003**: Con un link con PIN, DEBE pedir los 6 dígitos antes de mostrar o recibir cualquier cifra. Antes del PIN solo se conoce el nombre del afiliado.
- **FR-004**: "Ver resultados" DEBE estar inactivo hasta completar los 6 dígitos y mientras se valida el código, cuando dice "Verificando…".
- **FR-005**: Con un PIN incorrecto, DEBE mostrar "El código no es correcto.", vaciar las casillas y llevar el foco a la primera. El mensaje desaparece al volver a escribir.
- **FR-006**: Después de un PIN correcto, el acceso DEBE durar hasta cerrar la pestaña, aunque se recargue, con un máximo de 12 horas. Después se vuelve a pedir el PIN.
- **FR-007**: El PIN NO DEBE aparecer en la dirección ni guardarse en el navegador.

**Bloqueo**

- **FR-008**: Tras el quinto intento fallido seguido desde la misma IP en un link, DEBE mostrar "Demasiados intentos. Probá de nuevo en 15 minutos" y no aceptar ningún código durante ese tiempo. Las casillas siguen activas, y cada intento muestra el mismo mensaje sin alargar el bloqueo. Un PIN correcto vuelve la cuenta a cero. El control lo hace el backend.
- **FR-009**: El bloqueo DEBE mantenerse aunque se recargue la página o se abra en otro navegador con la misma IP.

**Link no disponible**

- **FR-010**: Con un link vencido, revocado, reemplazado, inexistente o de un afiliado en pausa, eliminado o en borrador, DEBE mostrar «Este link ya no está disponible» y "Pedile a quien te lo compartió uno nuevo.", igual en todos los casos y sin nombrar al afiliado.
- **FR-011**: Si el link deja de estar disponible mientras se ven los resultados, DEBE reemplazarlos por ese aviso en la siguiente actualización (FR-030).

**Resultados**

- **FR-012**: DEBE mostrar el afiliado, su país, el período y cuándo se actualizaron los datos ("actualizado hace un momento" si pasó menos de 1 minuto; minutos hasta 1 hora, horas hasta 1 día y después días).
- **FR-013**: DEBE mostrar siempre Clicks, Personas registradas y Reservas.
- **FR-014**: DEBE mostrar el Valor generado solo si el link lo permite.
- **FR-015**: DEBE mostrar la comisión solo si el link lo permite, en un solo monto, sin lo que está por confirmar ni datos de pagos o liquidaciones. Nunca muestra el porcentaje ni la base.
- **FR-016**: Lo que el link no permite ver NO DEBE llegar al navegador.
- **FR-017**: DEBE mostrar el desglose de los venues y eventos con reservas en el período, de mayor a menor cantidad de reservas, con una barra proporcional a la fila más alta. Con más de 10 filas, DEBE mostrar las 10 primeras y un botón "Ver todos" que despliega el resto.
- **FR-018**: El período DEBE leerse según su tipo: el mes ("Octubre 2026"), "Últimos 30 días" o el rango de fechas. El visitante no lo puede cambiar.
- **FR-019**: NO DEBE mostrar ni recibir datos personales de clientes ni detalle de reservas individuales.
- **FR-020**: Las cifras DEBEN mostrarse como las entrega la API, con el formato y la moneda del país del afiliado.
- **FR-030**: Las cifras DEBEN actualizarse solas al volver a la pestaña y cada 5 minutos mientras está a la vista. Si una actualización falla, se conservan las últimas.

**Generales**

- **FR-021**: La página DEBE pedir a los buscadores que no la indexen, en todos sus estados.
- **FR-022**: DEBE tener estados de carga, error con reintento y sin actividad ("Todavía no hay reservas en este período.").
- **FR-023**: DEBE funcionar con teclado y lector de pantalla, y verse completa desde 320 px de ancho.
- **FR-024**: El token DEBE tratarse como secreto: no se registra ni se envía a otros sitios.

**Administración (backoffice y backend, fuera de este repositorio)**

- **FR-025**: El Admin Seeker DEBE poder configurar tipo de acceso, comisión (por defecto, no), valor generado, período y vencimiento opcional.
- **FR-026**: El token DEBE tener al menos 22 caracteres aleatorios y no contener datos del afiliado.
- **FR-027**: Regenerar el link DEBE invalidar el anterior de inmediato. Revocarlo, también.
- **FR-028**: Regenerar el PIN DEBE conservar la dirección y terminar los accesos abiertos con el PIN anterior.
- **FR-029**: DEBE registrarse cada visita e intento de acceso con fecha, IP (como hash) y resultado, sin guardar el PIN ingresado.

### Entidades clave

- **Vista compartida**: el link de un afiliado, con su tipo de acceso, lo que muestra, el período y el vencimiento.
- **Acceso**: el permiso que obtiene un visitante al ingresar el PIN correcto; vale en esa pestaña y hasta 12 horas.
- **Resultados**: los indicadores del período y cuándo se actualizaron.
- **Fila del desglose**: un venue o evento con su cantidad de reservas.
- **Registro de acceso**: un intento, con fecha, IP y resultado.

## 7. Criterios de éxito *(obligatorio)*

- **SC-001**: Con un link público, una persona ve los resultados en menos de 3 segundos con una conexión móvil normal.
- **SC-002**: El 95 % de quienes tienen el PIN correcto llegan a los resultados en menos de 30 segundos y al primer intento.
- **SC-003**: Ninguna respuesta que recibe la página contiene datos de clientes ni cifras que el link no permite ver.
- **SC-004**: Desde una misma IP no se pueden probar más de 5 códigos incorrectos seguidos cada 15 minutos en un link.
- **SC-005**: Un link revocado, regenerado o vencido deja de mostrar resultados en el siguiente intento de abrirlo y, en una página que ya estaba a la vista, en 5 minutos como máximo.
- **SC-006**: Todos los estados se ven completos, sin desplazamiento horizontal, entre 320 y 1440 px.

## 8. Supuestos

- **Datos simulados**: se construyó con respuestas simuladas; se conecta con el contrato de la sección 4, y los datos simulados pasan a tener su misma forma.
- **Nombre del afiliado antes del PIN**: se muestra, como en el diseño; el backend lo envía en la respuesta que pide el PIN. Quien tenga el link sabe de qué afiliado es, aunque no tenga el PIN.
- **Mensaje del bloqueo**: es fijo, sin cuenta regresiva.
- **Textos sin diseño**: "El código no es correcto." y "Demasiados intentos…" se reutilizan de la spec 001.
- **Barra del desglose**: en el diseño no corresponde al total ni a la fila más alta; se usa la fila más alta como referencia.
- **Suma del desglose**: las filas del diseño suman 439 y el indicador dice 640. Se toma como ejemplo incompleto: se espera que el backend envíe todas las filas con reservas.
- **Comisión y valor a la vista**: si el admin muestra ambos, se puede estimar una proporción entre ellos. El porcentaje real no se muestra; queda a criterio del admin.
- **Un link por afiliado**: la tarjeta del backoffice muestra uno solo.
- **Ejemplo de link del diseño**: `9fK2-ocesa` no cumple la regla del token (es corto y nombra al afiliado); vale la regla.
- **Países**: México y Argentina, con una publicación por país, como en la spec 001.
- **Fuera de alcance**: pantallas del backoffice, descargar o imprimir los resultados, elegir otro período y avisar cuándo alguien abre el link.
