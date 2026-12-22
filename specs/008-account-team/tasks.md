# Tareas: Cuenta y equipo

**Entrada**: documentos de `specs/008-account-team/`

**Requisitos previos**: [plan.md](./plan.md), [spec.md](./spec.md), [research.md](./research.md), [data-model.md](./data-model.md), [contracts/](./contracts/), [quickstart.md](./quickstart.md)

**Pruebas**: no hay tareas de pruebas automáticas, porque la spec no las pide y el proyecto no tiene test runner. Cada fase se valida con los escenarios 1 a 12 de `quickstart.md` y los afiliados simulados de su tabla.

## Formato: `[ID] [P?] [Historia?] Descripción`

- **[P]**: se puede hacer en paralelo (archivos distintos, sin depender de tareas sin terminar de su fase)
- **[US1] a [US5]**: historia de usuario de la spec
- **A1 a A15**: agregados del plan, aprobados por el usuario el 2026-12-21
- **D1 a D14**: decisiones de `research.md`

**Reglas para todas las tareas**: textos exactos de la spec, el diseño o los agregados; estilos solo con clases de Tailwind y tokens (un valor arbitrario lleva un comentario que lo justifica); imports con `@/`; `features/account` no importa nada de otra feature; contratos con JSDoc; comentarios en español; ningún dato falso en `.jsx`; nunca porcentajes, bases ni forma de cálculo de la comisión; CLABE, CBU / CVU, RFC y CUIT completos nunca se guardan en el navegador ni se escriben en la consola; los roles en la tabla se llaman "Admin", "Finanzas" y "Lectura" (diseño).

---

## Fase 1: Preparación

**Objetivo**: lo que comparten Pagos y Cuenta está en `src/`, la sesión simulada se puede leer y los afiliados simulados conocen los casos nuevos, sin cambiar nada de lo que se ve.

- [X] T001 [P] Crear `src/mocks/payout-accounts.js` con la cuenta de cobro simulada que hoy vive en `src/features/payments/mocks/payments.mock.js`: `buildMockPayoutAccount(affiliate)` (la lógica actual de `buildAccount`: `pending` con `payoutDataPending`, `on_hold` con `accountOnHold` y `lastDigits` '7310', si no `active` con '4821', o lo guardado) y `saveMockPayoutAccount(affiliateId, { status, lastDigits, holdUntil })` en memoria por afiliado; `payments.mock.js` pasa a usarlas en `getPayoutAccount`, `updatePayoutAccount` y `savePayoutData` y deja de guardar `account` en su estado. Nunca guarda ni registra la cuenta completa (D6)
- [X] T002 [P] En `src/mocks/accounts.js`, exportar `getMockSessionUser()` que devuelve `{ id, name, email }` de la persona de la sesión (o `undefined`), con la misma búsqueda por token que `getMockSessionRole` (D14)
- [X] T003 En `src/mocks/affiliates.js`: documentar en `MockBehavior` `team` (`design` | `all_states` | `large`; sin él, `design`), `teamLastAdminConflict`, `teamFails`, `companyFails` y `notificationsFail`; agregar los afiliados nuevos del quickstart: "Equipo completo" (`team: 'all_states'`), "Equipo grande" (`team: 'large'`), "Último Admin" (`teamLastAdminConflict: true`), "Falla Cuenta" (`companyFails: true`, `teamFails: true`) y "Falla al guardar avisos" (`notificationsFail: true`); "Sin conexión" no cambia; sumar la spec 008 al comentario de cabecera. Va después de T001 (A14, FR-031)
- [X] T004 [P] En `src/app/AffiliateAccessGate.jsx`, sumar al contexto de `Outlet` `role` (`'admin' | 'finance' | 'viewer'`) de la membresía del afiliado elegido en `useMe()`; las secciones que ya existen no cambian (D2)
- [X] T005 [P] En `src/features/payments/pages/PayoutDataPage.jsx`, leer `location.state?.returnTo` (solo `'/cuenta'`; cualquier otro valor o ninguno, `'/pagos'`) y usarlo al guardar (con `state: { payoutDataSaved: true }`), en "Cancelar" y en el `Navigate` de cuando no corresponde mostrarla; desde Pagos todo sigue igual. Además, `src/features/payments/hooks/useSavePayoutData.js` y `useUpdateBankAccount.js` invalidan también `['company', affiliateId]`, nombrando la clave sin importar `account` (como `affiliate-access`), para que Cuenta y equipo no muestre datos viejos (D5, FR-010, FR-011)

**Punto de control**: `npm run lint` y `npm run build` pasan; Pagos muestra y cambia la cuenta igual (Liverpool, "Cuenta en espera", "Datos para cobrar pendientes"); completar datos desde Pagos vuelve a `/pagos`.

---

## Fase 2: Base común

**Objetivo**: esquemas, mocks, API, consultas, ruta, sección y página con sus tarjetas.

**⚠️ Ninguna historia puede empezar hasta terminar esta fase.**

- [X] T006 [P] Crear `src/features/account/schemas/account.schema.js` con Zod y `@typedef` según `data-model.md`: `Company` (`legalName`, `taxId`, `taxRegime` y `taxCertificateName` texto o null, `account` con la forma de `PayoutAccount` de Pagos: `status` `pending` | `active` | `awaiting_confirmation` | `on_hold`, `kind` `clabe` | `cbu`, `lastDigits` 4 dígitos o null "null con `pending`", `holdUntil` fecha y hora ISO o null) con `superRefine` "con `pending`, `legalName`, `taxId`, `taxRegime` y `taxCertificateName` son null; con otro estado, ninguno es null"; `TeamMember` (`id`, `name`, `email` email, `role` `admin` | `finance` | `viewer`, `status` `active` | `invitation_pending` | `invitation_expired` | `deactivated`, `isCurrentUser`); `Team` (`items`) con `superRefine` "ids únicos", "emails únicos sin distinguir mayúsculas" y "`isCurrentUser` en una sola fila, siempre `active`"; `NotificationPreferences` (`weeklySummary`, `paymentAlerts`, `expiringLinks` booleanos); `inviteFormSchema` (`name` obligatorio "1 a 80 caracteres, sin espacios en los extremos" con "Escribí el nombre."; `email` "con formato de email, en minúsculas" con "Escribí un email válido."; `role` obligatorio con "Elegí un rol."). Sin campos de porcentaje, base ni cuenta completa (D4, FR-007, FR-024)
- [X] T007 [P] Crear `src/features/account/utils/account-format.js`: `ROLE_LABELS` del equipo ("Admin", "Finanzas", "Lectura"), `MEMBER_STATUS_LABELS` ("Activo", "Invitación pendiente", "Invitación vencida", "Desactivado"), `getTaxRegimeName(code, country)` con `TAX_REGIMES` o `VAT_CONDITIONS` de `src/config` (un código desconocido se devuelve tal cual), `getCompanyRows(company, country)` con las filas de FR-006 (México: Razón social, RFC, Régimen fiscal, Cuenta de cobro "CLABE terminada en <4>", Constancia fiscal; Argentina: Razón social, CUIT, Condición frente al IVA, Cuenta de cobro "CBU / CVU terminado en <4>", Constancia de ARCA) y `formatHoldUntil` ("19 dic, 14:00") en la zona horaria del país (`TIME_ZONES`) (A5, FR-006, FR-025)
- [X] T008 Crear `src/features/account/mocks/account.mock.js` según `contracts/api.md` y D14: `getCompany` (Liverpool y el resto como el diseño: `[RAZÓN SOCIAL <AFILIADO>]`, `[RFC]` o `[CUIT]`, el régimen 601 en México o `registered` en Argentina, `constancia_2026.pdf`; los campos fiscales en null con la cuenta `pending`; la cuenta de `buildMockPayoutAccount`; `SECTION_DISABLED` sin `sections.payments`); `getTeam` (por afiliado, guardado en memoria al primer pedido: la fila de la persona de la sesión con `getMockSessionUser()` y `isCurrentUser`, más según `behavior.team`: `design` como el diseño, Juan Pérez Finanzas activo y Lucía Ruiz Lectura con invitación pendiente, con emails del dominio del afiliado; `all_states` suma una invitación vencida y una persona desactivada; `large` llega a 40 personas con nombres y emails largos), ordenado como D8 (FR-014: primero quien usa el portal; después activos, pendientes, vencidos y desactivados; cada grupo por nombre); `inviteMember` (`USER_EXISTS` si el email ya está, sin distinguir mayúsculas; agrega con `invitation_pending`), `resendInvitation` (solo pendientes o vencidas; pasa a `invitation_pending`), `changeMemberRole` y `removeMember` (solo activas que no son la persona de la sesión; `ROLE_LAST_ADMIN` si quedarían sin Admin activo o con `teamLastAdminConflict` al tocar a un Admin; `removeMember` deja `deactivated`); `getNotificationPreferences` y `updateNotificationPreference` (por persona y afiliado, empezando como el diseño: `true`, `true`, `false`; `NETWORK_ERROR` al guardar con `notificationsFail`); `FORBIDDEN_ROLE` en el equipo y sus cambios para Finanzas y Lectura, y en nada de los avisos; `AFFILIATE_FORBIDDEN` si no pertenece; `NETWORK_ERROR` sin conexión, con `companyFails` (empresa) o `teamFails` (equipo); valida cada respuesta con `parseExact` y usa `simulateLatency`. Va después de T001 a T003 y T006 (FR-014, FR-031)
- [X] T009 Crear `src/features/account/api/account.api.js` con `getCompany`, `getTeam`, `inviteMember`, `resendInvitation`, `changeMemberRole`, `removeMember`, `getNotificationPreferences` y `updateNotificationPreference`, con las rutas de `contracts/api.md`, alternando mocks (importados dentro de `if (import.meta.env.VITE_USE_MOCKS === 'true')`) y `apiClient`, y validando las respuestas con los esquemas de T006. Va después de T008 (D3, D7, D9)
- [X] T010 Crear en `src/features/account/hooks/` `useCompany.js` (`['company', affiliateId]`, solo con `isEnabled`; con `SECTION_DISABLED` invalida `['affiliate-access', affiliateId]` nombrando la clave, sin importar `auth`), `useTeam.js` (`['team', affiliateId]`, solo con `isEnabled`) y `useNotificationPreferences.js` (`['notification-preferences', affiliateId]`). Va después de T009 (D3, FR-005)
- [X] T011 En `src/app/sections.js`, sumar `{ path: '/cuenta', label: 'Cuenta', mobileLabel: 'Cuenta', isInBottomNav: false, isEnabled: () => true }` después de Pagos; en `src/app/pages.js` y `src/app/router.jsx`, `/cuenta` muestra `AccountPage` con `React.lazy`, dentro de `AffiliateAccessGate` (D1, contracts/routes.md, FR-001)
- [X] T012 Crear `src/features/account/pages/AccountPage.jsx` con el título "Cuenta y equipo" y la grilla de "Ubicación" del plan (dos columnas 2/3 y 1/3 desde 1024 px, una columna debajo), con un lugar para cada tarjeta según el rol y `sections.payments` (tabla "Qué se muestra"); cada tarjeta con su carga y su error "No pudimos cargar … ", "Revisá tu conexión y probá de nuevo." y "Reintentar" sin tapar a las demás (A11). Al cambiar de afiliado, la página se vuelve a crear con `key={affiliateId}`, como Pagos. Va después de T010 y T011 (FR-004, FR-023)

**Punto de control**: `/cuenta` con Liverpool muestra el título y las tarjetas cargando; "Falla Cuenta" muestra los errores por tarjeta; "Cuenta" aparece en el encabezado después de "Pagos" y no en la barra inferior.

---

## Fase 3: Historia 1 - Ver los datos de la empresa y de cobro (P1) 🎯 Primera entrega

**Objetivo**: "Datos de la empresa y cobro" con la espera de 24 h y el acceso desde el celular.

**Prueba independiente**: escenario 1 y 7 del quickstart.

- [X] T013 [US1] Crear `src/features/account/components/CompanyCard.jsx`: "Datos de la empresa y cobro" con las filas de `getCompanyRows` (etiqueta a la izquierda, valor en negrita que pasa de línea, como el diseño); con `awaiting_confirmation` u `on_hold` y `holdUntil`, el aviso de A3; con `pending`, el aviso de A2 sin los datos; deja lugar para las acciones de Admin y Finanzas (US2). Va después de T007 (A2, A3, FR-006, FR-007, FR-010)
- [X] T014 [US1] En `AccountPage.jsx`, mostrar `CompanyCard` con `useCompany` solo con `sections.payments` (FR-005). Va después de T013
- [X] T015 [P] [US1] En `src/features/auth/components/AccountMenu.jsx`, aceptar `accountLink` opcional (`{ to, label }`) y mostrarlo debajo del perfil, solo debajo de 768 px (`md:hidden`), como enlace con área táctil de 44 px que cierra el menú; en `src/app/CurrentAccountMenu.jsx`, pasar `{ to: '/cuenta', label: 'Cuenta y equipo' }` (A1, D13, FR-001)

**Punto de control**: escenario 1 con Liverpool, Argentina, "Cuenta en espera" y "Datos para cobrar pendientes"; "Secciones apagadas" sin la tarjeta; en el celular, "Cuenta y equipo" en el menú. Medir la velocidad (SC-001).

---

## Fase 4: Historia 2 - Completar los datos para cobrar (P1)

**Objetivo**: "Completar datos para cobrar" que vuelve a Cuenta y equipo y "Editar datos" con el aviso.

**Prueba independiente**: escenario 2 del quickstart.

- [X] T016 [US2] En `CompanyCard.jsx`, solo para Admin y Finanzas: con `pending`, "Completar datos para cobrar" como enlace a `/pagos/datos-para-cobrar` con `state: { returnTo: '/cuenta' }`; con los datos cargados, "Editar datos" (botón secundario, como el diseño) y la nota "Cambiar la CLABE o el CBU pide confirmar por email y bloquea pagos por 24 h."; al pulsar "Editar datos", "Estamos construyendo esta opción." debajo, en una región `aria-live="polite"`, sin pedir nada (A2, A4, D5, D12, FR-002, FR-008, FR-011)
- [X] T017 [US2] En `AccountPage.jsx`, mostrar en `CompanyCard` el aviso "Guardamos tus datos. Finanzas revisa tu constancia antes de tu primer pago." al volver con `location.state.payoutDataSaved` (A2, FR-011)

**Punto de control**: escenario 2 completo; con Lectura, sin "Editar datos" ni "Completar datos para cobrar".

---

## Fase 5: Historia 3 - Ver el equipo e invitar personas (P2)

**Objetivo**: tabla y tarjetas del equipo, invitar y reenviar.

**Prueba independiente**: escenario 3 del quickstart.

- [X] T018 [P] [US3] Crear `src/features/account/components/MemberStatusLabel.jsx`: etiqueta con el texto de `MEMBER_STATUS_LABELS` y su color: Activo como el diseño (éxito), Invitación pendiente como el diseño (advertencia), Invitación vencida (error) y Desactivado (gris), con los colores de estado que ya usan Eventos, Ventas y Pagos (A10, FR-013)
- [X] T019 [P] [US3] Crear `src/features/account/components/TeamTable.jsx` (desde 768 px: Nombre, Email, Rol, Estado y la columna de acciones sin título visible, con "(vos)" junto al nombre de la persona de la sesión, como el diseño) y `src/features/account/components/TeamCards.jsx` (debajo de 768 px: una tarjeta por persona con nombre y estado; email; rol; acciones a todo el ancho), los dos con nombres y emails que pasan de línea y un lugar para las acciones de cada fila (A13, FR-013, FR-026)
- [X] T020 [P] [US3] Crear en `src/features/account/hooks/` `useInviteMember.js` y `useResendInvitation.js` (`useMutation` con `gcTime: 0`; al terminar bien invalidan `['team', affiliateId]`; con `FORBIDDEN_ROLE` invalidan `['me']`, nombrando la clave sin importar `auth`; con `NOT_FOUND` recargan el equipo) (D7, FR-022)
- [X] T021 [US3] Crear `src/features/account/components/InviteForm.jsx` con React Hook Form y `inviteFormSchema`: "Nombre", "Email" y "Rol" (`SelectField` con "Elegí un rol" y Admin, Finanzas, Lectura), "Enviar invitación" ("Enviando…", sin poder enviar otra vez) y "Cancelar"; el foco va a "Nombre" al abrir; con `USER_EXISTS`, "Ese usuario ya tiene acceso a este afiliado." como error del email; los errores de conexión y permiso de A11. Va después de T020 (A6, A11, FR-015, FR-016, FR-021)
- [X] T022 [US3] Crear `src/features/account/components/MemberActions.jsx` con "Reenviar" para `invitation_pending` e `invitation_expired` ("Reenviando…"; para lectores de pantalla, "Reenviar la invitación a <nombre>"); sin acciones para `isCurrentUser` y `deactivated`; deja lugar para el rol y "Quitar" (US4). Va después de T020 (A7, FR-017, FR-027)
- [X] T023 [US3] Crear `src/features/account/components/TeamCard.jsx`: "Usuarios de tu equipo", "+ Invitar usuario" (abre `InviteForm` en la misma tarjeta, debajo del título; al cerrar, el foco vuelve al botón), "Solo el rol Admin puede invitar o quitar usuarios.", la región `aria-live` de mensajes de A15 ("Le enviamos la invitación a <email>. Vence en 7 días.", "Le reenviamos la invitación a <email>."), `TeamTable` y `TeamCards` con `MemberActions`, y la nota de roles del diseño; en `AccountPage.jsx`, mostrarla con `useTeam` solo con `role === 'admin'`. Va después de T018, T019, T021 y T022 (A6, A7, A15, FR-002, FR-013 a FR-017)

**Punto de control**: escenario 3 completo con Liverpool, "Equipo completo" y "Equipo grande"; con Finanzas y Lectura, sin equipo y sin pedirlo en la pestaña de red.

---

## Fase 6: Historia 4 - Cambiar el rol o quitar el acceso (P2)

**Objetivo**: cambiar el rol y quitar, con la regla del último Admin.

**Prueba independiente**: escenario 4 del quickstart.

- [X] T024 [P] [US4] Crear en `src/features/account/hooks/` `useChangeMemberRole.js` y `useRemoveMember.js` (`useMutation` con `gcTime: 0`; al terminar bien invalidan `['team', affiliateId]`; con `ROLE_LAST_ADMIN` o `NOT_FOUND` también; con `FORBIDDEN_ROLE` invalidan `['me']`) (D7, FR-020, FR-022)
- [X] T025 [US4] En `MemberActions.jsx`, para las personas activas que no son `isCurrentUser`: un `<select>` de rol con `aria-label` "Rol de <nombre>" que guarda al elegir y, si falla, vuelve al rol anterior; y "Quitar" ("Quitar el acceso de <nombre>" para lectores de pantalla), que muestra en la misma fila "¿Quitar el acceso de <nombre>?", "Sí, quitar" ("Quitando…") y "Cancelar", con el foco en "Cancelar" al abrir y de vuelta en "Quitar" al cancelar; mensajes de A8 y A9 en la región de A15; "Tiene que quedar al menos un Admin en el equipo." con `ROLE_LAST_ADMIN`; errores de A11. En `TeamTable.jsx` el selector va en la columna Rol y "Quitar" en la de acciones, como el diseño. Va después de T024 (A8, A9, A11, FR-018 a FR-022, FR-027)

**Punto de control**: escenario 4 completo con Liverpool y "Último Admin"; la propia fila y las desactivadas sin acciones.

---

## Fase 7: Historia 5 - Elegir qué avisos recibe por email (P3)

**Objetivo**: "Notificaciones" con sus tres interruptores.

**Prueba independiente**: escenario 5 del quickstart.

- [X] T026 [P] [US5] Crear `src/features/account/components/NotificationSwitch.jsx`: `<button type="button" role="switch" aria-checked>` con el nombre del aviso como etiqueta visible asociada y la descripción con `aria-describedby`, área táctil de 44 px y los colores del diseño (prendido verde, apagado gris), con `isDisabled` mientras se guarda (D10, FR-030)
- [X] T027 [P] [US5] Crear `src/features/account/hooks/useUpdateNotificationPreference.js` (`useMutation`; envía un solo campo; al terminar bien guarda la respuesta en `['notification-preferences', affiliateId]`) (D9, FR-029)
- [X] T028 [US5] Crear `src/features/account/components/NotificationsCard.jsx` ("Notificaciones" con "Resumen semanal de resultados" · "Los lunes por email.", "Avisos de pagos y facturas" y "Links por vencer" · "7 días antes.", separados por líneas como el diseño): mientras se guarda, el interruptor muestra el valor nuevo y está deshabilitado; si falla, vuelve al anterior y aparece "No pudimos guardar tus avisos. Probá de nuevo."; y mostrarla en `AccountPage.jsx` para los tres roles. Va después de T026 y T027 (A12, FR-028 a FR-030)

**Punto de control**: escenario 5 completo con Liverpool, "Falla al guardar avisos" y `varios@seeker.test` en dos afiliados.

---

## Fase 8: Cierre

**Objetivo**: accesibilidad, anchos, diseño, privacidad, velocidad, roles y lo ya construido.

- [X] T029 [P] Casos límite de la spec en `AccountPage.jsx` y sus tarjetas: cambio de afiliado (todo del nuevo, rol incluido), rol cambiado durante el uso (`FORBIDDEN_ROLE` → la pantalla muestra lo de su rol nuevo), acceso quitado (como la spec 003), "Último Admin" con dos cambios seguidos, falla de conexión al enviar (con la red desconectada en el navegador: nada cambia), nombres, emails y archivos largos (US1 a US5, casos límite)
- [X] T030 [P] Accesibilidad con teclado y lector de pantalla: orden de foco título → equipo (invitar, tabla, acciones) → datos de la empresa → avisos; foco al abrir y cerrar el formulario y la confirmación; los interruptores se anuncian con su estado; las acciones nombran a la persona; errores asociados a su campo; áreas táctiles de 44 px (escenario 10, FR-027, FR-030)
- [X] T031 [P] Anchos de 320, 375, 767, 768, 1024, 1280 y 1440 px con Liverpool, "Equipo grande", Argentina y Finanzas: sin desplazamiento horizontal, columnas como el plan, equipo como tabla o tarjetas, y el encabezado con seis secciones entre 768 y 1023 px (escenario 9, FR-026, SC-006)
- [X] T032 [P] Comparar con el diseño (nodo 6047:10319) a 1440 px con `ana.torres@ocesa.com.mx`: espaciados, tipografías, colores, tabla, botones e interruptores; anotar en `plan.md` → "Diferencias con el diseño" lo que no coincida y no esté ya listado
- [X] T033 [P] Privacidad: build de producción sin mocks (`npm run build` y buscar `equipo-completo` en `dist/`, debe dar 0 archivos); en el build con mocks, después de completar datos, buscar CLABE, CBU, RFC y CUIT completos en `localStorage`, `sessionStorage` y la consola; Finanzas y Lectura no piden el equipo; las respuestas sin porcentajes ni bases (escenario 8, FR-012, FR-024, SC-004)
- [X] T034 Velocidad con 4G normal (8,1 Mb/s, 165 ms), sin caché, build con mocks servido aparte: los datos de la empresa de Liverpool en menos de 3 s; si no, revisar el tamaño del bloque de `account` (escenario 11, SC-001)
- [X] T035 Roles y regresión: con `panel@seeker.test` (Admin), `cuenta@seeker.test` (Finanzas) y `varios@seeker.test` (Lectura en Liverpool), lo del escenario 6; Pagos (spec 007: cuenta, "Cuenta en espera", completar datos que vuelve a `/pagos`), la navegación y el menú de la cuenta (specs 001 y 003) siguen igual (escenarios 6 y 12, FR-002, SC-005)
- [X] T036 `npm run lint` y `npm run build` sin errores; sin imports entre features, sin `../../`, sin TypeScript ni CSS nuevo; actualizar `MEMORY.md` con el estado de la feature 008 (Constitución, `AGENTS.md`)

---

## Dependencias

```text
Fase 1 ─► Fase 2 ─► Historia 1 ─┬─► Historia 2
                                ├─► Historia 3 ─► Historia 4 ─┐
                                └─► Historia 5 ───────────────┴─► Cierre
```

- **Historia 1**: solo necesita la base.
- **Historia 2**: toca `CompanyCard.jsx` (T013) y `AccountPage.jsx`.
- **Historia 4**: necesita `MemberActions.jsx` y las tablas de la historia 3.
- **Historia 5**: independiente de las historias 2 a 4, salvo por `AccountPage.jsx`.
- `AccountPage.jsx` lo tocan T012, T014, T017, T023 y T028: van una después de otra.
- `payments.mock.js` (T001) y `PayoutDataPage.jsx` (T005) son de Pagos: se repite su escenario al cerrar la fase 1.

## Ejemplos de trabajo en paralelo

- **Fase 1**: T001, T002, T004 y T005 en paralelo; después T003.
- **Fase 2**: T006 y T007; después T008, T009 y T010, en ese orden; T011 en paralelo; después T012.
- **Historia 1**: T013 y T015 en paralelo; después T014.
- **Historias 3 y 5**: T018, T019, T020, T026 y T027 en paralelo.
- **Cierre**: T029 a T033 en paralelo; T034 a T036 al final.

## Estrategia

1. **Primera entrega**: fases 1 a 3. Cuenta y equipo muestra los datos de la empresa para los tres roles.
2. **Segunda entrega**: historia 2. Completar datos y "Editar datos".
3. **Tercera entrega**: historias 3 y 4. El equipo completo.
4. **Cuarta entrega**: historia 5 y cierre.

## Fuera de estas tareas

- Conexión con la API real y los pedidos de `contracts/api.md`: cuando cierre el backend.
- Qué cambia "Editar datos": cuando producto lo defina.
- «Ver como afiliado»: feature aparte.
- SC-002 (invitar en menos de 1 minuto) se observa en el escenario 3; SC-003 con el escenario 4 y "Último Admin".

## Fase 9: Convergencia

- [X] T037 En `src/features/account/components/TeamCard.jsx` y `MemberActions.jsx`, mientras se envía un reenvío, un cambio de rol o un "Quitar", bloquear las acciones de todas las filas (no solo la de esa persona), para que no se pierdan el "…ando" ni el mensaje del primero, según FR-021 (partial)
- [X] T038 En `src/features/account/hooks/useTeam.js` y `useCompany.js`, si la consulta responde `FORBIDDEN_ROLE`, invalidar `['me']` (nombrando la clave sin importar `auth`) para que la pantalla muestre lo del rol nuevo en lugar del error con "Reintentar", según el caso límite "Rol cambiado mientras está en la pantalla" y FR-002 (partial)
- [X] T039 Agregar un afiliado simulado "Permiso quitado" en `src/mocks/affiliates.js` (Admin para `panel@seeker.test`) cuyo rol pase a Lectura después de la primera acción del equipo: `getMockSessionRole` y las membresías de `/me` simuladas lo reflejan, y las acciones siguientes responden `FORBIDDEN_ROLE`; sumarlo a la tabla de `quickstart.md`, según FR-031 (partial)
- [X] T040 Con Playwright y el build con mocks, completar los datos en "Datos para cobrar pendientes" desde Cuenta y equipo y buscar la CLABE, el RFC completos y porcentajes en `localStorage`, `sessionStorage` y la consola; confirmar que con Finanzas y Lectura no se pide `/team`, según SC-004 y T033 (partial)
- [ ] T041 **En espera de la cuota de Figma**. Repetir la comparación con el diseño (nodo 6047:10319) a 1440 px con la captura del Figma cuando vuelva la cuota, y anotar en `plan.md` → "Diferencias con el diseño" lo que no coincida, según T032 (partial)

## Fase 10: Correcciones de la revisión del PR

Hallazgos de las revisiones de código, React y seguridad del PR #1 (2026-12-21).

- [X] T042 En `src/features/account/components/MemberActions.jsx`, el selector de rol no se desactiva mientras hay una acción en curso: usa `aria-disabled` e ignora el cambio, para que el foco siga en el selector, según FR-027 y FR-021 (partial)
- [X] T043 En `src/features/account/components/TeamCard.jsx`, después de "Sí, quitar" llevar el foco a "+ Invitar usuario" (o al título del equipo si el formulario está abierto), según FR-027 (partial)
- [X] T044 En `TeamCard.jsx` y `MemberActions.jsx`, guardar en `TeamCard` qué confirmación de "Quitar" está abierta, para que la tabla y las tarjetas muestren la misma si cambia el ancho, según FR-027 y FR-026 (partial)
- [X] T045 En `TeamCard.jsx`, bloquear las acciones con una referencia que se marca al enviar y se libera al terminar, para que un doble toque no dispare dos acciones, según FR-021 (partial)
- [X] T046 En `src/features/account/pages/AccountPage.jsx`, mostrar "Guardamos tus datos…" una sola vez: tomarlo del estado de la navegación al entrar y limpiarlo del historial, según FR-011 (partial)
- [X] T047 En `AccountPage.jsx`, quitar "No tenés permiso para hacer esto." cuando la persona vuelve a ser Admin, y usar claves fijas para las tarjetas de la columna lateral, según el caso límite "Rol cambiado mientras está en la pantalla" (partial)
- [X] T048 En `src/features/account/components/CompanyCard.jsx`, nombrar en la nota solo la cuenta del país (CLABE o CBU / CVU) y volver a anunciar el aviso provisional de "Editar datos" en cada clic, según FR-008 (contradicts)
- [X] T049 En `src/features/account/components/NotificationsCard.jsx`, nombrar en el error el aviso que no se guardó, según FR-029 (partial)
- [X] T050 En `src/mocks/accounts.js`, `src/features/account/mocks/account.mock.js` y `src/features/auth/mocks/auth.mock.js`, borrar el rol cambiado y las acciones de "Permiso quitado" al ingresar y al cerrar sesión, para que el caso se pueda repetir, según FR-031 (partial)
- [X] T051 Verificar con Playwright en 5173: foco del selector y después de quitar, confirmación al pasar de 375 a 1024 px, aviso de guardado al recargar, "Permiso quitado" dos veces seguidas y la nota en México y Argentina; lint y build

## Fase 11: Conexión con el backend (2026-12-22)

**Objetivo**: Cuenta y equipo usa el backend real, Lectura ve los datos de la empresa, "Editar datos" funciona y los avisos se guardan. Plan › "Conexión con el backend".

**Prueba independiente**: C1 a C9 de "Conexión con el backend" en quickstart.md, con datos simulados; C10 con el backend.

- [X] T052 En `backoffice-backend`: avisos y lectura de los datos para cobrar para Lectura, con migración, tests y swagger (su Phase 26; FR-002, FR-028, FR-029)
- [X] T053 [P] Pasar `useAccessLost` a `src/hooks/useAccessLost.js` y `formatDeadline` a `src/utils/payout-format.js`; Pagos no cambia (Constitución IV)
- [X] T054 `src/features/account/schemas/account.schema.js`, `api/account.api.js` y `utils/`: formas reales, operaciones, `codigo`, orden del equipo y "(vos)" (depende de T053; D15 a D19, FR-006, FR-013, FR-014)
- [X] T055 `src/features/account/mocks/account.mock.js`, `src/mocks/payout-accounts.js` y `src/features/payments/mocks/payments.mock.js`: respuestas con la forma del backend, con la cuenta compartida entre Pagos y Cuenta (depende de T054; FR-031)
- [X] T056 `src/features/account/hooks/`: datos de la empresa, equipo, editar datos y avisos; volver a consultar la configuración con 19028, 19029 o 19030, y "Quitar" sin reactivar (depende de T054; FR-002, FR-009, FR-019, FR-022, FR-029)
- [X] T057 [US1] [US2] `CompanyCard.jsx` y `EditCompanyForm.jsx`: filas reales, datos que faltan, cambio sin confirmar y edición (depende de T056; A16 a A20, A23, FR-006 a FR-012)
- [X] T058 [US3] [US4] `TeamCard.jsx`, `InviteForm.jsx`, `MemberActions.jsx`, `MemberStatusLabel.jsx` y `AccountPage.jsx`: estados y roles reales, invitado con cuenta y email rechazado (depende de T056; A21, A22, FR-013 a FR-022)
- [X] T059 [US5] `NotificationsCard.jsx` con las claves del backend (depende de T056; FR-028, FR-029)
- [X] T060 `npm run lint`, `npm run build` sin datos simulados y recorrer C1 a C9 con Playwright, con las regresiones de Pagos (depende de T055 a T059; FR-026, FR-027, SC-003 a SC-006)
- [ ] T061 C10 con el backend, con OK para escribir en develop y la migración corrida; actualizar el estado de `spec.md` y `MEMORY.md` (depende de T052 y T060)

**Orden**: T052 y T053 → T054 → T055 y T056 → T057 a T059 → T060 → T061.
