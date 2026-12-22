# Investigación: Vista compartida de resultados

**Fecha**: 2026-12-17; ajustada el 2026-12-21 para conectar con el backend (D1 a D4, D6, D9 y D10; nuevas D11 a D13) | **Plan**: [plan.md](./plan.md)

## D1. Una sola consulta: resultados o pedido de PIN

- **Decisión** (2026-12-21): un solo `GET vistas-compartidas/{token}`. Con un link público o un permiso vigente trae los resultados; con PIN y sin permiso, el backend responde 401 `19006` con solo el nombre del afiliado. La capa `api/` convierte ese 401 en una respuesta normal, `{ requiresPin: true, affiliate }`, y los resultados en `{ requiresPin: false, results }`.
- **Motivo**: es el contrato del backend: no tiene una consulta aparte del link. Que el pedido de PIN sea una respuesta y no un error hace que TanStack Query lo trate como un dato nuevo: si llega en una actualización, reemplaza las cifras (FR-003) en lugar de conservarlas como haría con un error.
- **Antes**: dos consultas (link y resultados), del contrato propuesto del 2026-12-17.

## D2. Pedidos sin la sesión del portal

- **Decisión**: una opción `skipSession` en `apiClient`; con ella, el interceptor no agrega el token del portal. El permiso del PIN va en la cabecera `X-Vista-Acceso` (contrato del backend).
- **Motivo**: hoy el cliente agrega la sesión a todo pedido. Un usuario del portal que abre un link la enviaría sin necesidad, y FR-001 lo prohíbe. La constitución no permite otra instancia de Axios.
- **Errores 401**: el backend responde 401 cuando falta el PIN. El cliente solo cierra la sesión si el pedido llevaba su token, así que esta vista no puede cerrarla.

## D3. Permiso después del PIN

- **Decisión**: el backend devuelve un permiso (`access`) que vale 12 horas. Se guarda en `sessionStorage`, uno por link. La página no lee su vencimiento (`expires_at` no trae zona horaria, D11): cuando vence o cambia el PIN, el backend responde 401 y la página lo borra y pide el PIN.
- **Motivo**: `sessionStorage` sobrevive a la recarga y termina con la pestaña, justo lo que pide FR-006. El PIN nunca se guarda (FR-007).
- **Límites**: duplicar la pestaña copia el permiso, y algunos navegadores lo recuperan al reabrir una pestaña cerrada. El máximo de 12 horas acota los dos casos, y lo hace cumplir el backend. Con un permiso vencido guardado, la página hace un pedido que vuelve con 401 antes de pedir el PIN: no se ve ninguna cifra.
- **Sin almacenamiento disponible**: el permiso dura hasta recargar.
- **Alternativas**: Zustand, que la constitución reserva para la sesión del portal y las preferencias; solo memoria, que pediría el PIN en cada recarga.

## D4. Actualización automática

- **Decisión**: TanStack Query con `refetchInterval` de 5 minutos y `refetchOnWindowFocus: 'always'`.
- **Motivo**: cumple FR-030 sin código propio. El intervalo se detiene con la pestaña oculta. `'always'` hace falta porque, por defecto, al volver no se pide nada si pasó menos de 1 minuto.
- **Si falla**: TanStack Query conserva los últimos datos; la pantalla los sigue mostrando, salvo con el 404 `19005`, que los reemplaza por el aviso. El 401 llega como respuesta (D1) y también los reemplaza.
- **"hace 5 min"**: se cuenta desde que llegaron las cifras (`dataUpdatedAt` de TanStack Query), no desde `updated_at` (D11). Se recalcula cada minuto: minutos hasta 1 hora, horas hasta 1 día y después días.

## D5. Que no se indexe

- **Decisión**: la página incluye `<meta name="robots" content="noindex, nofollow">` y `<meta name="referrer" content="no-referrer">`, que React 19 coloca en `<head>` y retira al salir.
- **Motivo**: FR-021 y FR-024. La segunda evita que la dirección, con el token, llegue a otros sitios.
- **Límite**: es una SPA; el buscador ve la etiqueta solo si ejecuta la página. La protección firme es el encabezado `X-Robots-Tag`, que agrega el servidor. `robots.txt` no debe bloquear `/r/`, porque entonces el buscador no llegaría a leer el `noindex`.

## D6. Formato de cifras y fechas

- **Decisión**: `Intl`, con el idioma y la moneda que salen de `currency` (`MXN` → `es-MX`, México; `ARS` → `es-AR`, Argentina), no con `VITE_COUNTRY`. Los decimales se muestran solo si existen. El backend no envía el país: cada país tiene su propia publicación.
- **Motivo**: el diseño muestra `12,480` y `$512,300`; en Argentina corresponde `12.480`. Redondear cambiaría la cifra de la API (FR-020).
- **Fechas del período**: llegan como `AAAA-MM-DD` y se formatean en UTC, para que no se corran un día según la zona horaria.
- **Ubicación**: `src/utils/results-format.js`. No es un componente, y el panel, las ventas y los pagos también van a dar formato a montos y fechas. No importa nada de las features.

## D7. Barra del desglose

- **Decisión**: un SVG con el ancho como atributo, oculto para lectores de pantalla porque la cantidad está al lado.
- **Motivo**: el ancho depende de los datos y la constitución pide estilos solo con clases de Tailwind. Así no hacen falta estilos en línea.
- **Alternativas**: `style={{ width }}`, que sería una desviación; `<progress>`, que exige selectores propios de cada navegador.

## D8. Código compartido con `auth`

- **Decisión**: `simulateLatency` pasa a `src/mocks/`. El estado simulado de cada feature queda separado.
- **Motivo**: lo usan dos features y no pueden importarse entre sí (principio IV).
- **Esquema del PIN**: se define en la feature nueva. Es una regla de una línea y no tiene por qué cambiar junto con la del código de recuperación.

## D9. Bloqueo

- **Decisión**: después del quinto fallo se muestra el mensaje y se vacían las casillas. La página no cuenta intentos ni lleva un reloj: cada intento lo responde el backend. Las casillas siguen activas, como define FR-008, y por eso al terminar los 15 minutos se puede entrar sin recargar.
- **Motivo**: el bloqueo es por IP y la página no la conoce. Es el mismo criterio que el login.
- **Simulación**: el mock cuenta por link y por navegador, en `localStorage`, así el bloqueo sobrevive a la recarga. Responde como el backend: 422 `19007` del primero al cuarto fallo y 429 `19008` desde el quinto. Un PIN correcto borra los fallos, y los intentos durante el bloqueo no lo alargan. No simula dos IP distintas.
- **Alternativas**: desactivar el formulario 15 minutos. Se descartó en las aclaraciones: al recargar, la página no sabría que hay un bloqueo.

## D10. Desglose

- **Decisión**: la página ordena las filas por `sales`, de mayor a menor, y muestra las 10 primeras. "Ver todos" es estado de la pantalla, así que sigue desplegado al actualizar.
- **Filas sin reservas**: el backend agrupa las ventas con su estado y puede enviar filas con `sales` en 0 (todas anuladas); la página las deja afuera, como pide FR-017. Antes el esquema las rechazaba porque el contrato propuesto no las enviaba.
- **Nombre y detalle**: el backend envía `venue`, `event` y `other_events`, no un texto armado. La página arma nombre y detalle con la regla de [data-model.md](./data-model.md) en una función de la feature, como `account/utils`.
- **Alternativas**: pedir el resto al backend con otro pedido. No se justifica: son datos livianos y ya llegan juntos.

## D11. Fechas sin zona horaria

- **Decisión**: la página no interpreta `updated_at` ni `expires_at`. "Actualizado hace…" se cuenta desde que llegaron las cifras (D4), y el vencimiento del permiso lo controla el backend (D3).
- **Motivo**: el backend las envía como `AAAA-MM-DD HH:MM:SS`, en su zona horaria, que hoy es la de Argentina también en la publicación de México (pregunta 6 de la sección 4 de la spec). Leerlas en la zona del navegador correría la hora. Como el backend calcula las cifras en cada pedido, la hora de llegada es la del cálculo, con la diferencia de la demora de la red.
- **Ajuste (2026-12-22)**: `updated_at` pasó a ser hasta cuándo están al día los clicks y puede ser `null`. Sin acortador es la hora del pedido, así que nada cambia; cuando lo haya, revisar si la página debe mostrar esa hora.
- **Alternativas**: pedir al backend fechas ISO con zona: rompería "mismo dato, misma forma" con el resto de su API. Fijar `-03:00` en el front: se rompe si el backend corrige su zona horaria.

## D12. Nombres del backend

- **Decisión**: esquemas, mocks, hooks y componentes usan los nombres del backend (`affiliate.name`, `kpis.sales`, `by_venue_event`, `date_from`…), sin una capa que los traduzca. La única adaptación es la de D1.
- **Motivo**: decisión del 2026-12-21 para todo el portal (memoria del proyecto): menos código y una sola forma de los datos en mocks y API.

## D13. Errores por estado y código

- **Decisión**: la página elige qué mostrar por el estado HTTP y el `codigo` del backend, nunca por su texto, como en la spec 001 (D30): 404 `19005` no disponible; 422 `19007` o 422 sin código, código incorrecto; 429 con o sin código al validar el PIN, bloqueo. Los códigos quedan como constantes en la feature, como `AFFILIATE_SUSPENDED_CODE` en `auth`.
- **Datos de un error**: `ApiError` gana un campo `data` con el `data` del backend cuando es un objeto y no son errores por campo, para que `api/` lea el nombre del afiliado del 401. No cambia los errores que ya existen.

