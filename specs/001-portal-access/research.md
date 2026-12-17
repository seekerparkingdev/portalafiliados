# Investigación: Ingreso al portal y activación de cuenta

**Fecha**: 2026-12-16 | **Plan**: [plan.md](./plan.md)

## D1. Paquete de rutas

- **Decisión**: `react-router` 8, con `createBrowserRouter`.
- **Motivo**: `react-router-dom` se eliminó en la versión 8; las mismas funciones se importan desde `react-router`. Cumple lo que pide la constitución (React Router con `createBrowserRouter`). Requiere React 19.2.7 y Node 22.22 o superiores, y el proyecto los cumple.
- **Alternativas**: `react-router-dom` 7, que conserva el nombre pero obliga a migrar después.
- **Constitución**: nombre actualizado en la versión 1.0.1.

## D2. Dónde vive la sesión

- **Decisión**: `src/lib/session-store.js` con Zustand: `token`, `remember` y `selectedAffiliateId`. Usuario y afiliados se piden con `useMe`.
- **Motivo**: la usan el cliente HTTP, `ProtectedRoute` y todas las features futuras, y una feature no puede importar de otra. No se duplican datos de la API en Zustand.
- **Alternativas**: `features/auth/store`, que rompería el aislamiento cuando otra feature necesite el afiliado.

## D3. "Recordarme"

- **Decisión**: marcado, la sesión va a `localStorage`; sin marcar, a `sessionStorage`. Al ingresar se limpia el otro. Tras activar la cuenta se usa `sessionStorage`.
- **Motivo**: cumple FR-005 sin backend.
- **Límites**: con `sessionStorage`, una pestaña nueva pide ingresar otra vez, y algunos navegadores restauran la sesión al recuperar pestañas. Si el backend usa cookies, esto se revisa en la integración.

## D4. Simulación

- **Decisión**: funciones de mock propias, cargadas con `import()` solo si `import.meta.env.VITE_USE_MOCKS` es `'true'` (comparado en cada archivo de `api/`), con 600 ms de latencia. El caso depende del email o del enlace usado.
- **Motivo**: no agrega dependencias y deja los mocks fuera del código de producción.
- **Estado que persiste**: intentos fallidos, bloqueos y enlaces usados, en `localStorage`, para poder recargar o reabrir un enlace. Se guarda un identificador de escenario, nunca contraseñas, enlaces, RFC ni CLABE.
- **Alternativas**: MSW, más realista pero es otra dependencia.

## D5. Errores

- **Decisión**: la capa `api/` convierte todo error en `ApiError` con `code`, `status` y `retryAfterSeconds`. Las pantallas eligen el texto según `code`.
- **Motivo**: el contrato real no está definido; si cambia, se ajusta un solo archivo.
- **401**: el cliente HTTP cierra la sesión solo si había una iniciada; un login incorrecto no redirige.

## D6. Pasos de la activación

- **Decisión**: una sola ruta, `/activar/:token`, con el paso actual en memoria. Los datos del enlace no se vuelven a pedir durante el proceso.
- **Motivo**: el enlace queda usado al terminar el paso 1; pedirlos de nuevo mostraría "ya usado" a mitad de camino. Recargar sí los pide, que es lo que define la spec.
- **Alternativas**: una ruta por paso, que permitiría entrar al paso 2 sin haber hecho el 1.

## D7. Invitado con cuenta de Seeker

- **Decisión**: redirigir a `/ingresar`, reemplazando la entrada del historial, y pasar email y nombre del afiliado por el estado de navegación, no por la URL.
- **Motivo**: evita exponer el correo en la dirección y no muestra el enlace en pantalla.

## D8. Fuente Inter

- **Decisión**: archivo variable `woff2` alojado en el proyecto, con su licencia (SIL OFL).
- **Motivo**: es la fuente del diseño; no agrega dependencias ni envía visitas a servidores de terceros.
- **Alternativas**: Google Fonts (pedido externo) o `@fontsource-variable/inter` (dependencia fuera del stack).

## D9. Valores del diseño

Tomados de Figma y definidos como tokens en `src/index.css`.

| Uso | Valor |
|-----|-------|
| Azul de marca: panel y logo | `#394a8f` |
| Azul de acción: botón, enlace, paso activo | `#4b6fc7` |
| Fondo | `#f3f3f3` |
| Texto principal / etiquetas / secundario | `#1a1a1a` / `#4d4d4d` / `#6b6b6b` |
| Texto de ejemplo en campos | `#757575` |
| Texto sobre el panel azul | `#e3eaf7` |
| Borde de campo / de tarjeta | `#d1d5db` / `#e5e5e5` |
| Paso inactivo | `#dce2ec` |
| Botón secundario: borde / texto | `#61b4ce` / `#2a7f9b` |
| Zona de archivo: fondo / borde punteado | `#f7f8fc` / `#c1c7df` |
| Aviso: fondo / borde / texto | `#fff4e5` / `#f3d9b1` / `#6b3a00` |
| Error: fondo / borde / texto | `#f8e3e1` / `#ebc0bb` / `#8a1f16` |
| Error de un campo: borde y texto | `#c0392b` |
| Confirmación: fondo / texto e ícono | `#e6f4ec` / `#1f7a4d` |
| Requisito de contraseña cumplido | `#a3d162` |
| Casilla del código | 50 × 55 px, dígito de 22 px |
| Esquinas: campo / botón / tarjeta / login | 6 / 10 / 12 / 14 px |
| Alto de campo y botón: login / activación | 44 / 48 px |
| Textos | 12, 13, 14, 15, 16, 17, 18, 20, 28 y 36.5 px |

**Diferencia justificada**: los textos de ayuda usan `#737373` en el diseño. Sobre el fondo `#f3f3f3` el contraste es de 4.3:1, por debajo del mínimo recomendado de 4.5:1; ahí se usa `#6b6b6b`, que ya existe en el diseño.

**Diferencias con el diseño de recuperar contraseña**:

- Con las casillas vacías tras un error, Figma muestra "Verificar código" activo. Queda inactivo, como pide FR-031 y como está en el camino feliz.
- "Las contraseñas no coinciden" usa `#d32f2f` en Figma; se usa `#c0392b`, igual que los demás errores del mismo diseño.
- Con el código vencido, Figma muestra "Reenviar código" disponible. Si venció por el quinto intento antes de los 60 segundos, se mantiene la cuenta regresiva (FR-033), para no facilitar que se prueben códigos.
- El botón inactivo es el azul de acción al 45 % de opacidad.

## D10. Régimen fiscal

- **Decisión**: lista fija con los códigos del SAT en `src/config/tax-regimes.js`.
- **Motivo**: es un catálogo público y estable, y lo reutilizarán Pagos (4.5) y Cuenta (4.6).
- **A confirmar en la integración**: si el backend entrega su propia lista.

## D11. Pruebas

- **Decisión**: validación manual con `quickstart.md`.
- **Motivo**: el proyecto no tiene test runner y elegirlo es una decisión pendiente aparte.

## D12. Pasos de la recuperación

- **Decisión**: una sola ruta, `/recuperar-contrasena`, con el paso actual, el email y el permiso para cambiar la contraseña en memoria.
- **Motivo**: igual que en la activación (D6). Nadie puede entrar al paso 3 sin verificar el código, y nada sensible queda en la dirección ni en el almacenamiento (FR-025). Recargar empieza de nuevo, como define la spec.
- **Alternativas**: una ruta por paso, que obligaría a guardar el email y el permiso.

## D13. Verificar el código y cambiar la contraseña

- **Decisión**: verificar el código devuelve un permiso temporal (`resetToken`), que se envía junto con la contraseña nueva. Dura 10 minutos desde la verificación y sirve para un solo cambio.
- **Motivo**: el diseño valida el código antes de pedir la contraseña. Con el permiso no hace falta reenviar el código, y el servidor comprueba que el paso 2 se hizo de verdad. El plazo propio evita que venza en segundos si el código se verificó al final de su vigencia.
- **Alternativas**: enviar email, código y contraseña al final, que no permite avisar a tiempo de un código incorrecto.

## D14. Casillas del código

- **Decisión**: componente propio, `src/components/CodeField.jsx`, con seis campos dentro de un grupo con etiqueta. Avanza al escribir, retrocede al borrar, admite pegar el código completo y sugiere el código recibido (`autocomplete="one-time-code"`).
- **Motivo**: no agrega dependencias. Va en `components` porque no depende de la feature, y la vista compartida con PIN podría usarlo.
- **Alternativas**: un solo campo con aspecto de casillas, más simple, pero no permite corregir un dígito del medio con el foco visible del diseño.

## D15. Regla de contraseña única

- **Decisión**: `password.schema.js` define los requisitos una sola vez; los usan la activación, la recuperación y la lista que se va marcando.
- **Motivo**: FR-013 pide la misma regla en los dos lugares.

## D16. Espera para reenviar

- **Decisión**: `useCountdown` calcula lo que falta a partir de la hora de fin, no restando de a uno.
- **Motivo**: el navegador frena los temporizadores de las pestañas en segundo plano, y la persona suele ir a su correo mientras espera.
- **Límite**: es solo visual; el límite real de envíos lo aplica el backend.

## D17. Simulación de la recuperación

- **Decisión**: el código correcto es siempre `482913`, el del diseño. Sin conexión en el navegador (`navigator.onLine`), las tres operaciones fallan con `NETWORK_ERROR`, para probar ese caso en cada paso. El vencimiento y los intentos se guardan en memoria, porque recargar empieza de nuevo. La contraseña nueva no se guarda: se sigue ingresando con la de demostración.
- **Motivo**: permite probar todos los casos sin guardar códigos ni contraseñas.

## D18. País de la publicación

- **Decisión**: variable `VITE_COUNTRY`, con `mx` o `ar`. Vacía o ausente equivale a `mx`. `vite.config.js` la comprueba al arrancar y al compilar, y se detiene si el valor no es válido. `src/config/env.js` la expone al resto del código.
- **Motivo**: la decidió el usuario (FR-036). Comprobarla al compilar evita publicar un portal mal configurado; si se comprobara en el navegador, el error lo vería el afiliado.
- **Consecuencias**: hace falta un build y una dirección por país. Una persona con afiliados en los dos países usaría dos portales. Si una invitación apunta al portal equivocado, el frontend no lo puede detectar con el contrato actual (pregunta 13 de [api.md](./contracts/api.md)).
- **Alternativas**: que el país venga en la invitación, según el afiliado. Permite un solo portal, pero no fue la opción elegida. Para migrar, alcanza con cambiar de dónde sale el país en los pasos 2 y 3.

## D19. Un formulario para los dos países

- **Decisión**: se mantienen `PayoutDataStep` y `DoneStep`. `payout-country.js` define por país las etiquetas, las ayudas, las opciones, la nota final, las filas del resumen y el aviso. `payout-data.schema.js` tiene un esquema por país y comparte razón social y constancia.
- **Motivo**: las pantallas tienen la misma estructura y orden; solo cambian los textos y tres campos. Duplicarlas obligaría a corregir todo dos veces.
- **Nombres de los datos**: `taxId` y `taxCertificate` sirven para los dos. Argentina usa `vatCondition` en lugar de `taxRegime` y `cbu` en lugar de `clabe`, para no guardar un CBU en un campo llamado CLABE.
- **Alternativas**: un componente por país, o un formulario genérico armado desde una lista de campos, más difícil de leer para solo dos casos.

## D20. Condición frente al IVA

- **Decisión**: lista fija en `src/config/vat-conditions.js` con las tres opciones del diseño: Responsable inscripto, Monotributo y Exento.
- **Motivo**: igual que el régimen fiscal (D10), la reutilizarán Pagos y Cuenta.
- **A confirmar en la integración**: los códigos que espera el backend.

**Diseño de Argentina**: usa los mismos colores, tamaños y posiciones que México. La única medida distinta es la columna de etiquetas del resumen: 170 px, para que "Condición frente al IVA" entre en una línea.

## D21. Cierre de sesión y varias pestañas

- **Decisión**: cerrar sesión borra primero la sesión del navegador y después avisa al servidor, con el token de la sesión que termina. Las pestañas con sesión recordada escuchan el evento `storage`; si cambia el token, adoptan la sesión nueva y descartan los datos cargados. Al leer la sesión, la de la pestaña (`sessionStorage`) va antes que la recordada.
- **Motivo**: esperar al servidor dejaba la sesión abierta si la red se colgaba, y una pestaña desactualizada podía volver a guardar una sesión ya cerrada (FR-042, FR-043).
- **Un 401 atrasado**: solo cierra la sesión si el pedido llevaba el token actual.
- **Límite**: si el aviso no llega, el token sigue siendo válido en el servidor hasta que venza.

## D22. Pasos según la invitación

- **Decisión**: hay tres pasos solo si `requiresPayoutData` es `true` y el rol es Admin o Finanzas; en los demás casos, dos. El rol define además los textos: Admin y Finanzas con dos pasos no ven los de Lectura.
- **Motivo**: el backend es quien sabe si el afiliado ya tiene datos para cobrar. Deducirlo solo del rol mostraría el paso 2 a quien no le corresponde. Comprobar también el rol evita pedir datos bancarios a Lectura si el backend se equivoca (decidido por el usuario, 2026-12-17).
- **Alternativas**: una página por variante, que duplicaría el paso 1 y los estados del enlace.

## D23. Los cuatro casos de "Listo"

- **Decisión**: la página guarda el resultado del paso 2 y `DoneStep` muestra uno de cuatro casos: guardados (resumen), pendientes, ya cargados por otra persona o sin paso 2.
- **Motivo**: hoy "sin resumen" equivale a "pendientes". Con las variantes, también puede significar que no correspondía pedirlos o que ya estaban, y cada caso lleva otro texto y otros botones.
- **"Cargar datos ahora"**: vuelve al paso 2, que se monta de nuevo y por eso aparece vacío (FR-045). También se descarta el error del intento anterior.

## D24. Datos para cobrar ya cargados por otra persona

- **Decisión**: guardar responde `PAYOUT_DATA_EXISTS` (409) y la página pasa a "Listo" con el aviso, en lugar de mostrar un error en el formulario.
- **Motivo**: reintentar no sirve, y la cuenta ya está activa. La respuesta no incluye los datos existentes (FR-046).
- **Simulación**: lo provoca la cuenta de `demo-datos-simultaneos`, reconocida por la sesión iniciada. Guardar sin conexión en el navegador falla con `NETWORK_ERROR`, como en la recuperación (D17), para probar el reintento.

**Diseño de las variantes** (`8185:56092` y `8216:1188`): usa los colores y tamaños existentes. Separaciones propias a 1440 px: 48 px entre el texto y el botón en dos pasos; con datos pendientes, unos 44 px antes del aviso y 38 px después. La capa "Pagos de tu equipo, solo para consultar" de la bienvenida de Lectura está oculta en el archivo y no se incluye.
