# Investigación: Vista compartida de resultados

**Fecha**: 2026-12-17 | **Plan**: [plan.md](./plan.md)

## D1. Dos consultas: link y resultados

- **Decisión**: primero se consulta el link (nombre del afiliado y si pide PIN) y después los resultados.
- **Motivo**: con PIN, la página no puede recibir cifras antes de validarlo (FR-003), pero necesita el nombre del afiliado.
- **Alternativas**: pedir directo los resultados y usar el error para saber si hace falta PIN. Ahorra un pedido en los links públicos, pero obliga a enviar datos dentro de un error.

## D2. Pedidos sin la sesión del portal

- **Decisión**: una opción `skipSession` en `apiClient`; con ella, el interceptor no agrega el token del portal. El permiso del PIN va en `Authorization`.
- **Motivo**: hoy el cliente agrega la sesión a todo pedido. Un usuario del portal que abre un link la enviaría sin necesidad, y FR-001 lo prohíbe. La constitución no permite otra instancia de Axios.
- **Errores 401**: el cliente solo cierra la sesión si el pedido llevaba su token, así que esta vista no puede cerrarla. Aun así, el contrato usa 403.

## D3. Permiso después del PIN

- **Decisión**: el backend devuelve un permiso con vencimiento de 12 horas. Se guarda en `sessionStorage`, uno por link, y se descarta si venció.
- **Motivo**: `sessionStorage` sobrevive a la recarga y termina con la pestaña, justo lo que pide FR-006. El PIN nunca se guarda (FR-007).
- **Límites**: duplicar la pestaña copia el permiso, y algunos navegadores lo recuperan al reabrir una pestaña cerrada. El máximo de 12 horas acota los dos casos, y lo hace cumplir el backend.
- **Sin almacenamiento disponible**: el permiso dura hasta recargar.
- **Alternativas**: Zustand, que la constitución reserva para la sesión del portal y las preferencias; solo memoria, que pediría el PIN en cada recarga.

## D4. Actualización automática

- **Decisión**: TanStack Query con `refetchInterval` de 5 minutos y `refetchOnWindowFocus: 'always'`.
- **Motivo**: cumple FR-030 sin código propio. El intervalo se detiene con la pestaña oculta. `'always'` hace falta porque, por defecto, al volver no se pide nada si pasó menos de 1 minuto.
- **Si falla**: TanStack Query conserva los últimos datos; la pantalla los sigue mostrando, salvo con `SHARED_VIEW_UNAVAILABLE` o `PIN_REQUIRED`, que los reemplazan.
- **"hace 5 min"**: se recalcula cada minuto en el navegador: minutos hasta 1 hora, horas hasta 1 día y después días. Con el reloj del equipo atrasado, no muestra tiempos negativos.

## D5. Que no se indexe

- **Decisión**: la página incluye `<meta name="robots" content="noindex, nofollow">` y `<meta name="referrer" content="no-referrer">`, que React 19 coloca en `<head>` y retira al salir.
- **Motivo**: FR-021 y FR-024. La segunda evita que la dirección, con el token, llegue a otros sitios.
- **Límite**: es una SPA; el buscador ve la etiqueta solo si ejecuta la página. La protección firme es el encabezado `X-Robots-Tag`, que agrega el servidor. `robots.txt` no debe bloquear `/r/`, porque entonces el buscador no llegaría a leer el `noindex`.

## D6. Formato de cifras y fechas

- **Decisión**: `Intl`, con el idioma y la moneda del país que informa la API (`es-MX` o `es-AR`), no con `VITE_COUNTRY`. Los decimales se muestran solo si existen.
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
- **Simulación**: el mock cuenta por link y por navegador, en `localStorage`, así el bloqueo sobrevive a la recarga. Un PIN correcto borra los fallos, y los intentos durante el bloqueo no lo alargan. No simula dos IP distintas.
- **Alternativas**: desactivar el formulario 15 minutos. Se descartó en las aclaraciones: al recargar, la página no sabría que hay un bloqueo.

## D10. Desglose

- **Decisión**: la página ordena las filas por reservas, de mayor a menor, y muestra las 10 primeras. "Ver todos" es estado de la pantalla, así que sigue desplegado al actualizar.
- **Filas sin reservas**: no las envía el backend. El esquema exige al menos 1, para detectar en desarrollo un mock que no cumpla. La página no las filtra por su cuenta.
- **Alternativas**: pedir el resto al backend con otro pedido. No se justifica: son datos livianos y ya llegan juntos.
