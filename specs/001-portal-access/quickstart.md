# Guía de validación: Ingreso al portal y activación de cuenta

## Preparación

```bash
npm install
VITE_USE_MOCKS=true npm run dev
```

Eso abre el portal de México. Para el de Argentina:

```bash
VITE_USE_MOCKS=true VITE_COUNTRY=ar npm run dev
```

Para empezar de cero, borra los datos del sitio en el navegador.

## Datos simulados

Contraseña para todos los usuarios: `Seeker2026demo`

| Email | Caso |
|-------|------|
| `ana.torres@ocesa.com.mx` | Un afiliado (Ocesa, Admin) |
| `varios@seeker.test` | Dos afiliados (Ocesa y Liverpool) |
| `ninguno@seeker.test` | Sin afiliados |
| `bloqueado@seeker.test` | Siempre bloqueado, aunque recupere su contraseña; el desbloqueo se prueba con Ana (escenario 29) |
| `sinconexion@seeker.test` | Error de conexión |
| `cuenta@seeker.test` | Un afiliado (Ocesa, Finanzas); es el email de `demo-con-cuenta` |
| `nueva@ocesa.test` | Email de `demo-vigente`; ingresa solo después de activarse |
| `lectura@ocesa.test` | Email de `demo-lectura`; ingresa solo después de activarse |
| `finanzas@ocesa.test` | Email de `demo-datos-cargados`; ingresa solo después de activarse |
| `simultanea@ocesa.test` | Email de `demo-datos-simultaneos`; ingresa solo después de activarse |

| Enlace | Caso |
|--------|------|
| `/activar/demo-vigente` | Vigente, tres pasos |
| `/activar/demo-con-cuenta` | El correo ya tiene cuenta de Seeker |
| `/activar/demo-lectura` | Lectura, dos pasos (antes `demo-sin-paso-2`) |
| `/activar/demo-datos-cargados` | Finanzas, con los datos para cobrar del afiliado ya cargados: dos pasos |
| `/activar/demo-datos-simultaneos` | Admin, tres pasos; al guardar, otra persona ya cargó los datos |
| `/activar/demo-vencido` | Vencido |
| `/activar/demo-usado` | Ya usado |
| `/activar/demo-vence-al-continuar` | Se abre vigente y vence al pulsar "Continuar" |
| `/activar/demo-sin-conexion` | Error de conexión |
| `/activar/cualquier-otro` | Inválido |

El código para recuperar la contraseña es siempre `482913`. Con `sinconexion@seeker.test`, pedirlo falla por conexión. Para probarlo en los demás pasos, activar "Sin conexión" en las herramientas del navegador.

Los mocks no guardan la contraseña creada en la activación ni en la recuperación: para volver a ingresar se usa la contraseña de arriba.

## Escenarios

| # | Pasos | Resultado esperado | Requisitos |
|---|-------|--------------------|------------|
| 1 | Ingresar con Ana | Llega a `/panel` y ve "Ocesa" | FR-001, FR-007 |
| 2 | Enviar el login vacío y con un email mal escrito | Error en cada campo, sin envío | FR-002 |
| 3 | Ingresar con Ana y otra contraseña | "El email o la contraseña no coinciden." bajo la contraseña, los dos campos marcados y el email conservado | FR-003 |
| 4 | Repetirlo hasta 5 veces, recargar e ingresar bien | Mensaje exacto de bloqueo; sigue bloqueada | FR-004 |
| 5 | Adelantar 15 minutos el reloj del equipo e ingresar bien | Permite ingresar | FR-004 |
| 6 | Ingresar con "Recordarme", cerrar y abrir el navegador; repetir sin marcarlo | Primero sigue la sesión; después pide ingresar | FR-005 |
| 7 | Abrir `/panel` sin sesión | Va a `/ingresar` | FR-009 |
| 8 | `demo-vigente`: probar contraseña corta, solo letras, sin mayúsculas, distinta y sin aceptar términos | Un error por caso; no avanza | FR-012, FR-013 |
| 9 | Completar los tres pasos con un PDF | Resumen enmascarado y aviso de Finanzas; "Ir a mi panel" funciona | FR-014, FR-016, FR-017 |
| 10 | Pegar la CLABE con espacios y el RFC en minúsculas | Se aceptan | Casos límite |
| 11 | Adjuntar una imagen y un PDF de más de 10 MB | Error que explica el motivo | FR-014 |
| 12 | De cero, usar "Completar después" | "Listo" con el aviso de datos pendientes, "Ir a mi panel" y "Cargar datos ahora"; sin resumen ni aviso de revisión; el paso 2 se sigue llamando "Datos para cobrar" | FR-015, FR-018, FR-045 |
| 13 | De cero, terminar el paso 1 y recargar | Enlace ya usado; tras borrar `seeker-partners:session` del almacenamiento, puede ingresar con `nueva@ocesa.test` | FR-010 |
| 14 | `demo-con-cuenta` | Login con `cuenta@seeker.test` cargado y aviso de Ocesa; al ingresar llega a su panel | FR-020 |
| 15 | `demo-vencido` y pedir una nueva | Confirmación; el botón no se puede repetir | FR-021 |
| 16 | `demo-usado` y un enlace cualquiera | Mensaje propio, sin datos del afiliado | FR-010 |
| 17 | Casos sin conexión | Mensaje con opción de reintentar | FR-026 |
| 18 | Con la sesión de Ana, abrir `demo-vigente` y, por separado, `demo-con-cuenta` | Se cierra la sesión de Ana y sigue la persona invitada | Casos límite |
| 19 | Con la sesión de Ana, abrir `demo-vencido` | Ve el mensaje; la sesión de Ana sigue | Casos límite |
| 20 | Fallar 5 veces con un email que no existe | Mismo mensaje de bloqueo | FR-003, FR-004 |
| 21 | `demo-lectura`: revisar los dos pasos y entrar al panel | Indicador "1. Contraseña" y "2. Listo"; bienvenida sin pagos ni facturación en los dos; "Tenés acceso de solo lectura."; nada sobre los datos para cobrar | FR-019, FR-044 |
| 22 | "¿Olvidaste tu contraseña?": enviar vacío y mal escrito; "Volver a ingresar" | Error en el campo, sin envío; vuelve al login | FR-006, FR-029 |
| 23 | Recuperar con Ana, pegar `482913`, crear la contraseña e ir a ingresar | Cada paso avanza; termina en "Cambiaste tu contraseña" y en el login, sin sesión | FR-030 a FR-035 |
| 24 | Escribir menos de 6 dígitos; completar `482913` y, desde la primera casilla, escribir `482999` encima; verificarlo | Botón inactivo; las casillas quedan con `482999`; "El código no es correcto." y casillas vacías | FR-031, FR-032 |
| 25 | Fallar el código 5 veces; por separado, adelantar el reloj 10 minutos | "El código venció. Pedí uno nuevo."; `482913` ya no sirve | FR-032 |
| 26 | Esperar 60 segundos y reenviar; "Usar otro email" | Confirmación y espera de nuevo; vuelve al email | FR-033 |
| 27 | Contraseña nueva: escribir de a poco y repetirla distinta | Los requisitos se marcan al cumplirse; "Las contraseñas no coinciden" al salir del campo; botón inactivo | FR-013, FR-034 |
| 28 | Recuperar con un email sin cuenta | Las mismas pantallas; ningún código es correcto | FR-030 |
| 29 | Bloquear a Ana, recuperar su contraseña e ingresar | Ya no está bloqueada | Supuestos |
| 30 | Verificar el código, adelantar el reloj 10 minutos y guardar | Vuelve al código con el aviso de vencido | Casos límite |
| 31 | Recargar en el paso del código; abrir la pantalla con la sesión iniciada | Empieza desde el email; va al panel | Casos límite |
| 32 | Sin conexión: verificar el código, reenviarlo y guardar la contraseña | Aviso de conexión en cada paso; se conserva lo escrito y se puede reintentar | FR-026, Casos límite |
| 33 | Pedir un código, "Usar otro email" y escribir el mismo antes de 60 segundos; repetir con otro | Con el mismo, la cuenta regresiva sigue y no hay otro envío; con otro, empieza de nuevo | FR-033 |
| 34 | Adelantar 9 minutos el reloj, verificar, adelantar 5 más y guardar | Se guarda: el plazo cuenta desde la verificación | FR-032 |
| 35 | Con `VITE_COUNTRY=ar`, abrir `demo-vigente` y crear la contraseña | El paso 2 pide razón social, CUIT, condición frente al IVA, CBU / CVU y constancia de ARCA; nada de México | FR-036, FR-037 |
| 36 | Argentina: guardar vacío; después, CUIT de 10 dígitos y CBU de 21 | Un error por campo; no avanza | FR-037 |
| 37 | Argentina: pegar `30-12345678-7` y un CBU con espacios, elegir una condición, adjuntar un PDF y guardar | Resumen con `30-••••••••-7`, la condición, los últimos 4 dígitos del CBU y el aviso de la constancia de ARCA | FR-037, FR-038, Casos límite |
| 38 | Argentina, de cero: "Completar después" | El mismo aviso de datos pendientes y los mismos botones que en México | FR-015, FR-018, FR-045 |
| 39 | Sin `VITE_COUNTRY`, y con `mx`: repetir los escenarios 9 y 10 | Igual que antes, sin la nota sobre Argentina | FR-036, FR-039 |
| 40 | Arrancar y compilar con `VITE_COUNTRY=xx` | Los dos se detienen con un mensaje que nombra los valores válidos | FR-036 |
| 41 | Ingresar con `varios@`; antes de elegir, abrir `/panel`; elegir Liverpool y recargar | Ve el selector, vuelve a él, llega al panel de Liverpool y sigue ahí al recargar | FR-007 a FR-009 |
| 42 | Con `varios@` en el panel, abrir el menú y elegir Ocesa; abrirlo de nuevo y cerrarlo con Escape y con un clic afuera | Pasa al panel de Ocesa, marcado en el menú; el menú se cierra | FR-041 |
| 43 | "Cerrar sesión" desde el menú e ingresar otra vez con `varios@` | Vuelve al login; al ingresar pregunta de nuevo | FR-007, FR-041 |
| 44 | Ingresar con `ninguno@` y pulsar "Volver a ingresar" | Mensaje sin acceso; vuelve al login sin sesión | FR-040 |
| 45 | Abrir el menú con Ana | Perfil y "Cerrar sesión", sin lista de afiliados | FR-041 |
| 46 | Con `varios@`, cambiar `selectedAffiliateId` en el almacenamiento por otro valor y recargar | Se descarta y vuelve al selector | Casos límite |
| 47 | Ingresar con `ana.torres@`, recargar el panel, activar "Sin conexión" en las herramientas del navegador y pulsar "Cerrar sesión" | Vuelve al login al instante; `seeker-partners:session` ya no está en el almacenamiento | FR-042 |
| 48 | Ingresar con `varios@` y "Recordarme", abrir `/panel` en otra pestaña y elegir otro afiliado en la primera | La segunda conserva su afiliado | FR-043 |
| 49 | Con las dos pestañas de E48, cerrar sesión en la primera | La segunda va al login sin recargar | FR-043 |
| 50 | Abrir `/elegir-afiliado/` y `/Elegir-Afiliado` con un afiliado elegido | Van al panel | FR-007 |
| 51 | Abrir el menú, hacer clic en el nombre del perfil y pulsar Escape | El menú se cierra y el foco vuelve a su botón | FR-024, FR-041 |
| 52 | `demo-datos-cargados`: completar el paso 1 | Dos pasos, bienvenida habitual y "Ya podés entrar a tu panel.", sin mencionar solo lectura ni los datos para cobrar | FR-019, FR-044 |
| 53 | Desde "Listo" con pendientes, "Cargar datos ahora"; después, guardar. Repetir y volver a saltearlo | El paso 2 aparece vacío, aunque antes se haya escrito algo; al guardar se ve el resumen; al saltearlo, de nuevo los pendientes | FR-045 |
| 54 | En el paso 2, guardar sin conexión, "Completar después" y "Cargar datos ahora" | El formulario vuelve vacío y sin el error anterior | FR-045 |
| 55 | `demo-datos-simultaneos`: completar el paso 2 y guardar | "Listo" con el aviso de que ya estaban cargados; sin resumen ni "Cargar datos ahora" | FR-046 |
| 56 | Activar `demo-lectura` y recargar en "Listo"; cerrar sesión e ingresar con `lectura@` | Enlace ya usado; después entra a su panel | FR-010, FR-019 |
| 57 | Recorrer E21, E52 y E55 con `VITE_COUNTRY=ar` | Igual que en México | FR-018, FR-019, FR-046 |

## Revisión visual y de accesibilidad

- Anchos de 320, 390, 768, 1024 y 1440 px: sin desplazamiento horizontal ni textos cortados.
- A 1440 px, comparar con las pantallas de Figma enlazadas en la [spec](./spec.md).
- Repetir la revisión de los pasos 2 y 3 de la activación en los dos países.
- Completar login, activación y recuperación de contraseña solo con teclado, con el foco siempre visible.
- Al fallar un formulario, el foco va al primer campo con error y el lector de pantalla lo anuncia.
- En las herramientas del navegador, comprobar que el almacenamiento no tenga contraseñas, códigos, enlaces, RFC, CLABE, CUIT ni CBU / CVU.

## Cierre

```bash
npm run lint
npm run build
```

Ambos deben terminar sin errores. Después, revisar las "Puertas de calidad" de la constitución.
