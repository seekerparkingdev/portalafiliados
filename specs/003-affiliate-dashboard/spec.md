# Especificación: Mi panel

**Rama**: `003-affiliate-dashboard`

**Creada**: 2026-12-17

**Estado**: Construida con datos simulados. Contrato del backend acordado el 2026-12-22 (`contracts/api.md`); conectada y probada contra el backend; falta medir la velocidad con el backend desplegado

**Pedido original**: "Mi Panel (Dashboard de ventas): link principal con código y descuento, copiar («¡Copiado!» durante 2 segundos) y compartir con el menú nativo cuando está disponible; filtros de venue, evento, agrupación semanal o mensual y rango de fechas; selector «Todas las ventas de mis eventos / Solo vía mis links», visible solo si el afiliado comparte links y alguna regla le da 'todas las ventas'; indicadores de clicks, registros, ventas y, solo si están habilitados, valor generado y comisión; gráfico de ventas y registros; tarjeta de pagos (a cobrar, por confirmar, anulado y cobrado en el año); listas de venues y eventos con copia rápida del link. Nunca muestra porcentajes ni bases de comisión, el service charge, reglas de otros afiliados, venues o eventos fuera de su alcance ni datos personales de clientes. En menos de 768 px, indicadores en 2 columnas y botones de copiar de 44 px como mínimo."

## Referencias de diseño

Archivo de Figma "Seeker Side Proyects + Ajustes", página "Seeker Parking V.2 - Afiliados_V2".

| Pantalla | Nodo | Estado del diseño |
|----------|------|-------------------|
| 4.2 Mi panel | [5357:25736](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=5357-25736) | Escritorio. Las variantes por rol (8185:56608, 8185:57902, 8185:58094, 8216:1335) tienen el mismo contenido |
| 4.6 Panel móvil | [5684:19540](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=5684-19540) | 390 px |
| "Sin ventas todavía" y "Cuenta pausada" (dentro de 6.1) | [5357:26636](https://www.figma.com/design/yHBd8VwAzFVinlMqxZG8Kj/Seeker-Side-Proyects---Ajustes?node-id=5357-26636) | Tarjetas con textos |
| Notas de 4.2 y 4.6 | 6075:2243 y 6075:2255 | Texto: alcance, "Por confirmar" y barra inferior |
| Período en escritorio ("Esta semana / Este mes / Personalizado"), filtros, valor generado, pagos y gráfico en el celular, selección de fechas, «¡Copiado!», carga, error y comisión o valor ocultos | (no existe) | Se definen en esta feature |

## Aclaraciones

### Sesión 2026-12-17

- P: ¿Cómo se elige el período? → R: "Esta semana / Este mes / Personalizado" define las fechas de todo el panel, en escritorio y en el celular; "Semanal / Mensual" solo agrupa el gráfico. En escritorio es un control agregado al diseño (FR-009, FR-010).
- P: ¿Qué pasa con las listas de más de 3 filas? → R: se ven 3 y el resto está en "Todos los links"; si Mis links está apagada, se ven todos (FR-022).
- P: ¿Qué se muestra en el celular? → R: todo el contenido: primero lo del diseño móvil, en su orden, y después los pagos y el gráfico (FR-028).
- P: ¿Qué eventos aparecen en "Mis eventos" si hay próximos y terminados? → R: primero los próximos y en curso, por ventas; los terminados completan los 5 lugares y no tienen "Copiar link" (FR-019, FR-020, FR-022).
- P: ¿Qué reemplaza el mensaje "Todavía no hay ventas"? → R: solo el gráfico; el resto del panel se sigue viendo (FR-004).
- P: ¿Qué hacemos con la variación de clicks y ventas, que el backend hoy no entrega? → R: se le pide al backend, contra los mismos días del período anterior; si no llega, no se muestra (FR-015).
- P: ¿Cuál es el rango más largo en "Personalizado"? → R: 12 meses, sin fechas futuras (FR-010).
- P: ¿Qué dice el aviso de pausa si el afiliado no ve comisiones o no comparte links? → R: se quita la parte que no corresponde (FR-026).

### Sesión 2026-12-18

- P: ¿Cuántas filas muestran "Mis venues" y "Mis eventos"? → R: 3, con "Todos los links" si Mis links está habilitada; reemplaza las 5 de la sesión anterior (FR-022).
- P: ¿Desde qué ancho "Tus pagos" va al lado del gráfico? → R: desde 768 px, igual que las dos listas lado a lado (FR-028).
- P: ¿Los enlaces de texto del panel también miden 44 px en el celular? → R: sí, "Todos los links" y "Ver detalle de pagos", solo en la zona que se toca (FR-027).

### Sesión 2026-12-22 (conexión con el backend)

- P: ¿Qué muestran las filas de "Mis venues" y "Mis eventos", si el backend solo manda nombre, fecha y link? → R: lo mismo que el diseño; el backend suma por fila ventas, valor (si el afiliado lo ve), clicks de cada venue y el estado de cada evento, ya ordenadas (FR-019, FR-020).
- P: ¿Qué datos secundarios se suman al backend? → R: todos: variación de clicks y ventas, parte de los clicks que se registró, ticket promedio y ventas del mes por links (FR-003, FR-015).
- P: ¿Qué suma "A cobrar en <mes>", si todavía no hay registro de pagos? → R: las comisiones confirmadas el mes anterior, sin importar la fecha de la venta. Lo confirmado en el mes en curso aparece el mes siguiente, y lo anterior no se ve en la tarjeta (FR-017).
- P: ¿Qué ven en "A cobrar" los afiliados que cobran por quincena o al cierre de cada evento? → R: "A cobrar", sin mes, con el total confirmado, hasta que existan las liquidaciones (FR-017).
- P: El backend pasó a enviar las variaciones y la parte de los clicks que se registró ya en porcentaje (12.5 es 12,5 %), ¿cambia lo que se ve? → R: no; el panel las muestra igual que antes y se adapta al formato nuevo (FR-015).

## Escenarios de usuario y pruebas *(obligatorio)*

### Historia de usuario 1 - Ver mis resultados (Prioridad: P1)

Una persona del afiliado entra al portal y ve cómo le va: clicks, registros, ventas y, si está habilitado, el valor generado y su comisión, con un gráfico de la evolución.

**Por qué esta prioridad**: Es lo que el afiliado viene a buscar y lo que hoy Seeker le informa a mano.

**Prueba independiente**: Ingresar con afiliados simulados de cada configuración y comprobar qué indicadores aparecen y que el gráfico coincide con los datos.

**Escenarios de aceptación**:

1. **Dado** un afiliado que ve comisión y valor, **Cuando** abre el panel, **Entonces** ve los cinco indicadores: Clicks, Registros, Ventas, Valor generado y Tu comisión.
2. **Dado** un afiliado que ve solo su comisión, **Cuando** abre el panel, **Entonces** no aparece el valor generado en los indicadores ni en las listas, y los demás ocupan el espacio.
3. **Dado** un afiliado que no ve comisión, **Cuando** abre el panel, **Entonces** no hay ninguna mención a la comisión ni tarjeta de pagos.
4. **Dado** la agrupación semanal, **Cuando** mira el gráfico, **Entonces** ve un par de barras (ventas y registros) por semana, con cero en las semanas sin actividad.
5. **Dado** que falla la conexión, **Cuando** abre el panel, **Entonces** ve el error con la opción de reintentar.
6. **Dado** un afiliado que todavía no tuvo ninguna venta, **Cuando** abre el panel, **Entonces** ve "Todavía no hay ventas", "Compartí tu link y vas a ver acá cada reserva." y "Copiar mi link" en el lugar del gráfico, y sigue viendo sus clicks, registros y links.
7. **Dado** una persona con rol Lectura, **Cuando** abre el panel, **Entonces** ve lo mismo que Admin y Finanzas.

---

### Historia de usuario 2 - Copiar y compartir mi link principal (Prioridad: P1)

La persona toma el link principal del afiliado, con su descuento y código a la vista, y lo comparte.

**Por qué esta prioridad**: Compartir es lo que genera las ventas del afiliado, y se puede entregar sin el resto.

**Prueba independiente**: Copiar el link y pegarlo en otro lugar; compartirlo desde un celular.

**Escenarios de aceptación**:

1. **Dado** un afiliado que comparte links, **Cuando** abre el panel, **Entonces** ve su link principal, el descuento que reciben sus clientes y el código.
2. **Dado** el link a la vista, **Cuando** elige "Copiar", **Entonces** el link queda copiado y el botón dice «¡Copiado!» durante 2 segundos.
3. **Dado** un dispositivo con menú para compartir, **Cuando** elige "Compartir", **Entonces** se abre ese menú con el link.
4. **Dado** un dispositivo sin ese menú, **Cuando** elige "Compartir", **Entonces** el link se copia y se ve «¡Copiado!».
5. **Dado** un afiliado que no comparte links, **Cuando** abre el panel, **Entonces** no aparece ningún link, botón de copiar ni mención a compartir.

---

### Historia de usuario 3 - Filtrar los resultados (Prioridad: P2)

La persona acota los resultados por venue, evento, fechas y, si corresponde, por el origen de las ventas.

**Por qué esta prioridad**: Permite responder preguntas concretas, pero el panel ya sirve sin filtrar.

**Prueba independiente**: Aplicar cada filtro y su combinación y comprobar que cambian los indicadores, el gráfico y las listas.

**Escenarios de aceptación**:

1. **Dado** el filtro de venue, **Cuando** lo abre, **Entonces** ve solo los venues de su alcance y la opción "Todos mis venues (N)".
2. **Dado** un venue elegido, **Cuando** abre el filtro de evento, **Entonces** ve solo los eventos de ese venue.
3. **Dado** un evento elegido, **Cuando** cambia a un venue que no lo tiene, **Entonces** el filtro de evento vuelve a "Todos mis eventos".
4. **Dado** un afiliado que comparte links y ve todas las ventas de sus eventos, **Cuando** elige "Solo vía mis links", **Entonces** las ventas, el valor y la comisión cuentan solo lo que llegó por sus links; los clicks y registros no cambian.
5. **Dado** un afiliado que no comparte links, o que solo ve las ventas de sus links, **Cuando** abre el panel, **Entonces** ese selector no aparece.
6. **Dado** un período sin actividad, **Cuando** lo elige, **Entonces** los indicadores quedan en cero y el gráfico muestra el período completo en cero.
7. **Dado** un rango con la fecha de fin anterior a la de inicio, con fechas futuras o de más de 12 meses, **Cuando** intenta aplicarlo, **Entonces** no se aplica y se explica el motivo.
8. **Dado** que recién entra al panel, **Cuando** mira el período, **Entonces** está elegido "Esta semana".
9. **Dado** el panel a la vista, **Cuando** elige "Este mes" o aplica un rango en "Personalizado", **Entonces** cambian los indicadores, el gráfico y las listas.
10. **Dado** cualquier período, **Cuando** mira los resultados, **Entonces** ve sus fechas y la última actualización de los datos.
11. **Dado** un martes con "Esta semana", **Cuando** mira la variación, **Entonces** compara lunes y martes con lunes y martes de la semana pasada.
12. **Dado** un período elegido, **Cuando** cambia entre "Semanal" y "Mensual", **Entonces** solo cambia el gráfico.

---

### Historia de usuario 4 - Saber cuánto voy a cobrar (Prioridad: P2)

La persona ve el estado de sus comisiones: cuánto tiene a cobrar, cuánto falta confirmar, cuánto se anuló y cuánto cobró en el año.

**Por qué esta prioridad**: Responde la segunda pregunta más frecuente; el detalle está en Pagos.

**Prueba independiente**: Abrir el panel con y sin la sección de pagos habilitada.

**Escenarios de aceptación**:

1. **Dado** un afiliado con pagos habilitados y que ve su comisión, **Cuando** abre el panel, **Entonces** ve "Tus pagos" con los cuatro montos y "Ver detalle de pagos".
2. **Dado** un afiliado sin la sección de pagos, o que no ve comisión, **Cuando** abre el panel, **Entonces** la tarjeta no aparece y el gráfico ocupa su lugar.
3. **Dado** que todavía no se informa lo cobrado en el año, **Cuando** ve la tarjeta, **Entonces** ese monto muestra "—" y no un cero.
5. **Dado** un afiliado que cobra por mes, **Cuando** abre el panel en diciembre, **Entonces** ve "A cobrar en diciembre" con las comisiones confirmadas en noviembre, aunque la venta sea anterior.
6. **Dado** un afiliado que cobra por quincena o al cierre de cada evento, **Cuando** abre el panel, **Entonces** ve "A cobrar", sin mes, con el total confirmado.
4. **Dado** cualquier filtro aplicado, **Cuando** mira "Tus pagos", **Entonces** los montos no cambian.

---

### Historia de usuario 5 - Copiar el link de un venue o evento (Prioridad: P2)

La persona encuentra uno de sus venues o eventos, ve cómo le va y copia su link.

**Por qué esta prioridad**: Es un atajo; la gestión completa está en Mis links.

**Prueba independiente**: Copiar el link de un venue y el de un evento y comprobar que son los que corresponden.

**Escenarios de aceptación**:

1. **Dado** un afiliado con venues y eventos, **Cuando** abre el panel, **Entonces** ve "Mis venues" (clicks, ventas y valor) y "Mis eventos" (fecha, ventas y valor), solo de su alcance.
2. **Dado** una fila con link, **Cuando** elige "Copiar link", **Entonces** se copia el de esa fila y solo ese botón dice «¡Copiado!».
3. **Dado** un venue o evento sin link vigente, **Cuando** ve la fila, **Entonces** no tiene botón de copiar.
4. **Dado** un celular, **Cuando** toca copiar, **Entonces** el botón mide al menos 44 px de alto y de ancho.
5. **Dado** un afiliado con más de 3 venues o eventos y Mis links habilitada, **Cuando** abre el panel, **Entonces** ve las primeras 3 filas de cada lista, según su orden, y "Todos los links".
6. **Dado** el mismo afiliado con Mis links apagada, **Cuando** abre el panel, **Entonces** ve todos sus venues y eventos, sin "Todos los links".
7. **Dado** un evento próximo sin ventas y uno terminado con muchas, **Cuando** mira "Mis eventos", **Entonces** el próximo está antes, y el terminado no tiene botón de copiar.

---

### Historia de usuario 6 - Moverme por el portal (Prioridad: P2)

La persona pasa del panel a las demás secciones habilitadas, desde el encabezado o, en el celular, desde la barra inferior.

**Por qué esta prioridad**: El panel es la primera pantalla con navegación, y las secciones siguientes la necesitan.

**Prueba independiente**: Comprobar las opciones con distintas secciones habilitadas, en escritorio y en celular.

**Escenarios de aceptación**:

1. **Dado** un afiliado con todo habilitado, **Cuando** abre el portal, **Entonces** ve Mi panel, Mis links, Ventas y Pagos, con la sección actual marcada.
2. **Dado** un afiliado con una sección apagada, **Cuando** abre el portal, **Entonces** esa opción no aparece.
3. **Dado** un ancho menor a 768 px, **Cuando** abre el portal, **Entonces** la navegación está en una barra inferior: Panel, Links, Ventas y Pagos.

---

### Historia de usuario 7 - Entender que mi cuenta está en pausa (Prioridad: P3)

La persona de un afiliado pausado entiende por qué sus links no suman y qué puede seguir haciendo.

**Por qué esta prioridad**: Es poco frecuente, pero sin aviso genera consultas a Seeker.

**Prueba independiente**: Abrir el panel con un afiliado simulado en pausa.

**Escenarios de aceptación**:

1. **Dado** un afiliado en pausa que comparte links y ve sus pagos, **Cuando** abre el panel, **Entonces** ve "Tu cuenta está en pausa" y "Podés ver tu historial y cobrar lo pendiente. Tus links no generan comisiones nuevas.".
2. **Dado** un afiliado en pausa, **Cuando** mira sus links, **Entonces** los ve, sin el descuento y con copiar y compartir desactivados.
3. **Dado** un afiliado en pausa que no ve comisión, **Cuando** abre el panel, **Entonces** el aviso dice solo "Tu cuenta está en pausa" y "Podés ver tu historial.".

### Casos límite

- **Cambio de afiliado desde el menú**: el panel muestra el nuevo afiliado con los filtros en su valor inicial y nunca mezcla datos de los dos.
- **Actualización con datos a la vista**: al cambiar un filtro se conservan los resultados anteriores, señalados como en actualización, hasta que llegan los nuevos.
- **Respuestas fuera de orden**: con cambios rápidos de filtros, se muestra el resultado del último elegido.
- **Falla una parte**: si los filtros cargaron pero los resultados no, el error reemplaza solo los resultados.
- **El navegador no permite copiar**: se avisa que no se pudo; no se muestra «¡Copiado!».
- **La persona cierra el menú de compartir sin elegir**: no es un error.
- **Dos copias seguidas**: «¡Copiado!» pasa al último botón usado.
- **Configuración cambiada por Seeker con la sesión abierta**: se aplica en la siguiente consulta.
- **Acceso quitado con la sesión abierta**: se aplica lo definido en la spec 001 para quien ya no pertenece al afiliado.
- **Período anterior sin datos para comparar**: no se muestra la variación.
- **Cero clicks**: no se muestra qué parte de los clicks se registró.
- **Muchas semanas en el gráfico** (hasta unas 53, con 12 meses): todas se pueden ver sin desplazar la página hacia los lados.
- **Nombres largos y montos grandes**: pasan a otra línea o se ajustan, sin cortarse.
- **Afiliado sin venues ni eventos**: las listas lo indican, sin error.

## Requisitos *(obligatorio)*

### Requisitos funcionales

**General**

- **FR-001**: "Mi panel" DEBE ser la primera pantalla después de ingresar y elegir afiliado, para todos los roles, y reemplaza a la provisional.
- **FR-002**: Todo lo que muestra DEBE corresponder al afiliado elegido y a su alcance.
- **FR-003**: El panel DEBE saludar con "Hola, <afiliado>". Si el afiliado comparte links, debajo DEBE decir "Tus links generaron **N ventas** este mes."; si además ve su comisión, agrega "Seguí compartiendo para sumar comisión.". Sin ventas en el mes, la primera frase no se muestra; en pausa, no se muestra la segunda.
- **FR-004**: DEBE tener estados de carga, error con reintento y sin ventas ("Todavía no hay ventas", "Compartí tu link y vas a ver acá cada reserva." y "Copiar mi link"). Este último es solo para quien nunca tuvo ventas y ocupa el lugar del gráfico: el link principal, los filtros, los indicadores, los pagos y las listas se siguen viendo. Quien no comparte links ve solo el título.

**Link principal**

- **FR-005**: Si el afiliado comparte links y tiene un link principal (el vigente más viejo a su página, que indica el sistema de Seeker), DEBE mostrar "Tu link principal · todos tus venues", el link, "Copiar" y "Compartir", y "Tus clientes reciben <descuento> · Código <código>". Sin descuento, solo el código.
- **FR-006**: Copiar DEBE mostrar «¡Copiado!» durante 2 segundos en el botón usado y anunciarlo a lectores de pantalla.
- **FR-007**: Compartir DEBE abrir el menú del dispositivo con el link y, si no existe, copiarlo.

**Filtros**

- **FR-008**: DEBE permitir filtrar por venue y por evento, uno de cada uno, solo entre los de su alcance. El evento depende del venue elegido.
- **FR-009**: DEBE permitir agrupar el gráfico por semana o por mes ("Semanal / Mensual"), con semana como valor inicial. Solo afecta al gráfico.
- **FR-010**: DEBE permitir elegir el período con "Esta semana / Este mes / Personalizado", con "Esta semana" como valor inicial, en escritorio y en el celular. "Personalizado" pide fecha de inicio y de fin, y no acepta un fin anterior al inicio, fechas futuras ni más de 12 meses; en cada caso explica el motivo.
- **FR-011**: El selector "Todas las ventas de mis eventos / Solo vía mis links" DEBE aparecer solo si el afiliado comparte links y alguna regla le permite ver todas las ventas. Su valor inicial es "Todas las ventas de mis eventos".
- **FR-012**: El período, el venue, el evento y el origen DEBEN aplicarse a los indicadores, el gráfico y las listas, y NO a "Tus pagos", al link principal ni al saludo.

**Indicadores**

- **FR-013**: DEBE mostrar siempre Clicks, Registros y Ventas.
- **FR-014**: DEBE mostrar "Valor generado" y "Tu comisión" solo si la configuración del afiliado lo permite, cada uno por separado.
- **FR-015**: Cada indicador DEBE llevar su dato secundario, como en el diseño: Clicks y Ventas, la variación contra los mismos días transcurridos del período anterior (en "Personalizado", contra la misma cantidad de días justo anteriores); Registros, qué parte de los clicks representa; Valor generado, el ticket promedio; Tu comisión, "Confirmada + pendiente". Si el sistema de Seeker no entrega un dato secundario, NO DEBE mostrarse, y el indicador se ve igual sin él.

**Gráfico y pagos**

- **FR-016**: DEBE mostrar "Ventas y registros por semana" (o "por mes"), con un par de barras por período del rango, cero donde no hubo actividad y leyenda. Los valores exactos DEBEN poder conocerse también con teclado y lector de pantalla.
- **FR-017**: Si la sección de pagos está habilitada y el afiliado ve su comisión, DEBE mostrar "Tus pagos": "A cobrar en <mes>" destacado, "Por confirmar", "Anulado (reembolsos)" en negativo y "Cobrado en <año>", con "Ver detalle de pagos", que lleva a Pagos. Si el afiliado cobra por mes, "A cobrar en <mes>" DEBE ser el mes en curso y sumar las comisiones confirmadas el mes anterior; si cobra por quincena o al cierre de cada evento, DEBE decir "A cobrar", sin mes, con el total confirmado.
- **FR-018**: Un monto que todavía no se informa DEBE mostrarse como "—".

**Venues y eventos**

- **FR-019**: DEBE mostrar "Mis venues" (nombre, clicks y ventas) y "Mis eventos" (nombre, fecha y ventas), de mayor a menor cantidad de ventas. En "Mis eventos", los próximos y en curso DEBEN ir antes que los terminados; a igual cantidad de ventas, va primero el de fecha más cercana. El valor generado de cada fila aparece solo si está permitido (FR-014).
- **FR-020**: Cada fila con link vigente, salvo los eventos terminados, DEBE tener "Copiar link" ("Copiar" en el celular), que funciona como FR-006 y cuyo nombre para lectores de pantalla indica de qué venue o evento es.
- **FR-021**: "Todos los links" DEBE llevar a Mis links, y aparecer solo si esa sección está habilitada.
- **FR-022**: Cada lista DEBE mostrar como máximo 3 filas, las primeras según el orden de FR-019, si Mis links está habilitada; si está apagada, DEBE mostrarlos todos.

**Navegación y pausa**

- **FR-023**: El encabezado DEBE mostrar Mi panel, Mis links, Ventas y Pagos, solo las habilitadas y con la actual marcada. Mi panel está siempre. El menú de la persona (spec 001) no cambia.
- **FR-024**: En menos de 768 px, la navegación DEBE pasar a una barra inferior fija con "Panel", "Links", "Ventas" y "Pagos", que no tape contenido.
- **FR-025**: Una sección habilitada que todavía no está construida DEBE mostrar un aviso provisional.
- **FR-026**: Con el afiliado en pausa, DEBE mostrar "Tu cuenta está en pausa" y "Podés ver tu historial"; agrega "y cobrar lo pendiente" solo si ve "Tus pagos" (FR-017), y "Tus links no generan comisiones nuevas." solo si comparte links y ve su comisión. Además, DEBE ocultar el descuento y desactivar todos los botones de copiar y compartir. El resto del panel funciona igual.

**Celular y accesibilidad**

- **FR-027**: En menos de 768 px, los indicadores DEBEN ir en 2 columnas y los botones de copiar y compartir medir al menos 44 px de alto y de ancho. Los enlaces "Todos los links" y "Ver detalle de pagos" DEBEN tener al menos 44 px de alto para tocarlos, sin cambiar cómo se ven.
- **FR-028**: En menos de 768 px, el panel DEBE mostrar el mismo contenido que en escritorio, en este orden: saludo, aviso de pausa si corresponde, link principal, período y demás filtros, fechas y última actualización, indicadores, "Mis eventos", "Mis venues", "Tus pagos" y gráfico. Desde 768 px, "Tus pagos" DEBE ir a la derecha del gráfico, y "Mis venues" y "Mis eventos", lado a lado debajo de los dos, como en el diseño de escritorio.
- **FR-029**: DEBE funcionar con teclado y lector de pantalla, y verse completo desde 320 px de ancho. El color NO DEBE ser la única forma de distinguir las series del gráfico.

**Privacidad**

- **FR-030**: NUNCA DEBE mostrar ni recibir el porcentaje o monto fijo de la comisión, su base de cálculo, el tipo de regla, el service charge de una reserva, datos de otros afiliados, venues o eventos fuera del alcance ni datos personales de clientes. El descuento para clientes ("10% de descuento") sí se muestra.
- **FR-031**: Lo que la configuración oculta NO DEBE llegar al navegador; no alcanza con no mostrarlo.
- **FR-032**: Las cifras DEBEN mostrarse como las entrega el sistema de Seeker, sin calcularlas en la pantalla, con el formato y la moneda del afiliado.
- **FR-034**: El panel DEBE mostrar las fechas del período elegido y cuándo se actualizaron los datos por última vez.

**Datos simulados**

- **FR-033**: Todas las respuestas DEBEN ser simuladas, con casos reproducibles para: cada modo de comisión y valor, sin links, solo ventas propias, sin ventas, sin pagos, secciones apagadas, en pausa, Argentina, listas largas, venue o evento sin link y error de conexión.

### Entidades clave

- **Configuración del afiliado**: si comparte links, si está en pausa, su moneda, las secciones habilitadas, si ve comisión y valor, y si puede elegir el origen de las ventas. La define Seeker.
- **Alcance**: los venues y eventos que el afiliado puede ver, cada uno con su link vigente, si lo tiene.
- **Link principal**: dirección, descuento para clientes y código.
- **Indicadores**: los resultados del período con sus datos secundarios.
- **Período del gráfico**: una semana o un mes, con sus ventas y registros.
- **Estado de pagos**: a cobrar, por confirmar, anulado y cobrado en el año.

## Criterios de éxito *(obligatorio)*

### Resultados medibles

- **SC-001**: Una persona ve sus indicadores en menos de 3 segundos con una conexión móvil normal.
- **SC-002**: Desde que abre el panel, copia su link principal en menos de 5 segundos y con un solo toque.
- **SC-003**: El 90 % encuentra las ventas de un evento puntual en menos de 30 segundos, sin ayuda.
- **SC-004**: En ningún modo de configuración la pantalla ni los datos que recibe contienen lo prohibido en FR-030 o lo oculto según FR-031.
- **SC-005**: Todos los estados se ven completos, sin desplazamiento horizontal de la página, entre 320 y 1440 px.
- **SC-006**: Los cambios de filtro se ven reflejados en menos de 2 segundos con una conexión móvil normal.

## Supuestos

- **Datos simulados**: se construyó con mocks, como las specs 001 y 002. Desde el 2026-12-22 el contrato es el del backend y los mocks usan sus mismos nombres; se borran cuando todo el portal esté conectado.
- **Referencia del backend**: `backoffice-backend`, rama `feature-portal-afiliados`, `specs/001-portal-afiliado`. Define los modos de comisión, el selector de origen, la pausa y los pagos.
- **Clicks y registros**: son siempre los de los links del afiliado; el selector de origen solo cambia ventas, valor y comisión.
- **"Por confirmar"**: comisiones de eventos sin check-in o dentro de las 48 horas.
- **Cifras del diseño**: son de ejemplo y no coinciden entre sí (164 ventas en los indicadores, 640 en el saludo, 439 en la lista de venues).
- **Ventas**: está siempre habilitada; el backend no tiene un interruptor para esa sección. Se pueden apagar Mis links y Pagos.
- **Semana**: empieza el lunes.
- **Filtros al volver**: no se recuerdan al salir del panel.
- **Última actualización**: no está en el pedido ni en el diseño; se incluye porque lo exige la regla del proyecto sobre cifras (`AGENTS.md`).
- **Fuera de alcance**: Mis links, QR e historia (4.3), Ventas (4.4), Pagos (4.5), Resumen de eventos (4.7), Cuenta y equipo (4.8) y exportar el panel.
- **Listas en el celular**: el diseño móvil junta eventos y venues en "Links por evento". Como se muestra todo el contenido, se mantienen las dos listas de escritorio, con los eventos primero.
- **Gráfico con "Esta semana"**: tiene un solo par de barras. Es consecuencia aceptada de que el período defina todo el panel.

## Dependencias

**De la spec 001**: sesión, afiliado elegido y menú de la persona.

**Del backend** (acordado el 2026-12-22; detalle en `contracts/api.md`): los datos secundarios, las cifras de cada venue y evento, el mes de "A cobrar", si el afiliado tuvo ventas, la hora de los datos y el tope de 12 meses los suma el backend antes de conectar esta pantalla.

**Sigue pendiente**:

1. "Cobrado en el año" llega vacío hasta que exista el módulo de Finanzas; hasta entonces tampoco se descuenta lo ya pagado.
2. El backend usa siempre la zona horaria de Argentina. En México, las ventas de las últimas 3 horas del día pueden contarse en el día siguiente. Es un pedido aparte y no frena la conexión.
