# Plan de implementación: Ingreso al portal y activación de cuenta

**Rama**: `001-portal-access` | **Fecha**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

**Entrada**: `specs/001-portal-access/spec.md` e indicación del usuario: "Solo maquetación con mocks. No maquetar todavía las pantallas pendientes de diseño." Actualizado el mismo día: "Actualizar el plan con la historia 6, solo maquetación con mocks" y "Agregar los datos para cobrar de Argentina (FR-036 a FR-039), solo maquetación con mocks". El 2026-12-17: "Actualizar con las variantes por rol de la activación (FR-018, FR-019 y FR-044 a FR-046), solo maquetación con mocks, conservando el plan actual".

## Resumen

Maquetar el login (4.0) y la activación de cuenta (4.1) con datos simulados, más la base técnica que el repo aún no tiene: rutas, sesión, cliente HTTP y componentes de formulario. Todo vive en una feature, `src/features/auth`, y los datos pasan por una capa `api/` que hoy responde con mocks y después con el backend, sin tocar las pantallas.

**Actualización (historia 6)**: se suma recuperar contraseña, que reemplaza el aviso provisional. También cambian dos partes ya hechas: la regla de contraseña de la activación (FR-013) y el error de credenciales del login (FR-003). No hacen falta dependencias ni carpetas nuevas.

**Actualización (Argentina)**: los pasos 2 y 3 de la activación se adaptan al país de la publicación, definido con `VITE_COUNTRY` (`mx` o `ar`). Es un solo formulario y un solo resumen que cambian campos, textos y validaciones según el país (D18 y D19). No hacen falta dependencias ni carpetas nuevas.

**Actualización (variantes por rol)**: la activación pasa a tener dos o tres pasos según la invitación, y "Listo" cambia según lo que pasó con los datos para cobrar (D22 a D24). Reemplaza el aviso provisional, que impedía activar la cuenta a Lectura y a los afiliados con datos ya cargados. No hacen falta dependencias ni carpetas nuevas.

### Qué se maqueta y qué no

| Parte | En este plan |
|-------|--------------|
| Login, errores y bloqueo | Sí |
| Activación de 3 pasos, con "Completar después" y "Cargar datos ahora" | Sí |
| Activación de 2 pasos: Lectura, y Admin o Finanzas con datos ya cargados (FR-019, FR-044) | Sí |
| Datos para cobrar que otra persona cargó mientras tanto (FR-046) | Sí, simulado; lo detecta el backend |
| Datos para cobrar y resumen de Argentina | Sí |
| Elegir el país en pantalla, o dos países en una misma publicación | **No**: lo define la configuración |
| Enlace vencido, usado o inválido | Sí, con el estilo de la tarjeta "Invitación vencida" |
| Aviso en el login para invitado con cuenta de Seeker | Sí, resuelto con el estilo actual |
| Responsivo | Sí |
| Selector de afiliado y mensaje para quien no tiene ninguno | Sí |
| Menú del encabezado: cambiar de afiliado y cerrar sesión | Sí, sin los enlaces de navegación |
| Recuperar contraseña: email, código, contraseña nueva y confirmación | Sí |
| Emails del código y del aviso de cambio | **No**: los envía el backend |
| Panel (4.2) | Solo un destino provisional con el nombre del afiliado |

Ya no quedan pantallas con aviso provisional.

## Contexto técnico

**Lenguaje/Versión**: JavaScript ES2022+ (`.js`/`.jsx`) con JSDoc; React 19.3; Node 22.22 o superior (la máquina actual usa 26.5)

**Dependencias principales**: instaladas: Vite 8, Tailwind CSS 4. También instaladas el 2026-12-16: `react-router` 8, `@tanstack/react-query` 5, `zustand` 5, `react-hook-form` 7, `@hookform/resolvers` 7, `zod` 4, `axios` 1

**Almacenamiento**: sesión en `localStorage` o `sessionStorage` según "Recordarme"; estado de los mocks en `localStorage`

**Pruebas**: sin test runner; `npm run lint`, `npm run build` y validación manual con [quickstart.md](./quickstart.md)

**Plataforma**: navegadores modernos de escritorio y móvil, desde 320 px

**Tipo de proyecto**: aplicación web, solo frontend (SPA)

**Rendimiento**: cada página se carga por separado; los mocks no entran en el código que descarga el usuario cuando están apagados

**Restricciones**: sin backend; sin guardar contraseñas, códigos, enlaces, RFC, CLABE, CUIT ni CBU / CVU en el navegador (FR-025)

**Configuración**: `VITE_USE_MOCKS`, `VITE_API_URL` y `VITE_COUNTRY`; quedan fijas al compilar, así que hay un build por país

**Alcance**: 4 pantallas con diseño (login, selector de afiliado, activación en sus dos países y recuperar contraseña, con sus estados), el menú de la cuenta y 1 panel provisional

## Verificación de la constitución

*Puerta: debe cumplirse antes de la investigación y revisarse después del diseño.*

| Principio | Antes | Después | Cómo se cumple |
|-----------|-------|---------|----------------|
| I. Stack | ✅ | ✅ | Solo piezas del stack. Se usa el paquete `react-router`, porque `react-router-dom` se eliminó en la versión 8 (ver [research.md](./research.md), D1) |
| II. JavaScript y JSDoc | ✅ | ✅ | Esquemas Zod y `@typedef`; se crea `jsconfig.json` con `@/` |
| III. Solo Tailwind | ✅ | ✅ | Colores y tamaños del diseño como tokens en `src/index.css`; se elimina `App.css` |
| IV. Features aisladas | ✅ | ✅ | Todo en `features/auth`; la sesión, que usarán las demás features, va en `src/lib` |
| V. Estado | ✅ | ✅ | Zustand guarda solo sesión y afiliado elegido; usuario y afiliados vienen de TanStack Query |
| VI. Mocks | ✅ | ✅ | Mocks en la feature, validados con Zod, elegidos con `VITE_USE_MOCKS` |
| VII. UI y rutas | ✅ | ✅ | Estados de carga, error y vacío; rutas privadas, incluida `/elegir-afiliado`, bajo `ProtectedRoute` y `DashboardLayout` |

Sin violaciones. No se crean carpetas globales fuera de las previstas en la constitución.

## Estructura del proyecto

### Documentación

```text
specs/001-portal-access/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── api.md        # Propuesta de endpoints que simulan los mocks
│   └── routes.md     # Rutas y quién puede verlas
├── checklists/requirements.md
└── tasks.md          # Lo crea /speckit-tasks
```

### Código

```text
index.html                        # lang="es" y título
jsconfig.json                     # alias @/
vite.config.js                    # alias @/ y control de VITE_COUNTRY
.env.example                      # VITE_USE_MOCKS, VITE_API_URL, VITE_COUNTRY
src/
├── main.jsx
├── index.css                     # Tailwind, fuente y tokens
├── app/
│   ├── providers.jsx             # QueryClient + router
│   ├── router.jsx
│   ├── pages.js                  # páginas con carga diferida
│   ├── NotFoundPage.jsx
│   ├── ProtectedRoute.jsx
│   ├── CurrentAccountMenu.jsx    # conecta el menú de la cuenta con la sesión
│   └── PanelPlaceholderPage.jsx  # provisional hasta 4.2
├── assets/fonts/                 # Inter variable (woff2) y su licencia
├── components/
│   ├── Button.jsx  TextField.jsx  PasswordField.jsx  SelectField.jsx
│   ├── CheckboxField.jsx  FileField.jsx
│   ├── CodeField.jsx             # casillas para un código numérico
│   ├── Alert.jsx  Logo.jsx  Spinner.jsx
│   └── StatusCard.jsx            # título, texto y acción
├── config/
│   ├── env.js
│   ├── roles.js                  # nombre visible de cada rol
│   ├── legal-links.js            # términos y privacidad, sin dirección todavía
│   ├── tax-regimes.js            # catálogo del SAT
│   └── vat-conditions.js         # condición frente al IVA (Argentina)
├── layouts/
│   ├── CenteredLayout.jsx        # pantallas públicas centradas
│   └── DashboardLayout.jsx       # logo, menú de la cuenta y contenido
├── lib/
│   ├── api-client.js  api-error.js  query-client.js
│   └── session-store.js
└── features/auth/
    ├── api/          auth.api.js  invitations.api.js  payout-data.api.js
    │                 password-recovery.api.js
    ├── components/   AuthCard.jsx  LoginForm.jsx  ActivationLayout.jsx
    │                 ActivationSteps.jsx  PasswordStep.jsx  PayoutDataStep.jsx
    │                 DoneStep.jsx  StepHeading.jsx  InvitationStatus.jsx
    │                 RenewalConfirmation.jsx  PasswordRequirements.jsx
    │                 RecoveryEmailStep.jsx  RecoveryCodeStep.jsx
    │                 RecoveryPasswordStep.jsx  RecoveryDoneStep.jsx
    │                 TextAction.jsx          # acción con aspecto de enlace
    │                 AffiliateList.jsx  AccountMenu.jsx
    │                 profile-name.js         # "Ana · Ocesa" e iniciales
    │                 payout-country.js       # textos y campos del paso 2 y 3 por país
    ├── hooks/        useLogin.js  useLogout.js  useMe.js  useInvitation.js
    │                 useActivateAccount.js  useSavePayoutData.js  useRenewInvitation.js
    │                 useCloseOtherSession.js  useRequestRecoveryCode.js
    │                 useVerifyRecoveryCode.js  useResetPassword.js  useCountdown.js
    ├── mocks/        auth.mock.js  invitations.mock.js  payout-data.mock.js  mock-state.js
    │                 password-recovery.mock.js
    ├── pages/        LoginPage.jsx  ActivationPage.jsx
    │                 ForgotPasswordPage.jsx  # recuperar contraseña: un paso por vez
    │                 SelectAffiliatePage.jsx # selector y caso sin afiliados
    └── schemas/      auth.schema.js  invitation.schema.js  payout-data.schema.js
                      password.schema.js  password-recovery.schema.js
```

**Decisión de estructura**: una sola feature `auth`, porque login y activación comparten sesión, contraseña y afiliados; separarlas obligaría a importar entre features. `App.jsx` y `App.css` dejan de usarse.

## Comportamiento responsivo

| Ancho | Login | Activación |
|-------|-------|------------|
| Menos de 640 px | Tarjeta a todo el ancho con 16 px de margen y 24 px internos | Encabezado azul compacto (logo y bienvenida, sin la lista); campos y botones apilados |
| 640 a 1023 px | Tarjeta de 440 px centrada | Encabezado azul compacto; formulario de hasta 560 px; RFC y régimen (o CUIT y condición frente al IVA) en dos columnas |
| Desde 1024 px | Como el diseño | Dos paneles: azul 44 % y formulario 56 %, como el diseño |

En "Listo" con datos pendientes, los dos botones se apilan por debajo de 640 px, igual que en el paso 2. La activación de dos pasos usa los mismos anchos.

Recuperar contraseña usa la misma tarjeta que el login. A 320 px las seis casillas del código se reparten el ancho disponible.

Los campos usan texto de 16 px por debajo de 640 px para que iOS no amplíe la pantalla al tocarlos.

## Orden de construcción

La primera entrega son los pasos 1 y 2.

1. **Base**: dependencias, alias, tokens, fuente, cliente HTTP, sesión, rutas y componentes de formulario.
2. **Historia 1**: login y entrada al panel provisional.
3. **Historia 2**: activación completa.
4. **Historia 3**: selector de afiliado, mensaje para quien no tiene ninguno y menú del encabezado.
5. **Historia 4**: bloqueo por intentos.
6. **Historia 5**: enlaces vencidos, usados e inválidos.
7. **Cierre**: accesibilidad, revisión en los 5 anchos y comparación con Figma.
8. **Ajustes por el diseño nuevo**: regla de contraseña compartida, textos de la activación, error del login y color de error de los campos.
9. **Historia 6**: recuperar contraseña, y después la misma revisión del cierre sobre lo que cambió.
10. **Argentina**: país en la configuración, datos para cobrar y resumen, y revisión de los dos países.
11. **Variantes por rol**: simulación, pasos según la invitación, bienvenida de Lectura, los cuatro casos de "Listo" y revisión en los dos países.

Hechos los 11 pasos.

## Cambios en lo ya construido

| Qué | Dónde |
|-----|-------|
| Contraseña de 8 caracteres con letras, números, mayúsculas y minúsculas, y sus textos | `invitation.schema.js`, `PasswordStep.jsx` |
| "El email o la contraseña no coinciden." bajo la contraseña, con los dos campos marcados | `LoginForm.jsx` |
| Error de los campos en `#c0392b`, en toda la app | `index.css` y los campos de `src/components/` |
| Ícono de ver la contraseña en azul, tachado mientras está oculta | `PasswordField.jsx` |
| Botón inactivo | `Button.jsx` |
| Cambiar la contraseña levanta el bloqueo | `auth.mock.js` |
| Sin conexión, los pedidos fallan y muestran el error en lugar de quedar cargando | `query-client.js` |
| Descripción y foco en el título de la tarjeta | `AuthCard.jsx` |

### Por Argentina

| Qué | Dónde |
|-----|-------|
| País de la publicación; con un valor distinto de `mx` o `ar`, `npm run dev` y `npm run build` se detienen con un mensaje | `vite.config.js`, `env.js`, `.env.example` |
| Esquemas del formulario y del resumen para cada país | `payout-data.schema.js` |
| El paso 2 toma campos y textos del país; sin la nota sobre Argentina en México (FR-039) | `PayoutDataStep.jsx` |
| El resumen y el aviso de revisión toman los textos del país | `DoneStep.jsx` |
| Resumen simulado con CUIT y CBU / CVU enmascarados | `payout-data.mock.js` |

Los datos que México envía y recibe no cambian.

### Por las variantes por rol

| Qué | Dónde |
|-----|-------|
| Tres pasos solo con `requiresPayoutData` y rol Admin o Finanzas; si no, dos (FR-019). Sin aviso provisional | `ActivationPage.jsx` |
| Bienvenida de Lectura, sin facturación ni pagos, en los dos pasos | `ActivationLayout.jsx` |
| "Listo": resumen, pendientes, ya cargados por otra persona o sin paso 2 | `DoneStep.jsx` |
| "Cargar datos ahora" vuelve al paso 2 vacío, sin el error de un intento anterior (FR-045) | `ActivationPage.jsx` |
| Invitaciones y cuentas para probar cada caso | `invitations.mock.js`, `auth.mock.js` |
| Rechazo cuando el afiliado ya tiene datos para cobrar, y error sin conexión al guardar | `payout-data.mock.js` |
| Se borra el aviso provisional, que queda sin uso | `PendingDesignNotice.jsx` |

No cambian los esquemas: `role` y `requiresPayoutData` ya vienen en la invitación. Con datos guardados, "Listo" se ve igual que hoy.

## Agregados: aprobados por el usuario (2026-12-16)

No están en la spec ni en el diseño, y hacen falta para completar la historia 6.

| # | Agregado | Motivo |
|---|----------|--------|
| A1 | Al terminar la espera, el texto pasa a ser el botón "Reenviar código" | El diseño solo mostraba la cuenta regresiva; el 2026-12-16 se sumó el botón, en gris, al estado de código vencido |
| A2 | Requisito de contraseña sin cumplir: el mismo ícono en gris | El diseño solo muestra los tres cumplidos |
| A3 | Textos mientras se procesa: "Enviando…", "Verificando…", "Guardando…" | Mismo criterio que el login y la activación |

## Agregado de Argentina: aprobado por el usuario (2026-12-16)

El diseño de Argentina no incluye los mensajes de error. Siguen el mismo criterio que los de México.

| # | Agregado | Textos |
|---|----------|--------|
| A4 | Errores del paso 2 en Argentina | "El CUIT tiene 11 dígitos", "Elegí tu condición frente al IVA", "El CBU o CVU tiene 22 dígitos". Razón social y constancia usan los textos que ya existen |

## Aprobado por el usuario (2026-12-16)

- Instalar las 7 dependencias listadas.
- Borrar `src/App.css` y `src/App.jsx`.
- Los agregados A1, A2 y A3 de la historia 6, y A4 de Argentina.

## Aprobado por el usuario (2026-12-17)

- Borrar `src/components/PendingDesignNotice.jsx`, que queda sin uso.
- Lectura nunca ve el paso 2, aunque el backend lo pida por error (D22).

Las variantes por rol no suman agregados: el texto de FR-046, que no está en el diseño, ya quedó en la spec.

## Complejidad

No hay desviaciones que justificar.
