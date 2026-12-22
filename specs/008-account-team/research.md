# Investigación: Cuenta y equipo

Decisiones técnicas tomadas para el plan. No quedan puntos por aclarar.

## D1. Feature `account` en `/cuenta`

- **Decisión**: feature nueva `src/features/account`, en la ruta `/cuenta`, dentro de `ProtectedRoute`, `DashboardLayout` y `AffiliateAccessGate`. En `src/app/sections.js` se suma "Cuenta" después de "Pagos", siempre habilitada y con `isInBottomNav: false`.
- **Motivo**: sigue a `/panel`, `/mis-links`, `/eventos`, `/ventas` y `/pagos`. Fuera de la barra inferior, como Eventos (FR-001).
- **Alternativas**: `/partners/cuenta` (ninguna sección usa ese prefijo); `/cuenta-y-equipo` (más larga y el encabezado dice "Cuenta").

## D2. El rol llega por el contexto de `Outlet`

- **Decisión**: `AffiliateAccessGate` suma al contexto el rol de la persona en el afiliado elegido (`role`), que ya trae la sesión (`useMe`, cargada por `ProtectedRoute`). La pantalla deriva qué ver: Admin ve el equipo y edita; Finanzas edita; Lectura solo ve (FR-002). El equipo solo se pide con `role === 'admin'`.
- **Motivo**: con el rol a mano, los datos de la empresa, el equipo y los avisos se piden en paralelo y cada uno tiene su carga y su error (FR-023), sin esperar una respuesta de permisos. Finanzas y Lectura nunca piden el equipo (FR-002, SC-004). El permiso real lo sigue validando la API.
- **Alternativas**: permisos en la respuesta de datos de la empresa, como `canManage` en Pagos (spec 007 D2): el equipo esperaría esa respuesta y, si falla, no se podría mostrar ni su error (FR-023). Pedir el equipo siempre y ocultarlo con 403 (pedido inútil para dos de los tres roles).

## D3. Tres consultas independientes

- **Decisión**:
  - `useCompany(affiliateId)`: `GET /affiliates/:id/company`, solo con `sections.payments` (FR-005). Clave `['company', affiliateId]`.
  - `useTeam(affiliateId)`: `GET /affiliates/:id/team`, solo para Admin. Clave `['team', affiliateId]`.
  - `useNotificationPreferences(affiliateId)`: `GET /affiliates/:id/notification-preferences`. Clave `['notification-preferences', affiliateId]`.
- **Motivo**: cada tarjeta carga y falla por su cuenta (FR-023); cada cambio invalida solo lo suyo.
- **Alternativas**: una sola respuesta para toda la pantalla (un error taparía todo y un cambio de rol recargaría los datos de la empresa).

## D4. Datos de la empresa: misma cuenta de cobro que Pagos

- **Decisión**: la respuesta trae `legalName`, `taxId` (como lo entregue el servidor), `taxRegime` (código: régimen en México o condición frente al IVA en Argentina), `taxCertificateName` y `account` con la misma forma que `PayoutAccount` de Pagos (`status`, `kind`, `lastDigits`, `holdUntil`). Con `account.status === 'pending'`, los demás campos son `null`. El nombre del régimen sale de `src/config/tax-regimes.js` o `src/config/vat-conditions.js`.
- **Motivo**: FR-006, FR-007, FR-010 y FR-011. Misma lógica de espera que Pagos (FR-023 de la spec 007). Los catálogos ya existen y los usa la activación.
- **Alternativas**: el nombre del régimen como texto desde el servidor (otro catálogo para mantener); reusar la operación `payout-account` de Pagos más otra para lo fiscal (dos pedidos para una tarjeta).

## D5. "Completar datos para cobrar" reusa la página de Pagos

- **Decisión**: el botón lleva a `/pagos/datos-para-cobrar` con `state: { returnTo: '/cuenta' }`. `PayoutDataPage` (feature `payments`) vuelve a `returnTo` al guardar, al cancelar y cuando no corresponde mostrarla, con el aviso de datos guardados. Cuenta y equipo muestra ese aviso al volver.
- **Motivo**: FR-011 pide el mismo formulario. La tarjeta solo se ve con «Comisión y pagos» (FR-005), así que la ruta de Pagos siempre está habilitada cuando hace falta. Navegar a otra ruta no es importar otra feature (Constitución IV). Una sola página que mantener.
- **Alternativas**: `/cuenta/datos-para-cobrar` con su propia página, hook y operación (duplica lo de Pagos); mover la página a `src/` (es una pantalla entera, no un componente compartido).

## D6. Estado simulado de la cuenta de cobro, compartido

- **Decisión**: la cuenta guardada en memoria (cambio de CLABE / CBU y datos completados) pasa de `payments.mock.js` a `src/mocks/payout-accounts.js`, con `buildMockPayoutAccount(affiliate)` y `saveMockPayoutAccount(affiliateId, account)`. Lo usan los mocks de Pagos y de Cuenta.
- **Motivo**: si se cambia la cuenta en Pagos, Cuenta y equipo tiene que mostrar lo mismo en la misma pestaña (FR-010). Un mock de una feature no importa otra feature (Constitución IV, VI).
- **Alternativas**: estados separados (Pagos y Cuenta mostrarían cuentas distintas).

## D7. Equipo: el servidor manda, la pantalla espera la respuesta

- **Decisión**: `useInviteMember`, `useResendInvitation`, `useChangeMemberRole` y `useRemoveMember` (`useMutation`) llaman a `POST /team`, `POST /team/:memberId/resend`, `PATCH /team/:memberId` (`{ role }`) y `DELETE /team/:memberId`. Al responder bien, invalidan `['team', affiliateId]`; nada se cambia antes (FR-022). Errores: `USER_EXISTS` (409), `ROLE_LAST_ADMIN` (409), `FORBIDDEN_ROLE` (403, se vuelve a pedir la sesión con la clave `['me']`, sin importar `auth`), `NOT_FOUND` (404, se recarga el equipo) y `NETWORK_ERROR`.
- **Motivo**: FR-015 a FR-022. Con `['me']` actualizado, el rol del contexto cambia y la pantalla muestra lo que corresponde (caso límite "Rol cambiado").
- **Alternativas**: actualización optimista (contradice FR-022).

## D8. El orden del equipo lo da el servidor

- **Decisión**: la respuesta llega ordenada: quien usa el portal primero; después activos, pendientes, vencidos y desactivados; cada grupo por nombre (FR-014). Sin páginas.
- **Motivo**: el estado de las invitaciones (pendiente o vencida) lo sabe el servidor; un equipo de afiliado tiene decenas de personas como mucho.
- **Alternativas**: ordenar en el navegador (repetiría la regla).

## D9. Avisos: un pedido por interruptor

- **Decisión**: `useUpdateNotificationPreference` (`useMutation`) envía `PATCH /affiliates/:id/notification-preferences` con un solo campo (`{ weeklySummary: true }`). Mientras se guarda, el interruptor se ve con el valor nuevo y deshabilitado; si falla, vuelve al anterior y aparece el error (FR-029). Al responder bien, se guarda la respuesta en la caché.
- **Motivo**: FR-029 pide guardar al momento y volver atrás si falla; un campo por pedido evita pisar un cambio de otro interruptor.
- **Alternativas**: botón "Guardar" (no está en el diseño); enviar los tres valores (dos cambios seguidos podrían pisarse).

## D10. Interruptor accesible propio de la feature

- **Decisión**: `NotificationSwitch.jsx` en `account/components/`: `<button role="switch" aria-checked>` con el nombre del aviso como etiqueta y la descripción con `aria-describedby`; área táctil de 44 px (FR-030).
- **Motivo**: no hay interruptor en `src/components` y solo lo usa esta feature.
- **Alternativas**: `<input type="checkbox">` con estilo (no anuncia "interruptor"); llevarlo a `src/components` (nadie más lo usa).

## D11. Formularios y confirmaciones dentro de la tarjeta

- **Decisión**: "Invitar usuario" abre el formulario en la misma tarjeta del equipo, debajo del título; "Quitar" pide confirmar en la misma fila (o tarjeta, en el celular); el rol se cambia con un `SelectField` en la columna Rol. Sin ventanas modales.
- **Motivo**: no hay componente de ventana modal y Pagos ya resolvió "Actualizar datos bancarios" en el mismo recuadro (spec 007 A13). Con teclado, el foco va al primer campo al abrir y vuelve al botón al cerrar.
- **Alternativas**: ventana modal nueva (componente global nuevo, con manejo de foco propio).

## D12. "Editar datos" sin función

- **Decisión**: el botón existe para Admin y Finanzas y, al pulsarlo, muestra debajo "Estamos construyendo esta opción." (región `aria-live`), el mismo texto que usa el portal para lo pendiente. No abre formularios ni pide nada.
- **Motivo**: aclaración del 2026-12-21 (FR-008, FR-009).
- **Alternativas**: botón deshabilitado (no explica por qué); ocultarlo (no sigue el diseño).

## D13. "Cuenta y equipo" en el menú de la cuenta solo en el celular

- **Decisión**: `AccountMenu` recibe un enlace opcional (`accountLink`) y lo muestra debajo del perfil, solo debajo de 768 px (`md:hidden`). `CurrentAccountMenu` lo pasa a `/cuenta`.
- **Motivo**: FR-001. En escritorio "Cuenta" ya está en el encabezado.
- **Alternativas**: en el menú en todos los anchos (dos caminos iguales en escritorio, fuera del diseño).

## D14. Mocks: equipo y avisos en memoria por afiliado

- **Decisión**: `account/mocks/account.mock.js` arma el equipo según `behavior.team` de `src/mocks/affiliates.js` (`design`, `all_states`, `large`) y lo guarda en memoria por afiliado al primer pedido; la fila "(vos)" es la persona de la sesión (`getMockSessionUser()`, nuevo en `src/mocks/accounts.js`). Los avisos se guardan por persona y afiliado. Comportamientos nuevos: `team`, `teamLastAdminConflict`, `teamFails`, `companyFails`, `notificationsFail`. Cada respuesta se valida con `parseExact` y usa `simulateLatency`.
- **Motivo**: FR-029; casos reproducibles como en las specs 003 a 007.
- **Alternativas**: equipos fijos por afiliado en un archivo aparte (no mostrarían "(vos)" con cada cuenta de prueba).

## Conexión con el backend (2026-12-22)

D4, D7, D8, D12 y D14 quedan reemplazadas en lo que se contradigan.

### D15. Datos de la empresa: `GET datos-cobro`

- **Decisión**: Cuenta usa la misma operación que Pagos, con su propia clave (`['company', affiliateId]`) y `gcTime: 0`. El backend la abre a Lectura; `sees_billing_data` sigue siendo solo de Admin y Finanzas y decide quién edita.
- **Motivo**: un solo contrato para el mismo dato. Si `sees_billing_data` pasara a ser verdadero para Lectura, Pagos le mostraría la cuenta y sus acciones.
- **Alternativas**: una operación nueva para Lectura (dos formas del mismo dato).

### D16. "Editar datos": un pedido por dato

- **Decisión**: se envía solo lo que cambió, de a uno y en este orden: régimen o condición, constancia, cuenta. Si uno falla, los demás se intentan igual. Cada respuesta actualiza la caché y lo guardado deja de contar como cambio, así que reintentar envía solo lo que falta. La cuenta va última porque dispara el email.
- **Motivo**: el backend tiene una operación por dato (FR-009).
- **Alternativas**: una operación nueva para los tres (más backend, y la cuenta igual no se guarda en el momento).

### D17. "Quitar" con `toggleSuspend`

- **Decisión**: antes de llamarla se consulta el equipo; si la persona ya no está activa, no se llama.
- **Motivo**: la operación alterna y reactivaría a alguien que otro Admin acaba de quitar (FR-019). Queda una ventana mínima entre la consulta y el pedido.
- **Alternativas**: una operación que solo desactive (más segura; no hace falta por ahora).

### D18. Avisos en el vínculo de la persona con el afiliado

- **Decisión**: tres columnas en `afiliados_usuarios` y `GET` / `PATCH avisos`.
- **Motivo**: son por persona y afiliado, igual que ese vínculo (FR-029).
- **Alternativas**: una tabla de preferencias (una fila más por vínculo sin nada que ganar).

### D19. El nombre al invitar va en `first_name`

- **Decisión**: el nombre escrito va entero en `first_name`. Si el email ya es de un usuario de Seeker, el backend no lo usa.
- **Motivo**: la spec pide un solo campo, y separar nombre y apellido por espacios falla con nombres compuestos.
- **Alternativas**: pedir el apellido aparte (un campo más que la spec no tiene).
