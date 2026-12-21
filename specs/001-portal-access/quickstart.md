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
| `suspendida@seeker.test` | Cuenta suspendida (403 sin `codigo`) |
| `afiliado-suspendido@seeker.test` | Afiliado suspendido (403, `codigo` 15001) |
| `sinconexion@seeker.test` | Error de conexión |
| `cuenta@seeker.test` | Un afiliado (Ocesa, Finanzas); es el email de `demo-con-contrasena` |
| `nueva@ocesa.test` | Email de `demo-vigente`; ingresa solo después de activarse |
| `lectura@ocesa.test` | Email de `demo-lectura`; ingresa solo después de activarse |
| `finanzas@ocesa.test` | Email de `demo-datos-cargados`; ingresa solo después de activarse |
| `parcial@ocesa.test` | Email de `demo-datos-parciales`; ingresa solo después de activarse |
| `sinfiscales@ocesa.test` | Email de `demo-sin-datos-fiscales`; ingresa solo después de activarse |
| `simultanea@ocesa.test` | Email de `demo-datos-simultaneos`; ingresa solo después de activarse |

Los enlaces de invitación son `/activar?token=<token>&email=<email>`. Con otro email, o sin alguno de los dos, el enlace es inválido.

| Enlace | Caso |
|--------|------|
| `/activar?token=demo-vigente&email=nueva@ocesa.test` | Vigente, Admin, tres pasos |
| `/activar?token=demo-con-contrasena&email=cuenta@seeker.test` | Ya creó su contraseña con otra invitación: se activa sin pedir nada y va al ingreso |
| `/activar?token=demo-lectura&email=lectura@ocesa.test` | Lectura, dos pasos |
| `/activar?token=demo-datos-cargados&email=finanzas@ocesa.test` | Finanzas, con los datos para cobrar del afiliado ya cargados: dos pasos |
| `/activar?token=demo-datos-parciales&email=parcial@ocesa.test` | Admin, tres pasos; Seeker ya cargó el régimen (o la condición): el paso 2 pide solo CLABE (o CBU / CVU) y constancia |
| `/activar?token=demo-sin-datos-fiscales&email=sinfiscales@ocesa.test` | Admin, tres pasos; el socio no tiene razón social ni RFC (o CUIT) |
| `/activar?token=demo-datos-simultaneos&email=simultanea@ocesa.test` | Admin, tres pasos; al guardar, otra persona ya cargó los datos (409, `codigo` 19034) |
| `/activar?token=demo-vencido&email=vencida@ocesa.test` | Vencido (410, `codigo` 19022) |
| `/activar?token=demo-usado&email=usada@ocesa.test` | Ya usado (409, `codigo` 19033) |
| `/activar?token=demo-vence-al-continuar&email=tarde@ocesa.test` | Se abre vigente y vence al pulsar "Continuar" |
| `/activar?token=demo-sin-conexion&email=sinconexion@ocesa.test` | Error de conexión |
| `/activar?token=cualquier-otro&email=x@ocesa.test` | Inválido (404, `codigo` 19021) |

En el paso 2, una CLABE (o un CBU) de puros ceros pasa la validación del portal y el backend la rechaza: se ve "La CLABE no es válida" (o "El CBU no es válido") bajo el campo.

La razón social y el RFC simulados son `Ocesa Entretenimiento S.A. de C.V.` y `OCE123456AB3`; en Argentina, `Ocesa Argentina S.A.` y `30712345677`.

Los links de recuperación son `/restablecer-contrasena?token=<token>&email=<email>`:

| Link | Caso |
|------|------|
| `/restablecer-contrasena?token=demo-reset&email=ana.torres@ocesa.com.mx` | Vigente (con cualquier email con cuenta) |
| `/restablecer-contrasena?token=demo-reset-vencido&email=ana.torres@ocesa.com.mx` | Inválido o vencido (también cualquier otro token o un email sin cuenta) |

Pedir el link responde siempre igual; con `sinconexion@seeker.test`, falla por conexión. Pedir un link anula `demo-reset` hasta recargar la pestaña. Guardar `Seeker2026demo` (la contraseña actual) da «La contraseña nueva tiene que ser distinta de la actual.». Para probar la conexión en los demás pasos, activar "Sin conexión" en las herramientas del navegador.

Los mocks no guardan la contraseña creada en la activación ni en la recuperación: para volver a ingresar se usa la contraseña de arriba.

## Escenarios

Desde el 2026-12-21 se quitaron E4, E5, E20, E24, E25, E29, E30 y E34 (bloqueo por intentos y código de recuperación); los números de los demás no cambian.

| # | Pasos | Resultado esperado | Requisitos |
|---|-------|--------------------|------------|
| 1 | Ingresar con Ana | Llega a `/panel` y ve "Ocesa" | FR-001, FR-007 |
| 2 | Enviar el login vacío y con un email mal escrito | Error en cada campo, sin envío | FR-002 |
| 3 | Ingresar con Ana y otra contraseña | "El email o la contraseña no coinciden." bajo la contraseña, los dos campos marcados y el email conservado | FR-003 |
| 6 | Ingresar con "Recordarme", cerrar y abrir el navegador; repetir sin marcarlo | Primero sigue la sesión; después pide ingresar | FR-005 |
| 7 | Abrir `/panel` sin sesión | Va a `/ingresar` | FR-009 |
| 8 | `demo-vigente`: probar contraseña corta, solo letras, sin mayúsculas, distinta y sin aceptar términos | Un error por caso; no avanza | FR-012, FR-013 |
| 9 | Completar los tres pasos con un PDF | El paso 2 muestra razón social y RFC como campos deshabilitados y pide régimen (nueve opciones), CLABE y constancia. "Listo": razón social, RFC `OCE••••••••3`, CLABE `•••• ` y sus últimos 4 dígitos, el nombre del PDF y el aviso de Finanzas; "Ir a mi panel" funciona | FR-014, FR-016, FR-017 |
| 10 | Pegar la CLABE con espacios o guiones | Se acepta | Casos límite |
| 11 | Adjuntar una imagen y un PDF de más de 10 MB | Error que explica el motivo | FR-014 |
| 12 | De cero, usar "Completar después" | "Listo" con el aviso de datos pendientes, "Ir a mi panel" y "Cargar datos ahora"; sin resumen ni aviso de revisión; el paso 2 se sigue llamando "Datos para cobrar" | FR-015, FR-018, FR-045 |
| 13 | De cero, terminar el paso 1 y recargar | Enlace ya usado; tras borrar `seeker-partners:session` del almacenamiento, puede ingresar con `nueva@ocesa.test` | FR-010 |
| 14 | `demo-con-contrasena` | Sin pedir contraseña ni términos, llega al login con `cuenta@seeker.test` cargado y el aviso "Ya tenés cuenta de Seeker. Ingresá para acceder a Ocesa"; al ingresar llega a su panel; el enlace queda usado | FR-020 |
| 15 | `demo-vencido` y pedir una nueva; recargar y pedirla otra vez | Primero, "Listo. Te enviamos una nueva invitación por email."; después de recargar, «Ya te mandamos una invitación hace menos de 10 minutos. Revisá tu email o probá de nuevo en un rato.» y el botón inactivo hasta que pasen 10 minutos (para repetirlo antes, borrar `seeker-partners:mocks` del almacenamiento) | FR-021 |
| 16 | `demo-usado` y un enlace cualquiera | Mensaje propio, sin datos del afiliado | FR-010 |
| 17 | Casos sin conexión | Mensaje con opción de reintentar | FR-026 |
| 18 | Con la sesión de Ana, abrir `demo-vigente` y, por separado, `demo-con-contrasena` | Se cierra la sesión de Ana y sigue la persona invitada | Casos límite |
| 19 | Con la sesión de Ana, abrir `demo-vencido` | Ve el mensaje; la sesión de Ana sigue | Casos límite |
| 21 | `demo-lectura`: revisar los dos pasos y entrar al panel | Indicador "1. Contraseña" y "2. Listo"; bienvenida sin pagos ni facturación en los dos; "Tenés acceso de solo lectura."; nada sobre los datos para cobrar | FR-019, FR-044 |
| 22 | "¿Olvidaste tu contraseña?": enviar vacío y mal escrito; "Volver a ingresar" | Error en el campo, sin envío; vuelve al login. El botón dice "Enviarme el link" | FR-006, FR-029 |
| 23 | Pedir el link con Ana; abrir `demo-reset` (en otra pestaña o tras recargar), crear la contraseña e ir a ingresar | "Revisá tu email" con el email y la indicación de los 60 minutos; el link muestra "Verificando…" y después el formulario, sin aviso de cierre de sesiones; termina en "Cambiaste tu contraseña" y en el login, sin sesión | FR-030 a FR-035 |
| 26 | Esperar 60 segundos y "Reenviar link"; "Usar otro email" | "Te enviamos un link nuevo." y la espera de nuevo ("Reenviar link en 0:59"); vuelve al email | FR-033 |
| 27 | Contraseña nueva: escribir de a poco y repetirla distinta | Los requisitos se marcan al cumplirse; "Las contraseñas no coinciden" al salir del campo; botón inactivo | FR-013, FR-034 |
| 28 | Pedir el link con un email sin cuenta; abrir `demo-reset` con ese email | Las mismas pantallas; el link dice «Este link no es válido o venció. Pedí uno nuevo.» | FR-030, FR-031 |
| 31 | Recargar en "Revisá tu email"; abrir `/recuperar-contrasena` y `demo-reset` con la sesión iniciada | Empieza desde el email; los dos van al panel | Casos límite |
| 32 | Sin conexión: abrir `demo-reset`, reenviar el link y guardar la contraseña | «No pudimos conectarnos. Probá de nuevo.» con "Reintentar" al abrir; aviso de conexión al reenviar y al guardar, conservando lo escrito | FR-026, Casos límite |
| 33 | Pedir un link, "Usar otro email" y escribir el mismo antes de 60 segundos; repetir con otro | Con el mismo, la cuenta regresiva sigue y no hay otro envío; con otro, empieza de nuevo | FR-033 |
| 35 | Con `VITE_COUNTRY=ar`, abrir `demo-vigente` y crear la contraseña | El paso 2 muestra la razón social y el CUIT como campos deshabilitados, y pide condición frente al IVA (cuatro opciones), CBU / CVU y constancia de ARCA; nada de México | FR-036, FR-037 |
| 36 | Argentina: guardar vacío; después, CBU de 21 dígitos | Un error por campo; no avanza | FR-037 |
| 37 | Argentina: pegar un CBU con espacios, elegir una condición, adjuntar un PDF y guardar | Resumen con la razón social, `30-••••••••-7`, la condición, el CBU como `•••• ` y sus últimos 4 dígitos, el nombre del PDF y el aviso de la constancia de ARCA | FR-037, FR-038, Casos límite |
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
| 57 | Recorrer E21, E52, E55 y E64 con `VITE_COUNTRY=ar` | Igual que en México | FR-018, FR-019, FR-046 |
| 58 | Ingresar con `suspendida@` y, aparte, con `afiliado-suspendido@` | «Tu cuenta está suspendida. Si creés que es un error, contactá a Seeker.» y «Tu afiliado está suspendido. Contactá a Seeker para más información.» bajo el formulario, sin campos marcados; no entra | FR-047 |
| 59 | Ingresar varias veces seguidas con Ana y una contraseña incorrecta | Siempre "El email o la contraseña no coinciden."; no hay bloqueo | FR-003 |
| 60 | Abrir `demo-reset` y guardar `Seeker2026demo` | «La contraseña nueva tiene que ser distinta de la actual.»; se puede guardar otra | FR-034 |
| 61 | Abrir `demo-reset-vencido`; aparte, `/restablecer-contrasena` sin token; pulsar "Pedir otro link" | «Este link no es válido o venció. Pedí uno nuevo.» sin mostrar el formulario; la acción lleva a `/recuperar-contrasena` | FR-031, FR-032 |
| 62 | Abrir `demo-reset`, guardar una contraseña nueva válida, "Ir a ingresar" y volver con "Atrás" hasta el link | «Este link no es válido o venció. Pedí uno nuevo.»: el link ya se usó | FR-032 |
| 63 | Ingresar con Ana; en el almacenamiento, cambiar el token de `seeker-partners:session` por otro valor y recargar | Va al login: la sesión venció (el backend la rechaza a las 9 horas) | FR-005 |
| 64 | `demo-datos-parciales`: completar el paso 1 | El paso 2 muestra razón social, RFC y "Régimen fiscal: 601 · General de Ley Personas Morales" (Argentina: CUIT y "Condición frente al IVA: Responsable inscripto") como campos deshabilitados, y pide solo CLABE y constancia; "Listo" con el resumen | FR-014, FR-037, A5 |
| 65 | `demo-vigente` en el paso 2: CLABE `000000000000000000`, un PDF y guardar | "La CLABE no es válida" bajo el campo; no avanza | FR-014, FR-024 |
| 66 | `/activar?token=demo-vigente` (sin email) y `/activar?token=demo-vigente&email=otra@ocesa.test` | "Este enlace no es válido" | FR-010 |
| 67 | `demo-sin-datos-fiscales`: completar el paso 1 | El paso 2 no muestra razón social ni RFC: muestra «Tus datos fiscales serán completados por Seeker antes de tu primera liquidación» y pide régimen, CLABE y constancia; al guardar, "Listo" con el resumen sin razón social ni RFC | FR-014, A5 |

## Revisión visual y de accesibilidad

- Anchos de 320, 390, 768, 1024 y 1440 px: sin desplazamiento horizontal ni textos cortados.
- A 1440 px, comparar con las pantallas de Figma enlazadas en la [spec](./spec.md).
- Repetir la revisión de los pasos 2 y 3 de la activación en los dos países.
- Completar login, activación y recuperación de contraseña solo con teclado, con el foco siempre visible.
- Al fallar un formulario, el foco va al primer campo con error y el lector de pantalla lo anuncia.
- En las herramientas del navegador, comprobar que el almacenamiento no tenga contraseñas, tokens de invitación o de recuperación, RFC, CLABE, CUIT ni CBU / CVU.

## Contra el backend local

Con `backoffice-backend` (rama `feature-portal-afiliados`) corriendo, por ejemplo en `http://localhost:8000`, crear `.env.development.local` con:

```bash
VITE_USE_MOCKS=false
VITE_API_URL=/api/admin/v1
VITE_API_PROXY=http://localhost:8000
```

y arrancar con `npm run dev`: Vite reenvía `/api` al backend (sin CORS). Probar el ingreso correcto e incorrecto, la lista de afiliados, la entrada a un afiliado (`me`), una invitación real (el link del email, con `AFILIADOS_PORTAL_URL` apuntando al portal local) y pedir, abrir y usar un link de recuperación. Lo que no coincida se anota en [contracts/api.md](./contracts/api.md).

## Cierre

```bash
npm run lint
npm run build
```

Ambos deben terminar sin errores. Después, revisar las "Puertas de calidad" de la constitución.
