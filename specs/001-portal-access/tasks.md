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
9. **Novena entrega**: fases 19 a 23 (backend real, 2026-12-21). La 19 y la 20 primero: sin ellas no se ingresa contra el backend.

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

---

## Fase 19: Backend real, base (2026-12-21)

**Objetivo**: que el portal hable con `backoffice-backend` (`/api/admin/v1`) usando sus nombres y formatos (D25 a D30 del plan; contrato en `contracts/api.md`).

**Regla para toda la fase 19 a 23**: mocks, esquemas, hooks y pantallas usan los nombres del backend (`id` numérico, `first_name`, `role: read`, `shares_links`, `reservation_detail`, `tax_condition`, `bank_account`…). Lo que dependía de un pedido al backend (activar con sesión, guardar los datos del paso 2, invitación usada, pedir una invitación nueva) ya está hecho en `feature-portal-afiliados` (2026-12-21, sin publicar): se construye contra `contracts/api.md` y se prueba con mocks y contra el backend local (D29). No se borran `src/components/CodeField.jsx`, `src/features/auth/components/RecoveryCodeStep.jsx` ni `src/features/auth/hooks/useVerifyRecoveryCode.js`: quedan sin usar (aprobado el 2026-12-21). Los mocks devuelven la respuesta completa del backend (`{ status, data, codigo }`, o `{ message, token }` en el login) y fallan con el mismo error que la API real; la capa `api/` aplica `unwrap` y el esquema Zod a las dos fuentes por igual (D31). Se borran cuando la API esté conectada.

T155 y T156 se agregaron después del análisis (2026-12-21): se numeran al final para no renumerar, pero van donde están ubicadas.

- [X] T121 Agregar en `src/lib/api-client.js` la función `unwrap(response)`, que devuelve `response.data.data` de las respuestas `{ status, data, codigo }`; el interceptor de la sesión y el cierre por 401 no cambian (D26, FR-009)
- [X] T122 Extender `ApiError` y `toApiError` en `src/lib/api-error.js` con `codigo` (número o `null`, de `response.data.codigo`), `fieldErrors` (el objeto `{ campo: [mensajes] }` de un 422, o `null`) y `backendMessage` (`data` cuando es texto; nunca se muestra salvo D30). `code` sigue igual para los errores que arman los mocks y las demás features; con la API real vale `String(codigo)` si hay `codigo`, `VALIDATION_ERROR` en un 422 sin `codigo` y `UNKNOWN_ERROR` en el resto (D26, D30)
- [X] T156 Crear `src/mocks/backend-response.js` con `mockResponse(data)` (devuelve `{ status: 'success', data, codigo: null }`) y `mockError(status, data, codigo = null)` (lanza el `ApiError` que daría `toApiError` ante esa respuesta del backend), para que todos los mocks de las fases 20 a 22 respondan como el backend (D31, FR-026; depende de T122)
- [X] T123 [P] Configurar la base y el proxy: `VITE_API_URL` incluye `/api/admin/v1` (documentarlo en `.env.example` con `VITE_API_URL=/api/admin/v1` para desarrollo); agregar `VITE_API_PROXY` (URL del backend local) a `.env.example` y, en `vite.config.js`, `server.proxy` de `/api` a esa URL solo si está definida (D27)
- [X] T124 [P] Pasar `selectedAffiliateId` a número en `src/lib/session-store.js` (JSDoc y `startSession`), descartando al leer un valor guardado que no sea un número entero, para que el caso de E46 siga funcionando (FR-007, D25)

**Punto de control**: `npm run build` pasa y un pedido a `/api/admin/v1/...` en desarrollo llega al backend local por el proxy.

---

## Fase 20: Historias 1 y 3, ingreso, afiliados y sesión del afiliado con el backend (Prioridad: P1)

**Objetivo**: ingresar, elegir afiliado y entrar a él con `POST login`, `GET portal-afiliados/afiliados` y `GET portal-afiliados/{id_afiliado}/me`.

**Prueba independiente**: E1 a E3, E6, E7, E41 a E51 y los escenarios nuevos de suspendidos de `quickstart.md` (T151), con mocks.

- [X] T125 [P] [US1] Reemplazar en `src/features/auth/schemas/auth.schema.js` el usuario con `memberships` por: `loginResponseSchema` (`{ message, token }`), y `affiliateListSchema`, lista de `{ id: número, name: texto, role: 'admin' | 'finance' | 'read', paused: booleano, user: { id: número, first_name: texto o nulo, last_name: texto o nulo, email } }`, con sus `@typedef`. `loginFormSchema` no cambia (FR-007, FR-008, D25)
- [X] T126 [US1] Reescribir `src/features/auth/api/auth.api.js`: `login` hace `POST /login` y devuelve `token` (respuesta sin envoltorio); `logout` hace `GET /destroyToken` con el token en `Authorization`; `getAffiliates` (reemplaza a `getMe`) hace `GET /portal-afiliados/afiliados`, usa `unwrap` y valida con `affiliateListSchema` (FR-001, FR-042, FR-007; depende de T121 y T125)
- [X] T127 [US1] Reescribir `src/features/auth/mocks/auth.mock.js` y `src/mocks/accounts.js` con la forma del backend y sin bloqueo (quitar intentos, `LOGIN_LOCKED` y `bloqueado@seeker.test`): credenciales incorrectas → 401 sin `codigo`; `suspendida@seeker.test` → 403 sin `codigo`; `afiliado-suspendido@seeker.test` → 403 con `codigo` 15001; las demás cuentas devuelven la lista de afiliados con `user` y roles `admin`, `finance` o `read`. Ajustar a la vez los usos de `src/mocks/accounts.js` en Pagos (`src/features/payments/mocks/payments.mock.js`) para que el build pase (FR-003, FR-047, FR-026; FR-004 retirado; depende de T125)
- [X] T128 [US1] Actualizar `src/features/auth/components/LoginForm.jsx`: quitar el estado de bloqueo; 401 → "El email o la contraseña no coinciden." con los dos campos marcados; 403 con `codigo` 15001 → «Tu afiliado está suspendido. Contactá a Seeker para más información.»; otro 403 → «Tu cuenta está suspendida. Si creés que es un error, contactá a Seeker.», los dos bajo el formulario y sin marcar campos (FR-003, FR-047; depende de T122)
- [X] T129 [US1] Adaptar `src/features/auth/hooks/useLogin.js`, `useMe.js` (pasa a pedir `getAffiliates`; mantener el nombre del archivo) y `useLogout.js` a la nueva API, sin lógica de bloqueo (FR-001, FR-007, FR-042; depende de T126)
- [X] T130 [US3] Usar los nombres del backend en el selector y el menú: `src/features/auth/components/AffiliateList.jsx`, `AccountMenu.jsx`, `profile-name.js` ("Ana · Ocesa" con `user.first_name` y `name`; iniciales con `first_name` y `last_name`), `src/features/auth/pages/SelectAffiliatePage.jsx`, `src/app/CurrentAccountMenu.jsx`, `src/app/ProtectedRoute.jsx` (ids numéricos) y `src/config/roles.js` (`read` → "Solo lectura") (FR-008, FR-040, FR-041; depende de T124 y T129)
- [X] T131 [P] [US3] Reescribir `src/features/auth/schemas/affiliate-access.schema.js` con la forma de `me` de `data-model.md`: `user`, `affiliate` (`id`, `name`, `code`, `shares_links`, `paused`, `currency`: `MXN` o `ARS`), `role`, `sections` (`links`, `events`, `payments`, `reservation_detail`), `commission_mode` (`amount`, `amount_and_value` o `none`), `can_choose_origin`, `sees_billing_data`, `affiliates_count`, con su `@typedef` (FR-009, D25)
- [X] T132 [US3] Cambiar `src/features/auth/api/affiliate-access.api.js` a `GET /portal-afiliados/{id_afiliado}/me` con `unwrap`, y `src/features/auth/mocks/affiliate-access.mock.js` y `src/mocks/affiliates.js` a la misma forma; un afiliado sin acceso responde 403 con `codigo` 19028 (FR-009, caso límite "ya no pertenece"; depende de T121 y T131)
- [X] T155 [US3] Pasar a números los ids de los afiliados simulados en `src/mocks/affiliates.js` (p. ej. Ocesa 1, Liverpool 2) y en los mocks que los usan: `src/features/dashboard/mocks/dashboard.mock.js`, `src/features/links/mocks/links.mock.js`, `src/features/events/mocks/events.mock.js`, `src/features/sales/mocks/sales.mock.js`, `src/features/payments/mocks/payments.mock.js`, `src/features/account/mocks/account.mock.js` y `src/mocks/accounts.js`, más las menciones de ids en los `quickstart.md` de 003 a 008. Sin otros cambios (FR-009, D25; depende de T132)
- [X] T133 [US3] Agregar en `src/features/auth/hooks/useAffiliateAccess.js`, con `select`, el campo `country` tomado de `VITE_COUNTRY` (`src/config/env.js`), porque el backend no lo manda (D28, FR-036; depende de T132)
- [X] T134 [US3] Actualizar los usos de la sesión del afiliado a los nombres nuevos, sin otros cambios: `src/app/AffiliateAccessGate.jsx` y los demás de `src/app/`, y los hooks y componentes de `account`, `dashboard`, `events`, `links`, `payments` y `sales` (`affiliateId` → `affiliate.id`, `affiliateName` → `affiliate.name`, `currency` → `affiliate.currency`, `sharesLinks` → `affiliate.shares_links`, `isPaused` → `affiliate.paused`, `sections.sales` → `sections.reservation_detail`, `commissionMode` → `commission_mode`, `canChooseOrigin` → `can_choose_origin`). Buscar cada nombre viejo en `src/` hasta que no quede ninguno (FR-009, D25; depende de T133)

**Punto de control**: con mocks, Ana entra a su panel, `varios@` elige afiliado y cambia desde el menú, y las secciones de las features 003 a 008 se ven igual que antes.

---

## Fase 21: Historia 2, activación con el backend (Prioridad: P1)

**Objetivo**: activar desde `/activar?token=…&email=…` con `afiliados-invitaciones/validar` y `activar`, y guardar los datos para cobrar que falten con `datos-cobro/activacion`.

**Prueba independiente**: E8 a E19, E21, E35 a E38 y E52 a E57 de `quickstart.md`, con los enlaces nuevos de T151.

- [X] T135 [US2] Cambiar la ruta en `src/app/router.jsx` de `/activar/:token` a `/activar`, y leer `token` y `email` con `useSearchParams` en `src/features/auth/pages/ActivationPage.jsx`; sin alguno de los dos, el enlace es inválido. Ninguno de los dos se guarda ni se registra (FR-010, FR-025)
- [X] T136 [P] [US2] Reescribir `src/features/auth/schemas/invitation.schema.js`: invitación con la forma de `validar` (`email`, `first_name`, `last_name`, `phone`, `affiliate` como `{ id, name }`, `role`, `needs_password`, `status`, `expires_at`, `asks_billing_data`, `legal_name`, `tax_id`) y formulario del paso 1 con `password` (8 caracteres o más, letras y números, mayúsculas y minúsculas), `password_confirmation` (igual a `password`) y `accepts_terms` (marcado: "Tenés que aceptar los términos para continuar") (FR-010, FR-012, FR-013)
- [X] T137 [US2] Reescribir `src/features/auth/api/invitations.api.js`: `getInvitation({ token, email })` hace `POST /afiliados-invitaciones/validar` y devuelve el estado `valid` con la invitación, o `expired` (410, `codigo` 19022), `used` (409, `codigo` 19033) o `invalid` (404, `codigo` 19021); `activateAccount` hace `POST /afiliados-invitaciones/activar` con `{ token, email, password, password_confirmation, accepts_terms }` (sin contraseña ni términos si `needs_password` es `false`) y devuelve la invitación con `token` (o `null`); `renewInvitation({ token, email })` hace `POST /afiliados-invitaciones/renovar` (429 con `codigo` 19018 si se pidió hace menos de 10 minutos) (FR-010, FR-012, FR-020, FR-021, D29; depende de T121 y T136)
- [X] T138 [US2] Reescribir `src/features/auth/mocks/invitations.mock.js` con la forma del backend y enlaces por `token` y `email`: `demo-vigente`, `demo-con-contrasena` (reemplaza a `demo-con-cuenta`: `needs_password: false`, email `cuenta@seeker.test`), `demo-lectura` (`role: read`), `demo-datos-cargados` (`asks_billing_data: false`), `demo-datos-parciales` (Admin; el afiliado ya tiene régimen o condición), `demo-datos-simultaneos`, `demo-vencido` (410), `demo-usado` (409), `demo-vence-al-continuar`, `demo-sin-conexion` y cualquier otro (404). `legal_name` y `tax_id` de México o Argentina según `VITE_COUNTRY`. Activar devuelve `token` salvo con `needs_password: false`. Pedir una invitación nueva dos veces seguidas responde 429 con `codigo` 19018 (FR-026, FR-021; depende de T136)
- [X] T139 [US2] Adaptar `src/features/auth/hooks/useInvitation.js`, `useActivateAccount.js`, `useRenewInvitation.js` y `useCloseOtherSession.js` a `token` y `email` (la comparación con la sesión usa el email del enlace y de la invitación); al activar con `token`, iniciar la sesión con él y elegir `affiliate.id`; con `token: null`, ir al ingreso (FR-010, FR-021, FR-047, caso límite de otra sesión; depende de T137)
- [X] T140 [US2] Actualizar `src/features/auth/components/PasswordStep.jsx` a los campos `password_confirmation` y `accepts_terms`, y mostrar los errores por campo de un 422 del backend (`fieldErrors`) con los textos del portal (FR-012, FR-013, FR-024; depende de T136)
- [X] T141 [US2] Conectar en `src/features/auth/pages/ActivationPage.jsx` los pasos con la invitación nueva: tres pasos solo con `asks_billing_data` y rol `admin` o `finance` (con `read`, siempre dos); con `needs_password: false`, activar sin pedir nada y llevar a `/ingresar` con el email cargado y el aviso "Ya tenés cuenta de Seeker. Ingresá para acceder a <affiliate>", en `src/features/auth/pages/LoginPage.jsx` (FR-011, FR-019, FR-020, FR-044; depende de T139 y T140)
- [X] T142 [P] [US2] Pasar los catálogos y el formulario del paso 2 a los del backend: `src/config/tax-regimes.js` con 601, 603, 605, 606, 612, 616, 621, 625 y 626 (nombres del backend), `src/config/vat-conditions.js` con `registered` (Responsable inscripto), `monotax` (Monotributo), `exempt` (Exento) y `final_consumer` (Consumidor final), `src/utils/payout-data.schema.js` con `tax_condition`, `bank_account` (quitar espacios y guiones; 18 dígitos en México, 22 en Argentina) y `tax_certificate` (PDF de hasta 10 MB), sin razón social ni RFC/CUIT, y `src/config/payout-country.js`. Corregir lo mínimo en `src/features/payments/` y `src/features/account/utils/account-format.js` para que el build pase (FR-014, FR-037, D25)
- [X] T143 [US2] Actualizar `src/features/auth/components/PayoutDataStep.jsx`: razón social y RFC (o CUIT) desde `legal_name` y `tax_id` de la invitación, como texto sin campo; al abrirse, pide `GET datos-cobro` y muestra lo ya cargado como texto sin campo (A5: régimen o condición con su nombre de `tax_conditions`, CLABE/CBU como llega, constancia "cargada"), con los estados de carga y de error con "Reintentar"; pide solo los campos de T142 que faltan, todos obligatorios; el error del backend en `bank_account` ("La CLABE no es válida" / "El CBU no es válido") bajo ese campo (FR-014, FR-016, FR-037, FR-039; depende de T142)
- [X] T144 [US2] Reescribir `src/features/auth/api/payout-data.api.js` con `getPayoutData(affiliateId)` (`GET /portal-afiliados/{id_afiliado}/datos-cobro`) y `savePayoutData` (`POST /portal-afiliados/{id_afiliado}/datos-cobro/activacion`, multipart con los campos que faltan) con `unwrap`, y `src/features/auth/mocks/payout-data.mock.js` con la respuesta de `datos-cobro` (con `demo-datos-parciales`, régimen o condición ya cargado) (`legal_name`, `tax_id`, `tax_condition`, `tax_conditions`, `bank_account` enmascarada, `tax_certificate`, `pending_bank_change`); con `simultanea@ocesa.test` responde 409 con `codigo` 19034. Lo usan el paso 2 y "Cargar datos ahora", sin confirmación por email (FR-045, FR-046, D29; depende de T121 y T142)
- [X] T145 [US2] Armar el resumen de `src/features/auth/components/DoneStep.jsx` desde esa respuesta: razón social; RFC enmascarado como `OCE••••••••3` o CUIT como `30-••••••••-7`, enmascarados en pantalla; régimen o condición con su nombre de `tax_conditions`; `bank_account` tal como llega; y el nombre del archivo elegido, o "cargada" si ya estaba cargada (A5). El 409 lleva al caso "Ya cargados por otra persona" (FR-017, FR-038, FR-046, FR-025; depende de T144)

- [X] T157 [US2] Pedir una invitación nueva antes de tiempo: en `src/features/auth/pages/ActivationPage.jsx`, un 429 de `renovar` muestra «Ya te mandamos una invitación hace menos de 10 minutos. Revisá tu email o probá de nuevo en un rato.» (`codigo` 19018) o «Hiciste muchos pedidos seguidos. Probá de nuevo en un minuto.» (sin `codigo`) en lugar de la confirmación, y deshabilita "Pedir nueva invitación" y "Pedí uno nuevo." de `InvitationStatus.jsx` y `PasswordStep.jsx` durante 10 minutos o un minuto desde la respuesta; el mock responde 429 al segundo pedido. Actualizar E15 de `quickstart.md` (FR-021; agregada el 2026-12-21 después de T151)

- [X] T158 [US2] En el paso 2, mostrar la razón social y el RFC (o CUIT) siempre como campos deshabilitados (vacíos si faltan), y los datos ya cargados (régimen o condición con su nombre, CLABE o CBU enmascarada, constancia "cargada") como campos deshabilitados en su lugar del formulario, en lugar de la caja de texto: `src/components/PayoutDataFields.jsx` (valores ya cargados por campo) y `src/features/auth/components/PayoutDataStep.jsx`. Actualizar E64 de `quickstart.md` (FR-014, FR-037, A5; agregada el 2026-12-21)
- [X] T159 [US2] Si falta la razón social o el RFC (o CUIT), el paso 2 no muestra esos dos campos y en su lugar muestra el aviso «Tus datos fiscales serán completados por Seeker antes de tu primera liquidación»; el resto se pide igual. Invitación simulada `demo-sin-datos-fiscales` (cuenta 14, `sinfiscales@ocesa.test`) en `src/features/auth/mocks/invitations.mock.js`, `payout-data.mock.js` y `src/mocks/accounts.js`; `src/components/PayoutDataFields.jsx`; E67 en `quickstart.md` (FR-014, A5; documento funcional, 2026-12-21)

**Punto de control**: con mocks, todas las invitaciones de la tabla de `quickstart.md` terminan como dice su escenario, en los dos países.

---

## Fase 22: Historia 6, recuperar la contraseña con link (Prioridad: P2)

**Objetivo**: pedir un link por email, abrirlo en `/restablecer-contrasena?token=…&email=…` y crear la contraseña nueva.

**Prueba independiente**: los escenarios de recuperación de `quickstart.md` reescritos en T151.

- [X] T146 [P] [US6] Actualizar `src/features/auth/schemas/password-recovery.schema.js`: pedido `{ email }` y formulario `{ password, password_confirmation }` con la regla de FR-013. Mantener lo que importan los archivos que quedan sin usar (`RecoveryCodeStep.jsx`, `useVerifyRecoveryCode.js`) (FR-029, FR-034)
- [X] T147 [US6] Reescribir `src/features/auth/api/password-recovery.api.js`: `requestRecoveryLink({ email })` → `POST /usuarios/forgot-password` con `origin: "portal"`; `verifyResetLink({ email, token })` → `POST /usuarios/verify-reset-token`; `resetPassword({ email, token, password, password_confirmation })` → `POST /usuarios/reset-password`. En un 422 con texto: si la operación es `resetPassword` y el texto dice que es igual a la actual → `code` `PASSWORD_SAME` (D30); si no → `RESET_LINK_INVALID`. Mantener sin cambios la exportación que usa `useVerifyRecoveryCode.js` (FR-030 a FR-034; depende de T121 y T122)
- [X] T148 [US6] Reescribir `src/features/auth/mocks/password-recovery.mock.js` con las respuestas del backend: pedir el link responde 200 siempre (con `sinconexion@seeker.test`, error de conexión); token `demo-reset` válido para cualquier email con cuenta; `demo-reset-vencido` y cualquier otro → 422; guardar `Seeker2026demo` (la actual) → 422 de contraseña igual; pedir otro link invalida `demo-reset` hasta recargar (FR-026, FR-032; depende de T147)
- [X] T149 [US6] Hooks: renombrar `src/features/auth/hooks/useRequestRecoveryCode.js` a `useRequestRecoveryLink.js` (cambia de nombre, no se borra código) con `requestRecoveryLink`; crear `useVerifyResetLink.js` (consulta al abrir el link, sin reintentos automáticos); adaptar `useResetPassword.js` a `{ email, token, password, password_confirmation }` (FR-030, FR-031, FR-034; depende de T147)
- [X] T150 [US6] Pantallas: en `src/features/auth/pages/ForgotPasswordPage.jsx` y `RecoveryEmailStep.jsx`, botón "Enviarme el link"; crear `src/features/auth/components/RecoveryCheckEmailStep.jsx` con "Revisá tu email", el email escrito, la indicación de abrir el link (válido 60 minutos), "Reenviar link en 0:45" con `useCountdown.js`, el botón "Reenviar link" al terminar, "Te enviamos un link nuevo.", "Usar otro email" (sin acortar la espera con el mismo email) y "¿No te llegó? Revisá tu bandeja de spam"; crear `src/features/auth/pages/ResetPasswordPage.jsx` en `/restablecer-contrasena` (pública, con sesión va a `/panel`), registrada en `src/app/pages.js` y `src/app/router.jsx`, que lee `token` y `email` de la dirección sin guardarlos, muestra "Verificando…" mientras comprueba el link, y si no sirve «Este link no es válido o venció. Pedí uno nuevo.» con la acción que lleva a `/recuperar-contrasena`; si falla la conexión, «No pudimos conectarnos. Probá de nuevo.» con "Reintentar"; si sirve, `RecoveryPasswordStep.jsx` sin el aviso de cierre de sesiones, con «La contraseña nueva tiene que ser distinta de la actual.» ante `PASSWORD_SAME` y el mensaje del link ante `RESET_LINK_INVALID` al guardar; después `RecoveryDoneStep.jsx` (FR-029 a FR-035, FR-025, FR-024; depende de T149)

**Punto de control**: con mocks, Ana recupera su contraseña con `demo-reset`, y `demo-reset-vencido` muestra el mensaje con la acción para pedir otro.

---

## Fase 23: Cierre del backend real

- [X] T151 Actualizar `specs/001-portal-access/quickstart.md`: tabla de cuentas (sin `bloqueado@`, con `suspendida@` y `afiliado-suspendido@`), enlaces de activación con `?token=…&email=…` (`demo-con-contrasena` en lugar de `demo-con-cuenta`), links de recuperación `demo-reset` y `demo-reset-vencido`; quitar E4, E5, E20, E24, E25, E29, E30 y E34; reescribir E14, E22, E23, E26 a E28 y E31 a E33 para el link; sumar escenarios de cuenta y afiliado suspendidos (FR-047), contraseña igual a la actual (FR-034), link comprobado al abrir (FR-031) y vencimiento de la sesión (FR-005); y una sección "Contra el backend local" con `VITE_USE_MOCKS=false` y `VITE_API_PROXY`
- [X] T152 Recorrer `quickstart.md` completo con mocks en México y con `VITE_COUNTRY=ar`, solo con teclado y en 320, 390, 768, 1024 y 1440 px las pantallas nuevas o cambiadas, y recorrer con `panel@seeker.test` las secciones de las features 003 a 008 para confirmar que el cambio de nombres de T134 no rompió nada (FR-022 a FR-024; depende de T151)
- [X] T153 Probar contra el backend local (`VITE_USE_MOCKS=false`): ingreso correcto e incorrecto, lista de afiliados, `me`, una invitación real con `validar`, y pedir, abrir y usar un link de recuperación. Anotar en `contracts/api.md` lo que no coincida y qué pedidos al backend siguen sin implementar (D29; depende de T152)
- [X] T154 Ejecutar `npm run lint` y `npm run build` con cada país, revisar las "Puertas de calidad" de `.specify/memory/constitution.md` y actualizar el estado en `specs/001-portal-access/spec.md`, `specs/001-portal-access/plan.md` y `MEMORY.md` (depende de T153)

**Dependencias de las fases 19 a 23**: la fase 19 va primero (T156 después de T122). T155 va después de T132 y antes de T134. Después, la fase 20 (T125 a T134) antes que la 21, porque la activación inicia la sesión y lleva al ingreso. La fase 22 solo depende de la 19 y puede ir en paralelo con la 20 y la 21. La fase 23, al final. En paralelo: T123 y T124; T125 y T131; T136, T142 y T146.
