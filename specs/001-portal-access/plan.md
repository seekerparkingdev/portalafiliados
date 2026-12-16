# Plan de implementación: Ingreso al portal y activación de cuenta

**Rama**: `001-portal-access` | **Fecha**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

**Entrada**: `specs/001-portal-access/spec.md` e indicación del usuario: "Solo maquetación con mocks. No maquetar todavía las pantallas pendientes de diseño."

## Resumen

Maquetar el login (4.0) y la activación de cuenta (4.1) con datos simulados, más la base técnica que el repo aún no tiene: rutas, sesión, cliente HTTP y componentes de formulario. Todo vive en una feature, `src/features/auth`, y los datos pasan por una capa `api/` que hoy responde con mocks y después con el backend, sin tocar las pantallas.

### Qué se maqueta y qué no

| Parte | En este plan |
|-------|--------------|
| Login, errores y bloqueo | Sí |
| Activación de 3 pasos, con "Completar después" | Sí |
| Enlace vencido, usado o inválido | Sí, con el estilo de la tarjeta "Invitación vencida" |
| Aviso en el login para invitado con cuenta de Seeker | Sí, resuelto con el estilo actual |
| Responsivo | Sí |
| Selector de afiliado (incluido el caso sin afiliados) | **No**: aviso provisional |
| Recuperar contraseña | **No**: aviso provisional |
| Activación sin paso 2 (FR-019) | **No**: aviso provisional |
| Panel (4.2) | Solo un destino provisional con el nombre del afiliado |

El aviso provisional es un único componente con un texto breve y una salida (volver al ingreso o cerrar sesión). La lógica que decide cuándo mostrar cada pantalla sí queda hecha: al llegar un diseño se reemplaza el aviso.

## Contexto técnico

**Lenguaje/Versión**: JavaScript ES2022+ (`.js`/`.jsx`) con JSDoc; React 19.3; Node 22.22 o superior (la máquina actual usa 26.5)

**Dependencias principales**: instaladas: Vite 8, Tailwind CSS 4. También instaladas el 2026-12-16: `react-router` 8, `@tanstack/react-query` 5, `zustand` 5, `react-hook-form` 7, `@hookform/resolvers` 7, `zod` 4, `axios` 1

**Almacenamiento**: sesión en `localStorage` o `sessionStorage` según "Recordarme"; estado de los mocks en `localStorage`

**Pruebas**: sin test runner; `npm run lint`, `npm run build` y validación manual con [quickstart.md](./quickstart.md)

**Plataforma**: navegadores modernos de escritorio y móvil, desde 320 px

**Tipo de proyecto**: aplicación web, solo frontend (SPA)

**Rendimiento**: cada página se carga por separado; los mocks no entran en el código que descarga el usuario cuando están apagados

**Restricciones**: sin backend; sin guardar contraseñas, enlaces, RFC ni CLABE en el navegador (FR-025)

**Alcance**: 2 pantallas con diseño (login y activación con sus estados), 1 aviso provisional y 1 panel provisional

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
vite.config.js                    # alias @/
.env.example                      # VITE_USE_MOCKS, VITE_API_URL
src/
├── main.jsx
├── index.css                     # Tailwind, fuente y tokens
├── app/
│   ├── providers.jsx             # QueryClient + router
│   ├── router.jsx
│   ├── pages.js                  # páginas con carga diferida
│   ├── NotFoundPage.jsx
│   ├── ProtectedRoute.jsx
│   └── PanelPlaceholderPage.jsx  # provisional hasta 4.2
├── assets/fonts/                 # Inter variable (woff2) y su licencia
├── components/
│   ├── Button.jsx  TextField.jsx  PasswordField.jsx  SelectField.jsx
│   ├── CheckboxField.jsx  FileField.jsx
│   ├── Alert.jsx  Logo.jsx  Spinner.jsx
│   ├── StatusCard.jsx            # título, texto y acción
│   └── PendingDesignNotice.jsx   # aviso provisional
├── config/
│   ├── env.js
│   ├── legal-links.js            # términos y privacidad, sin dirección todavía
│   └── tax-regimes.js            # catálogo del SAT
├── layouts/
│   ├── CenteredLayout.jsx        # pantallas públicas centradas
│   └── DashboardLayout.jsx       # mínimo: logo y contenido
├── lib/
│   ├── api-client.js  api-error.js  query-client.js
│   └── session-store.js
└── features/auth/
    ├── api/          auth.api.js  invitations.api.js  payout-data.api.js
    ├── components/   AuthCard.jsx  LoginForm.jsx  ActivationLayout.jsx
    │                 ActivationSteps.jsx  PasswordStep.jsx  PayoutDataStep.jsx
    │                 DoneStep.jsx  StepHeading.jsx  InvitationStatus.jsx
    │                 RenewalConfirmation.jsx
    ├── hooks/        useLogin.js  useLogout.js  useMe.js  useInvitation.js
    │                 useActivateAccount.js  useSavePayoutData.js  useRenewInvitation.js
    │                 useCloseOtherSession.js
    ├── mocks/        auth.mock.js  invitations.mock.js  payout-data.mock.js  mock-state.js
    ├── pages/        LoginPage.jsx  ActivationPage.jsx
    │                 ForgotPasswordPage.jsx  SelectAffiliatePage.jsx   # provisionales
    └── schemas/      auth.schema.js  invitation.schema.js  payout-data.schema.js
```

**Decisión de estructura**: una sola feature `auth`, porque login y activación comparten sesión, contraseña y afiliados; separarlas obligaría a importar entre features. `App.jsx` y `App.css` dejan de usarse.

## Comportamiento responsivo

| Ancho | Login | Activación |
|-------|-------|------------|
| Menos de 640 px | Tarjeta a todo el ancho con 16 px de margen y 24 px internos | Encabezado azul compacto (logo y bienvenida, sin la lista); campos y botones apilados |
| 640 a 1023 px | Tarjeta de 440 px centrada | Encabezado azul compacto; formulario de hasta 560 px; RFC y régimen en dos columnas |
| Desde 1024 px | Como el diseño | Dos paneles: azul 44 % y formulario 56 %, como el diseño |

Los campos usan texto de 16 px por debajo de 640 px para que iOS no amplíe la pantalla al tocarlos.

## Orden de construcción

La primera entrega son los pasos 1 y 2.

1. **Base**: dependencias, alias, tokens, fuente, cliente HTTP, sesión, rutas y componentes de formulario.
2. **Historia 1**: login y entrada al panel provisional.
3. **Historia 2**: activación completa.
4. **Historia 3**: solo la lógica y el aviso provisional; la pantalla espera el diseño.
5. **Historia 4**: bloqueo por intentos.
6. **Historia 5**: enlaces vencidos, usados e inválidos.
7. **Cierre**: accesibilidad, revisión en los 5 anchos y comparación con Figma.

## Aprobado por el usuario (2026-12-16)

- Instalar las 7 dependencias listadas.
- Borrar `src/App.css` y `src/App.jsx`.

## Complejidad

No hay desviaciones que justificar.
