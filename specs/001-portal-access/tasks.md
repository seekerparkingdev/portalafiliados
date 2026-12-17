# Tareas: Ingreso al portal y activación de cuenta

**Entrada**: documentos de `specs/001-portal-access/`

**Requisitos previos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Pruebas**: no hay tareas de pruebas automáticas, porque la spec no las pide y el proyecto no tiene test runner. Cada fase se valida a mano con los escenarios (E1 a E57) de `quickstart.md`.

## Formato: `[ID] [P?] [Historia?] Descripción`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin depender de tareas sin terminar de su fase)
- **[US1] a [US6]**: historia de usuario de la spec

**Reglas para todas las tareas**: textos de UI exactos del diseño o de `data-model.md` y `contracts/api.md`; estilos solo con clases de Tailwind y tokens; imports con `@/`; contratos con JSDoc; comentarios en español.

---

## Fase 1: Preparación

**Objetivo**: dejar el proyecto listo para construir.

- [x] T001 Instalar `react-router@8`, `@tanstack/react-query@5`, `zustand@5`, `react-hook-form@7`, `@hookform/resolvers@7`, `zod@4` y `axios@1` en `package.json` (aprobado el 2026-12-16)
- [x] T002 [P] Crear `jsconfig.json` con el alias `@/*` → `src/*` y configurar el mismo alias en `vite.config.js`, sin tocar los plugins ni `devtools`
- [x] T003 [P] Crear `.env.example` con `VITE_USE_MOCKS=true` y `VITE_API_URL=`, sin secretos
- [x] T004 [P] Cambiar en `index.html` el idioma a `lang="es"` y el título a "Seeker Partners"
- [x] T005 [P] Agregar la fuente Inter variable en `src/assets/fonts/InterVariable.woff2` y su licencia en `src/assets/fonts/OFL.txt`

---

## Fase 2: Base común

**Objetivo**: piezas que necesitan todas las historias.

**⚠️ Ninguna historia puede empezar hasta terminar esta fase.**

- [x] T006 Definir en `src/index.css` la fuente Inter (`@font-face`) y los tokens de color, esquinas y tamaños de texto de `research.md` D9 con `@theme`; mover ahí los estilos base de `src/App.css` con fondo `#f3f3f3` y texto `#1a1a1a`
- [x] T007 [P] Crear `src/config/env.js`, que expone `apiUrl` (`VITE_API_URL`)
- [x] T008 [P] Crear `src/lib/api-error.js` con la clase `ApiError` (`code`, `status`, `retryAfterSeconds`) y una función que convierte cualquier error en `ApiError`; sin respuesta del servidor usa `NETWORK_ERROR`
- [x] T009 [P] Crear `src/lib/session-store.js` con Zustand: `token`, `remember`, `selectedAffiliateId` y acciones `startSession`, `selectAffiliate` y `endSession`; guarda en `localStorage` si `remember` es verdadero y en `sessionStorage` si no, y limpia el otro (`research.md` D3)
- [x] T010 [P] Crear `src/lib/query-client.js` con el `QueryClient`, sin reintentos automáticos en mutaciones ni en errores 4xx
- [x] T011 Crear `src/lib/api-client.js`: única instancia de Axios, agrega el token de la sesión, convierte errores con `ApiError` y ante un 401 cierra la sesión solo si había una iniciada (depende de T007, T008, T009)
- [x] T012 [P] Crear `src/components/Button.jsx` con variantes primaria y secundaria, altos de 44 y 48 px, estado de carga que impide otro envío y foco visible
- [x] T013 [P] Crear `src/components/TextField.jsx` con etiqueta visible, ayuda, error anunciado (`aria-invalid`, `aria-describedby`), modo solo lectura y texto de 16 px por debajo de 640 px
- [x] T014 [P] Crear `src/components/CheckboxField.jsx` con etiqueta asociada, error y casilla de 20 px
- [x] T015 [P] Crear `src/components/Alert.jsx` con variantes error, aviso y éxito, y `role="alert"` o `role="status"` según corresponda
- [x] T016 [P] Crear `src/components/Logo.jsx` ("Seeker partners") con versión para fondo claro y fondo azul
- [x] T017 [P] Crear `src/components/Spinner.jsx` con texto accesible de carga
- [x] T018 Crear `src/components/PasswordField.jsx` sobre `TextField`, con botón para mostrar u ocultar la contraseña y `aria-label` (depende de T013)
- [x] T019 Crear `src/components/StatusCard.jsx` (logo, título, texto y acción) y `src/components/PendingDesignNotice.jsx`, que lo usa para el aviso provisional con texto y acción configurables (depende de T012, T016)
- [x] T020 Crear `src/features/auth/mocks/mock-state.js`: latencia de 600 ms y estado en `localStorage` con intentos fallidos, bloqueos y escenarios de enlaces usados; nunca guarda contraseñas, enlaces, RFC ni CLABE
- [x] T021 Crear `src/app/router.jsx` con `createBrowserRouter`, páginas con `React.lazy` dentro de `Suspense` y la ruta de "no encontrada", y `src/app/providers.jsx` con `QueryClientProvider` y el router (depende de T010, T017, T019)
- [x] T022 Actualizar `src/main.jsx` para usar `providers.jsx` y borrar `src/App.jsx` y `src/App.css` (borrado aprobado el 2026-12-16; depende de T006, T021)

**Punto de control**: `npm run lint` y `npm run build` pasan; una ruta cualquiera muestra "no encontrada".

---

## Fase 3: Historia 1, ingresar al portal (Prioridad: P1) 🎯 MVP

**Objetivo**: una persona con un solo afiliado ingresa y llega al panel provisional.

**Prueba independiente**: E1, E2, E3, E6 y E7, y "¿Olvidaste tu contraseña?" de E21.

- [x] T023 [P] [US1] Crear `src/features/auth/schemas/auth.schema.js` con `loginFormSchema` (email "Obligatorio, formato válido; se quitan espacios"; contraseña "Obligatorio"; `remember` desmarcado), `userSchema` y `membershipSchema` (`role`: `admin` | `finance` | `viewer`), más sus `@typedef`
- [x] T024 [US1] Crear `src/features/auth/mocks/auth.mock.js` con los usuarios y emails de invitación de `quickstart.md` (los de enlaces sin activar no pueden ingresar hasta activarse), `login`, `logout` y `getMe`; `login` responde `INVALID_CREDENTIALS` y `NETWORK_ERROR` según el caso, y los datos se validan con Zod (depende de T020, T023)
- [x] T025 [US1] Crear `src/features/auth/api/auth.api.js` con `login`, `logout` y `getMe`, que cargan el mock con `import()` si `import.meta.env.VITE_USE_MOCKS === 'true'`, comparado directamente en el archivo para que el mock no entre en la versión final, y si no usan `apiClient` (depende de T011, T024)
- [x] T026 [US1] Crear `src/features/auth/hooks/useLogin.js`, `useLogout.js` y `useMe.js`; ingresar y cerrar sesión vacían la caché de consultas (depende de T025)
- [x] T027 [P] [US1] Crear `src/features/auth/components/AuthCard.jsx`: tarjeta blanca de 440 px con esquinas de 14 px, centrada; por debajo de 640 px ocupa el ancho con 16 px de margen y 24 px internos
- [x] T028 [US1] Crear `src/features/auth/components/LoginForm.jsx` con React Hook Form: email, contraseña, "Recordarme", enlace "¿Olvidaste tu contraseña?" y botón "Ingresar" (el texto informativo se quitó el 2026-12-16 por decisión del usuario); al fallar conserva el email y muestra el texto según el código de error (depende de T023)
- [x] T029 [US1] Crear `src/features/auth/pages/LoginPage.jsx`, que une `AuthCard`, `LoginForm` y `useLogin`; con sesión iniciada redirige a `/panel` (depende de T026, T027, T028)
- [x] T030 [P] [US1] Crear `src/features/auth/pages/ForgotPasswordPage.jsx` con `PendingDesignNotice` y la acción de volver al ingreso
- [x] T031 [US1] Crear `src/app/ProtectedRoute.jsx` con las reglas 1, 2, 3, 5 y 8 de `contracts/routes.md`: sin sesión, cargando, error con "Reintentar", afiliado único elegido solo y contenido (depende de T026)
- [x] T032 [P] [US1] Crear `src/layouts/DashboardLayout.jsx`, mínimo: encabezado con logo y contenido, sin importar de `features` (el botón "Cerrar sesión" se quitó el 2026-12-16 por decisión del usuario: no estaba en la spec)
- [x] T033 [US1] Crear `src/app/PanelPlaceholderPage.jsx`, que muestra el afiliado elegido y que el panel está en construcción (depende de T026)
- [x] T034 [US1] Declarar en `src/app/router.jsx` `/`, `/ingresar`, `/recuperar-contrasena` y `/panel`, esta última bajo `ProtectedRoute` y `DashboardLayout` (depende de T029 a T033)

**Punto de control**: el login funciona de punta a punta para una persona con un solo afiliado.

---

## Fase 4: Historia 2, activar la cuenta (Prioridad: P1)

**Objetivo**: una persona invitada completa los tres pasos y entra al panel.

**Prueba independiente**: E8 a E14 y E18.

- [x] T035 [P] [US2] Crear `src/features/auth/schemas/invitation.schema.js` con `invitationSchema` (sin datos del afiliado ni del correo si `status` no es `valid`) y `passwordStepSchema`: "10 caracteres o más", "Al menos una letra y un número", `passwordConfirmation` "Igual a `password`" y `acceptedTerms` "Marcado", con los mensajes de `data-model.md`
- [x] T036 [P] [US2] Crear `src/config/tax-regimes.js` con los códigos y nombres del catálogo de regímenes fiscales del SAT, contrastados con la fuente oficial
- [x] T037 [US2] Crear `src/features/auth/schemas/payout-data.schema.js` con `payoutDataFormSchema`: `legalName` obligatorio; `taxId` "12 o 13 caracteres: letras, números, Ñ o &", sin espacios y en mayúsculas; `taxRegime` del catálogo; `clabe` "18 dígitos", sin espacios ni guiones; `taxCertificate` "Obligatorio, PDF" y "Hasta 10 MB"; y `payoutDataSummarySchema` (depende de T036)
- [x] T038 [US2] Crear `src/features/auth/mocks/invitations.mock.js` con `getInvitation` y `activateAccount` para `demo-vigente`, `demo-con-cuenta`, `demo-sin-paso-2` y `demo-sin-conexion`; activar marca el enlace como usado y devuelve un token válido para `getMe` (depende de T020, T024, T035)
- [x] T039 [P] [US2] Crear `src/features/auth/mocks/payout-data.mock.js`, que devuelve el resumen con RFC y CLABE enmascarados y no guarda los valores completos
- [x] T040 [US2] Crear `src/features/auth/api/invitations.api.js` y `src/features/auth/api/payout-data.api.js` con el mismo patrón que `auth.api.js`; los datos para cobrar se envían como formulario con archivo (depende de T038, T039)
- [x] T041 [US2] Crear `src/features/auth/hooks/useInvitation.js` (no vuelve a pedir los datos durante el proceso y no los conserva al salir), `useActivateAccount.js` (vacía la caché, inicia sesión con `remember` falso y elige el afiliado) y `useSavePayoutData.js` (depende de T040)
- [x] T042 [P] [US2] Crear `src/components/SelectField.jsx` con etiqueta, opción inicial "Elegí una opción", error e ícono
- [x] T043 [P] [US2] Crear `src/components/FileField.jsx`: zona punteada "Subir archivo", usable con teclado, que muestra el nombre del archivo y permite reemplazarlo o quitarlo
- [x] T044 [P] [US2] Crear `src/features/auth/components/ActivationSteps.jsx`: indicador que recibe la lista de pasos y marca el actual con `aria-current="step"`
- [x] T045 [P] [US2] Crear `src/features/auth/components/ActivationLayout.jsx`: dos paneles (44 % y 56 %) desde 1024 px; por debajo, encabezado azul compacto sin la lista y formulario de hasta 560 px
- [x] T046 [US2] Crear `src/features/auth/components/PasswordStep.jsx`: correo en solo lectura, contraseña con ayuda, repetición, términos con enlaces provisionales y botón "Continuar" (depende de T035)
- [x] T047 [US2] Crear `src/features/auth/components/PayoutDataStep.jsx`: campos del paso 2, RFC y régimen en dos columnas desde 640 px, "Guardar y continuar", "Completar después" sin validar y nota sobre Argentina (depende de T037, T042, T043)
- [x] T048 [P] [US2] Crear `src/features/auth/components/DoneStep.jsx`: resumen enmascarado y aviso de Finanzas, o mensaje de datos pendientes que se completan desde Pagos; botón "Ir a mi panel"
- [x] T049 [US2] Crear `src/features/auth/pages/ActivationPage.jsx`: carga, error con "Reintentar", cierre de la sesión de otro email si la invitación está vigente (`contracts/routes.md`), paso actual en memoria y foco en el título al cambiar de paso; con `hasSeekerAccount` redirige a `/ingresar` pasando email y afiliado por el estado de navegación; con `requiresPayoutData` falso muestra `PendingDesignNotice` (depende de T041, T044 a T048)
- [x] T050 [US2] Mostrar en `src/features/auth/pages/LoginPage.jsx` el aviso "Ya tenés cuenta de Seeker. Ingresá para acceder a {afiliado}" y el email cargado cuando llegan por el estado de navegación (depende de T029, T049)
- [x] T051 [US2] Declarar `/activar/:token` como ruta pública en `src/app/router.jsx` (depende de T049)

**Punto de control**: la activación funciona completa, con datos de cobro y sin ellos.

---

## Fase 5: Historia 3, elegir afiliado (Prioridad: P2)

**Objetivo**: que quien tiene varios afiliados elija con cuál trabajar y pueda cambiarlo desde el encabezado. El diseño llegó el 2026-12-17; las tareas reemplazan al aviso provisional previsto antes.

**Prueba independiente**: E41 a E46.

- [x] T052 [US3] Crear `src/features/auth/pages/SelectAffiliatePage.jsx` con `AffiliateList.jsx` (Figma 8194:59777) y el mensaje para quien no tiene afiliados; nombres de rol en `src/config/roles.js` y nombre de perfil en `profile-name.js` (FR-007, FR-008, FR-040)
- [x] T053 [US3] Completar `src/app/ProtectedRoute.jsx` con las reglas 4, 6 y 7 de `contracts/routes.md`: descartar un afiliado al que ya no pertenece, ir a `/elegir-afiliado` si tiene varios o ninguno, e ir a `/panel` desde ahí si ya hay uno elegido (FR-007, FR-009; depende de T031)
- [x] T054 [US3] Declarar `/elegir-afiliado` en `src/app/router.jsx`, dentro de `ProtectedRoute` y `DashboardLayout`, junto a `/panel`; sin afiliado elegido, `DashboardLayout` no muestra el encabezado (FR-007, FR-009; depende de T052, T053)
- [x] T105 [US3] Crear `src/features/auth/components/AccountMenu.jsx` (Figma 8194:59990), conectarlo en `src/app/CurrentAccountMenu.jsx` y mostrarlo en el encabezado de `DashboardLayout` (FR-041; depende de T054)
- [x] T106 [US3] Recorrer E41 a E46, comparar con Figma a 1440 px, revisar 320, 390, 768 y 1024 px y el teclado, y ejecutar `npm run lint` y `npm run build` (FR-022 a FR-024; depende de T105)

**Punto de control**: FR-009 se cumple por completo; nadie llega al panel sin afiliado.

---

## Fase 6: Historia 4, bloqueo por intentos (Prioridad: P2)

**Objetivo**: bloquear 15 minutos tras 5 intentos fallidos.

**Prueba independiente**: E4, E5 y E20, y el usuario `bloqueado@seeker.test`.

- [x] T055 [US4] Agregar el bloqueo en `src/features/auth/mocks/auth.mock.js`: cuenta los fallos por email, tenga cuenta o no; el quinto seguido responde `LOGIN_LOCKED` con `retryAfterSeconds`, se mantiene aunque la contraseña sea correcta, vence a los 15 minutos, y un ingreso correcto reinicia el contador
- [x] T056 [US4] Mostrar en `src/features/auth/components/LoginForm.jsx` el texto exacto "Demasiados intentos. Probá de nuevo en 15 minutos" ante `LOGIN_LOCKED`, sin deshabilitar el formulario, para poder reintentar al vencer el plazo

**Punto de control**: el bloqueo sobrevive a recargar la página.

---

## Fase 7: Historia 5, enlaces que no sirven (Prioridad: P3)

**Objetivo**: que un enlace vencido, usado o inválido explique cómo seguir.

**Prueba independiente**: E13, E15, E16 y E19.

- [x] T057 [US5] Agregar a `src/features/auth/mocks/invitations.mock.js` los casos `demo-vencido`, `demo-usado` e inválido, la función `renewInvitation` y los errores `INVITATION_EXPIRED` e `INVITATION_USED` al activar
- [x] T058 [US5] Agregar `renewInvitation` a `src/features/auth/api/invitations.api.js` y crear `src/features/auth/hooks/useRenewInvitation.js` (depende de T057)
- [x] T059 [P] [US5] Crear `src/features/auth/components/InvitationStatus.jsx` con `StatusCard`: vencida (textos del diseño y "Pedir nueva invitación", que tras el pedido muestra la confirmación y no se puede repetir), usada (acción "Ir al ingreso") e inválida, sin datos del afiliado ni del correo
- [x] T060 [US5] Mostrar `InvitationStatus` en `src/features/auth/pages/ActivationPage.jsx` según el estado del enlace, también si vence o se usa al pulsar "Continuar" (depende de T058, T059)
- [x] T061 [US5] Conectar "¿El enlace venció? Pedí uno nuevo." en `src/features/auth/components/PasswordStep.jsx` con la misma acción y confirmación (depende de T058)

**Punto de control**: todos los enlaces de `quickstart.md` muestran su mensaje y una salida.

---

## Fase 8: Cierre

- [x] T062 Revisar `/ingresar` y `/activar` a 320, 390, 768, 1024 y 1440 px, con nombres largos de afiliado y razón social, y corregir lo que falle en `src/components/` y `src/features/auth/components/`
- [x] T063 Comparar las pantallas a 1440 px con las capturas de Figma enlazadas en `specs/001-portal-access/spec.md` y corregir diferencias sin justificar en `src/features/auth/components/`
- [x] T064 Completar login y activación solo con teclado y revisar foco, errores anunciados y etiquetas; corregir en `src/components/` y `src/features/auth/components/`
- [x] T065 Comprobar que el almacenamiento y la consola del navegador no tengan contraseñas, enlaces, RFC ni CLABE (FR-025), y que `dist/` no incluya los datos de `src/features/auth/mocks/` cuando los mocks están apagados
- [x] T066 Recorrer los 21 escenarios de `specs/001-portal-access/quickstart.md`, ejecutar `npm run lint` y `npm run build`, y revisar las "Puertas de calidad" de `.specify/memory/constitution.md` (`varios@` y `ninguno@` se validaron en la fase 5, E41 a E46)
- [x] T067 [P] Actualizar `AGENTS.md` (stack ya instalado) y `MEMORY.md` (estado de la feature y próximos pasos)

---

## Fase 9: Ajustes por el diseño nuevo

**Objetivo**: llevar lo ya construido a la regla de contraseña y al aspecto del diseño de recuperar contraseña. Las tareas T035, T046 y T028 describen la versión anterior.

**Prueba independiente**: E3 y E8, con los textos nuevos.

- [x] T068 [P] Crear `src/features/auth/schemas/password.schema.js` con los tres requisitos en un solo lugar (identificador, texto de la lista, mensaje de error y comprobación) y `newPasswordSchema`: "8 caracteres o más", "Al menos una letra y un número" y "Al menos una mayúscula y una minúscula", con los mensajes de `data-model.md` (FR-013, `research.md` D15)
- [x] T069 Usar `newPasswordSchema` en `passwordStepSchema` de `src/features/auth/schemas/invitation.schema.js` y quitar la regla de 10 caracteres (FR-013; depende de T068)
- [x] T070 Cambiar en `src/features/auth/components/PasswordStep.jsx` los textos a "Tiene que tener al menos 8 caracteres.", "Mínimo 8 caracteres" y "Usá letras, números, mayúsculas y minúsculas. Evitá tu nombre o tu correo." (FR-013; depende de T069)
- [x] T071 [P] Agregar en `src/index.css` los tokens `danger-field` `#c0392b`, `success` `#1f7a4d`, `success-bg` `#e6f4ec` y `check` `#a3d162` (FR-022, `research.md` D9)
- [x] T072 Usar `danger-field` en el borde y el texto de error de `src/components/TextField.jsx`, `SelectField.jsx`, `FileField.jsx` y `CheckboxField.jsx`; `Alert.jsx` no cambia (FR-003, FR-029; depende de T071)
- [x] T073 [P] Cambiar el ícono de `src/components/PasswordField.jsx` a color `action`, tachado mientras la contraseña está oculta y sin tachar cuando se ve; los `aria-label` no cambian (FR-027)
- [x] T074 [P] Agregar `isDisabled` a `src/components/Button.jsx`: no ejecuta la acción ni envía el formulario, usa `aria-disabled` para no perder el foco y se ve al 45 % de opacidad, distinto del estado de carga (FR-031, FR-034)
- [x] T075 Mostrar `INVALID_CREDENTIALS` en `src/features/auth/components/LoginForm.jsx` como "El email o la contraseña no coinciden." bajo la contraseña, con los dos campos marcados; los demás errores siguen en `Alert`, y la marca se quita al editar cualquiera de los dos campos (FR-003; depende de T072). Cambiar también en `src/features/auth/schemas/auth.schema.js` el mensaje a "Ingresá tu email.", con punto como en el diseño (FR-022)

**Punto de control**: login y activación funcionan con los textos, la regla y los colores nuevos.

---

## Fase 10: Historia 6, recuperar la contraseña (Prioridad: P2)

**Objetivo**: pedir un código, verificarlo, crear una contraseña nueva y volver al ingreso.

**Prueba independiente**: E22 a E34.

- [x] T076 [P] [US6] Crear `src/features/auth/schemas/password-recovery.schema.js`: `recoveryEmailSchema` (mismas reglas que el email del ingreso), `recoveryCodeSchema` ("6 dígitos; se quitan espacios"), `recoveryPasswordSchema` (usa `newPasswordSchema`; `passwordConfirmation` "Igual a `password`", "Las contraseñas no coinciden") y `recoveryGrantSchema` (`resetToken`), con sus `@typedef` (FR-029, FR-031, FR-034; depende de T068)
- [x] T077 [US6] Exportar desde `src/features/auth/mocks/auth.mock.js` una función que dice si un email tiene una cuenta activa y otra que levanta su bloqueo y reinicia sus intentos, sin cambiar `login` (FR-026, FR-030)
- [x] T078 [US6] Crear `src/features/auth/mocks/password-recovery.mock.js` con `requestRecoveryCode`, `verifyRecoveryCode` y `resetPassword`: código `482913`, vigencia de 10 minutos, quinto intento incorrecto o reenvío que lo anulan, `RECOVERY_CODE_INVALID` y `RECOVERY_CODE_EXPIRED`; un email sin cuenta responde igual pero ningún código sirve; `sinconexion@seeker.test` falla por conexión; el permiso dura 10 minutos desde la verificación y sirve una sola vez; sin conexión en el navegador, las tres fallan con `NETWORK_ERROR`; cambiar la contraseña levanta el bloqueo. El estado vive solo en memoria y no guarda la contraseña (FR-025, FR-026, FR-030, FR-032; depende de T076, T077)
- [x] T079 [US6] Crear `src/features/auth/api/password-recovery.api.js` con las tres operaciones de `contracts/api.md` y el mismo patrón que `auth.api.js` (FR-026; depende de T078)
- [x] T080 [US6] Crear `src/features/auth/hooks/useRequestRecoveryCode.js`, `useVerifyRecoveryCode.js` y `useResetPassword.js` (FR-030, FR-032, FR-035; depende de T079)
- [x] T081 [P] [US6] Crear `src/features/auth/hooks/useCountdown.js`, que calcula los segundos restantes a partir de la hora de fin (FR-033, `research.md` D16)
- [x] T082 [P] [US6] Crear `src/components/CodeField.jsx`: grupo con etiqueta y casillas de 50 × 55 px que se achican a 320 px; avanza al escribir, retrocede al borrar, reparte el código pegado con o sin espacios, teclado numérico, `autocomplete="one-time-code"`, nombre accesible por casilla y error anunciado (FR-031)
- [x] T083 [P] [US6] Crear `src/features/auth/components/PasswordRequirements.jsx`: los tres requisitos con ícono verde al cumplirse y gris si faltan (A2), con su estado también en texto para lectores de pantalla (FR-034; depende de T068)
- [x] T084 [US6] Crear `src/features/auth/components/RecoveryEmailStep.jsx`: título, texto, email con "nombre@empresa.com", "Enviarme el código" ("Enviando…", A3), "Volver a ingresar" y error de conexión en `Alert` (FR-029; depende de T076)
- [x] T085 [US6] Crear `src/features/auth/components/RecoveryCodeStep.jsx`: email escrito, `CodeField`, "Verificar código" inactivo hasta completar ("Verificando…", A3), errores de código que vacían las casillas, cuenta regresiva "Reenviar código en 0:45" que al terminar pasa a ser el botón "Reenviar código" (A1), "✓ Te enviamos un código nuevo.", "Usar otro email", aviso de spam y error de conexión en `Alert` al verificar o reenviar, sin borrar el código escrito (FR-030 a FR-033; depende de T074, T081, T082)
- [x] T086 [US6] Crear `src/features/auth/components/RecoveryPasswordStep.jsx`: contraseña con `PasswordRequirements`, repetición con "Las contraseñas no coinciden" al salir del campo y actualizado al escribir desde entonces, error de conexión en `Alert` sin borrar lo escrito, "Guardar contraseña" inactivo hasta que todo sea válido ("Guardando…", A3) y aviso de cierre de las otras sesiones (FR-034; depende de T074, T076, T083)
- [x] T087 [P] [US6] Crear `src/features/auth/components/RecoveryDoneStep.jsx`: ícono de confirmación, "Cambiaste tu contraseña", los dos textos del diseño y "Ir a ingresar" (FR-035; depende de T071)
- [x] T088 [US6] Reemplazar el aviso de `src/features/auth/pages/ForgotPasswordPage.jsx` por los cuatro pasos dentro de `AuthCard`: paso, email, `resetToken` y fin de la espera solo en memoria; con el mismo email antes de los 60 segundos vuelve al código sin pedir otro; foco en el título al cambiar de paso; si el permiso venció al guardar, vuelve al código con "El código venció. Pedí uno nuevo."; con sesión iniciada redirige a `/panel`. La ruta ya existe (FR-006, FR-025, FR-030 a FR-035; depende de T080, T084 a T087)

**Punto de control**: se recupera la contraseña de punta a punta y ningún paso se puede saltear.

---

## Fase 11: Cierre de la historia 6

- [x] T089 Comparar la recuperación con Figma a 1440 px y revisarla, junto con login y activación, a 320, 390, 768 y 1024 px; corregir en `src/components/` y `src/features/auth/components/` (FR-022, FR-023)
- [x] T090 Completar la recuperación solo con teclado y revisar foco, errores anunciados y etiquetas de las casillas; corregir en `src/components/CodeField.jsx` y `src/features/auth/components/` (FR-024)
- [x] T091 Comprobar que almacenamiento, dirección y consola no tengan códigos, `resetToken` ni contraseñas (FR-025), y que `dist/` sin mocks no incluya los datos de `src/features/auth/mocks/`
- [x] T092 Recorrer E1 a E34 de `specs/001-portal-access/quickstart.md` (salvo `varios@` y `ninguno@` de E21: la fase 5 sigue en pausa), ejecutar `npm run lint` y `npm run build`, y revisar las "Puertas de calidad" de `.specify/memory/constitution.md`
- [x] T093 [P] Actualizar `MEMORY.md` con el estado de la feature

---

## Fase 12: Historia 2, datos para cobrar de Argentina (Prioridad: P2)

**Objetivo**: que los pasos 2 y 3 de la activación pidan y muestren los datos del país de la publicación. La T047 describe la versión anterior, con la nota sobre Argentina.

**Prueba independiente**: E35 a E40.

- [x] T094 [US2] Agregar `VITE_COUNTRY`: exponer `country` en `src/config/env.js` (vacío equivale a `mx`), comprobarlo en `vite.config.js` para que `npm run dev` y `npm run build` se detengan con un mensaje que nombre los valores válidos si no es `mx` ni `ar`, y documentarlo en `.env.example` (FR-036, `research.md` D18)
- [x] T095 [P] [US2] Crear `src/config/vat-conditions.js` con `registered` "Responsable inscripto", `monotributo` "Monotributo" y `exempt` "Exento" (FR-037, `research.md` D20)
- [x] T096 [US2] Agregar a `src/features/auth/schemas/payout-data.schema.js` los esquemas de formulario y resumen de Argentina con sus `@typedef`, compartiendo `legalName` y `taxCertificate` con México, que no cambia. `taxId`: "Quitar espacios y guiones", "11 dígitos", "El CUIT tiene 11 dígitos"; `vatCondition`: "Elegí tu condición frente al IVA"; `cbu`: "Quitar espacios y guiones", "22 dígitos", "El CBU o CVU tiene 22 dígitos" (A4). Resumen: `legalName`, `taxIdMasked`, `vatCondition`, `cbuMasked`, `taxCertificateName` y `status` (FR-037, FR-038; depende de T095)
- [x] T097 [US2] Crear `src/features/auth/components/payout-country.js` con la configuración de cada país: esquema y valores iniciales; etiquetas, ayudas y opciones del paso 2; nota final, solo en Argentina ("Condición frente al IVA: Responsable inscripto, Monotributo o Exento."); filas del resumen y aviso de revisión. Textos exactos de Figma 8185:55965 y 8185:56024 (FR-036 a FR-039, `research.md` D19; depende de T094, T096)
- [x] T098 [US2] Usar esa configuración en `src/features/auth/components/PayoutDataStep.jsx` según `env.country`, con CUIT y condición frente al IVA en dos columnas desde 640 px y teclado numérico en CUIT y CBU / CVU; quitar la nota sobre Argentina de México (FR-037, FR-039; depende de T097)
- [x] T099 [US2] Usar esa configuración en `src/features/auth/components/DoneStep.jsx` para las filas y el aviso de revisión, con la columna de etiquetas de 170 px en Argentina (FR-038; depende de T097)
- [x] T100 [US2] Devolver en `src/features/auth/mocks/payout-data.mock.js` el resumen del país de la publicación: CUIT como `30-••••••••-7` y CBU / CVU como `•••• •••• •••• •••• ••4821`, validado con su esquema y sin guardar los valores completos (FR-025, FR-026, FR-038; depende de T094, T096)

**Punto de control**: la activación se completa en los dos países y México se comporta igual que antes, sin la nota.

---

## Fase 13: Cierre de Argentina

- [x] T101 Comparar los pasos 2 y 3 de Argentina con Figma a 1440 px y revisar los dos países a 320, 390, 768 y 1024 px y solo con teclado; corregir en `src/features/auth/components/` (FR-022 a FR-024)
- [x] T102 Comprobar en Argentina que almacenamiento, dirección y consola no tengan CUIT ni CBU / CVU completos (FR-025), y que `dist/` sin mocks no incluya los datos de `src/features/auth/mocks/`
- [x] T103 Recorrer E35 a E40 de `specs/001-portal-access/quickstart.md` y repetir E8 a E19 en México, ejecutar `npm run lint` y `npm run build` con cada país, y revisar las "Puertas de calidad" de `.specify/memory/constitution.md`
- [x] T104 [P] Actualizar `MEMORY.md` con el estado de la feature y la variable `VITE_COUNTRY`

---

## Fase 14: Sesión, correcciones de la revisión de código

**Objetivo**: cerrar sesión al instante, no mezclar sesiones entre pestañas y corregir el selector y el menú.

**Prueba independiente**: E47 a E51.

- [x] T107 [US3] Cerrar la sesión en el navegador antes de avisar al servidor, en `src/features/auth/hooks/useLogout.js` y `src/features/auth/api/auth.api.js`, y seguir los cambios de otras pestañas en `src/lib/session-store.js` y `src/app/providers.jsx`; en `src/lib/api-client.js`, un 401 solo cierra la sesión a la que pertenece (FR-042, FR-043, `research.md` D21)
- [x] T108 [US3] Reconocer `/elegir-afiliado` con las reglas del router en `src/app/ProtectedRoute.jsx` y cerrar el menú con Escape desde cualquier foco en `src/features/auth/components/AccountMenu.jsx` (FR-007, FR-041)

---

## Dependencias

```text
Fase 1 ─► Fase 2 ─► US1 ─┬─► US2 ─► US5
                         ├─► US3
                         └─► US4
                                  todas ─► Cierre

Fase 9 ─► US6 ─► Cierre de la historia 6

US2 ─► Fase 12 (Argentina) ─► Fase 13 ─► Fase 17 (variantes por rol) ─► Fase 18
```

- **US1**: solo necesita la base.
- **US2**: usa la sesión, el panel y el login de US1.
- **US3 y US4**: dependen de US1 y son independientes entre sí y de US2.
- **US5**: completa la página de activación de US2.
- **Fase 9 y US6**: dependen de US1 y US2, ya hechas, y no de la fase 5.
- **Fase 12**: amplía US2, ya hecha, y tampoco depende de la fase 5.
- **Fase 17**: amplía US2 en los dos países, así que va después de la fase 12.

`router.jsx`, `LoginForm.jsx` y `ActivationPage.jsx` se tocan en más de una historia: si trabajan varias personas, conviene coordinar esos archivos.

## Ejemplos de trabajo en paralelo

- **Base**: T007 a T010 (configuración y `lib`) junto con T012 a T017 (componentes).
- **US1**: T023, T027, T030 y T032.
- **US2**: T035, T036, T039, T042 a T045 y T048.
- **US3 y US4**: enteras en paralelo, una vez terminada US1.
- **US5**: T059 junto con T057 y T058.
- **Fase 9**: T068, T071, T073 y T074.
- **US6**: T076, T081, T082, T083 y T087; T084 después de T076.
- **Fase 12**: T094 junto con T095; después de T097, T098, T099 y T100.
- **Fase 17**: T111 a T115; después T116 y T117.

## Estrategia

1. **MVP (elegido por el usuario)**: fases 1 a 3. El login queda funcionando para personas con un solo afiliado.
2. **Segunda entrega**: US2, con la activación completa.
3. **Tercera entrega**: US3, US4 y US5.
4. **Cierre**: revisión visual, accesibilidad y validación completa.
5. **Quinta entrega**: fases 9 a 11, ya hechas.
6. **Sexta entrega**: fases 12 y 13, ya hechas.
7. **Séptima entrega**: fases 5 y 14, ya hechas.
8. **Octava entrega**: fases 17 y 18, ya hechas. Con ella, todas las personas invitadas pueden activar su cuenta.

## Fase 15: Convergencia

- [x] T109 Precargar la página de ingreso mientras hay una sesión abierta, en `src/app/pages.js` y `src/app/ProtectedRoute.jsx`, para que "Cerrar sesión" sin conexión muestre el login también después de recargar el panel, y quitar "sin recargar" de E47 en `specs/001-portal-access/quickstart.md`, según FR-042 (partial)

## Fase 16: Convergencia

- [x] T110 Avanzar a la casilla siguiente en `src/components/CodeField.jsx` también cuando se escribe el mismo dígito que ya tenía la casilla, para que reescribir un código sobre otro (p. ej. `482999` sobre `482913`) deje el código escrito, y sumar el caso a E24 en `specs/001-portal-access/quickstart.md`, según FR-031 (partial)

## Fase 17: Historia 2, variantes por rol de la activación (Prioridad: P1)

**Objetivo**: que Lectura, y Admin o Finanzas de un afiliado con datos ya cargados, activen su cuenta en dos pasos; y que "Listo" explique qué pasó con los datos para cobrar.

**Prueba independiente**: E12, E21 y E52 a E57.

- [x] T111 [P] [US2] Actualizar las cuentas de `src/features/auth/mocks/auth.mock.js`: `lectura@ocesa.test` pasa a la invitación `lectura`; agregar `finanzas@ocesa.test` (Ocesa, `finance`, invitación `datos-cargados`) y `simultanea@ocesa.test` (Ocesa, `admin`, invitación `datos-simultaneos`, id `simultanea`). Las tres ingresan solo después de activarse (FR-026)
- [x] T112 [P] [US2] Actualizar los enlaces de `src/features/auth/mocks/invitations.mock.js`, con los mismos identificadores que T111: `demo-sin-paso-2` pasa a llamarse `demo-lectura`; agregar `demo-datos-cargados` (`requiresPayoutData: false`) y `demo-datos-simultaneos` (`requiresPayoutData: true`) (FR-026)
- [x] T113 [P] [US2] Simular en `src/features/auth/mocks/payout-data.mock.js` el rechazo `PAYOUT_DATA_EXISTS` (409), sin devolver datos, cuando la sesión es la de `simultanea`, y `NETWORK_ERROR` cuando el navegador no tiene conexión (FR-046, FR-026, D24)
- [x] T114 [P] [US2] Agregar en `src/features/auth/components/ActivationLayout.jsx` la bienvenida de Lectura: "Desde tu panel vas a ver las ventas de estacionamiento de tus eventos y tu comisión." y la lista sin "Facturación y pagos en un solo lugar". La habitual no cambia (FR-044)
- [x] T115 [P] [US2] Reemplazar en `src/features/auth/components/DoneStep.jsx` la tarjeta de pendientes por los casos de la tabla «Qué muestra "Listo"» de `data-model.md` (D23). Guardados: sin cambios. Pendientes: aviso con la primera frase en negrita, "Ir a mi panel" y "Cargar datos ahora", apilados por debajo de 640 px, iguales en los dos países. Ya cargados por otra persona: su aviso y solo "Ir a mi panel". Sin paso 2: solo el texto y el botón, con "Tenés acceso de solo lectura." para Lectura. Separaciones de los nodos `8185:56092` y `8216:1188` (FR-018, FR-019, FR-044 a FR-046)
- [x] T116 [US2] Conectar las variantes en `src/features/auth/pages/ActivationPage.jsx` (FR-011, FR-019, FR-045, FR-046; depende de T113, T114 y T115):
  - Tres pasos solo si `requiresPayoutData` es `true` y el rol es Admin o Finanzas; si no, "1. Contraseña" y "2. Listo", y del paso 1 se pasa directo a "Listo". Quitar el aviso provisional (FR-011, FR-019, D22)
  - Con `PAYOUT_DATA_EXISTS`, pasar a "Listo" con su aviso, sin mostrar un error en el formulario (FR-046)
  - "Cargar datos ahora" vuelve al paso 2 con el formulario vacío, sin el error de un intento anterior y con el foco en el título (FR-045, FR-024)
- [x] T117 [US2] Borrar `src/components/PendingDesignNotice.jsx`, que queda sin uso (aprobado el 2026-12-17; FR-019; depende de T116)

**Punto de control**: ningún enlace vigente muestra un aviso provisional, y las cuatro formas de terminar la activación llegan al panel.

---

## Fase 18: Cierre de las variantes por rol

- [x] T118 Recorrer E8 a E21 y E52 a E57 de `specs/001-portal-access/quickstart.md` en México, y E21, E35 a E38, E52 y E55 con `VITE_COUNTRY=ar`. Comprobar además que Lectura no ve el paso 2 aunque la invitación llegue con `requiresPayoutData: true`
- [x] T119 [P] Revisar las variantes de `src/features/auth/pages/ActivationPage.jsx` en 320, 390, 768, 1024 y 1440 px, solo con teclado, y compararlas con los nodos `8185:56092` y `8216:1188` de Figma (FR-022 a FR-024)
- [x] T120 Ejecutar `npm run lint` y `npm run build` con cada país, revisar las "Puertas de calidad" de `.specify/memory/constitution.md` y actualizar el estado en `specs/001-portal-access/spec.md`, `specs/001-portal-access/plan.md` y `MEMORY.md` (depende de T118 y T119)
