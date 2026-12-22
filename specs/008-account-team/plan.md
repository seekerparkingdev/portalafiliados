# Plan de implementación: Cuenta y equipo

**Rama**: `008-account-team` | **Fecha**: 2026-12-21 | **Spec**: [spec.md](./spec.md)

**Entrada**: `specs/008-account-team/spec.md`

## Resumen

Construir la sección Cuenta y equipo (4.8) con datos simulados: "Datos de la empresa y cobro" con "Editar datos" (por ahora solo un aviso) y "Completar datos para cobrar", "Usuarios de tu equipo" para Admin (invitar, reenviar, cambiar rol y quitar) y "Notificaciones" con tres interruptores. Va en una feature nueva, `src/features/account`, en `/cuenta`. Suma "Cuenta" al encabezado y al menú de la cuenta en el celular, pasa el rol por el contexto de la sección y comparte con Pagos la cuenta de cobro simulada y la página para completar los datos.

### Qué se construye y qué no

| Parte | En este plan |
|-------|--------------|
| Datos de la empresa y cobro, espera de 24 h y datos pendientes | Sí (D4, D5) |
| "Editar datos" | Solo el aviso provisional (D12) |
| Equipo: ver, invitar, reenviar, cambiar rol y quitar | Sí (D7, D8, D11) |
| Notificaciones | Sí (D9, D10) |
| "Cuenta" en el encabezado y en el menú del celular | Sí (D1, D13) |
| Estados de carga, error y vacío por tarjeta | Sí |
| Versión para celular | Sí, la definimos nosotros (no hay diseño) |
| «Ver como afiliado» | **No**: feature aparte |
| Emails (invitación, cambio de cuenta, avisos) | **No**: los envía Seeker |
| Reactivar personas, cambiar el propio nombre, email o contraseña | **No** |
| Ajuste al contrato real del backend | **No**: se hace junto con las specs 001 a 007, cuando cierre |

## Contexto técnico

**Lenguaje/Versión**: JavaScript ES2022+ (`.js`/`.jsx`) con JSDoc; React 19.3

**Dependencias principales**: las ya instaladas (React Router 8, TanStack Query 5, React Hook Form, Zod 4, Axios 1, Tailwind CSS 4). **No se agrega ninguna**

**Almacenamiento**: ninguno; los formularios no se guardan en el navegador

**Pruebas**: sin test runner; `npm run lint`, `npm run build` y validación manual con [quickstart.md](./quickstart.md)

**Plataforma**: navegadores modernos de escritorio y móvil, desde 320 px

**Tipo de proyecto**: aplicación web, solo frontend (SPA)

**Rendimiento**: los datos de la empresa en menos de 3 s con una conexión móvil normal (SC-001); hasta tres pedidos en paralelo en la primera carga (D3)

**Restricciones**: cuenta, RFC y CUIT nunca completos (FR-007, FR-012); Finanzas y Lectura no piden el equipo (FR-002); sin «Comisión y pagos» no se piden los datos de la empresa (FR-005); nada de porcentajes ni bases (FR-024); Lectura no ve acciones (SC-005)

**Alcance**: 1 pantalla nueva; equipos de decenas de personas, sin páginas

No quedan puntos por aclarar.

## Verificación de la constitución

*Puerta: debe cumplirse antes de la investigación y revisarse después del diseño.*

| Principio | Antes | Después | Cómo se cumple |
|-----------|-------|---------|----------------|
| I. Stack | ✅ | ✅ | Sin dependencias nuevas; la página con `React.lazy`; consultas y cambios con TanStack Query y el `apiClient`; formularios con React Hook Form y Zod |
| II. JavaScript y JSDoc | ✅ | ✅ | Esquemas Zod y `@typedef` en `account/schemas/` |
| III. Solo Tailwind | ✅ | ✅ | Colores de estado que ya usan Eventos, Ventas y Pagos; el interruptor con tokens del tema |
| IV. Features aisladas | ✅ | ✅ | `account` no importa de otras features. A Pagos se llega por ruta (D5); la cuenta simulada pasa a `src/mocks` (D6); el rol llega por el contexto de `AffiliateAccessGate` (D2); la sesión se refresca por su clave de consulta, sin importar `auth` (D7) |
| V. Estado | ✅ | ✅ | Datos, equipo, avisos y cambios en hooks de `account/hooks/` con TanStack Query; formularios abiertos y confirmaciones, en el componente |
| VI. Mocks | ✅ | ✅ | En `account/mocks/`, validados con `parseExact`; casos en `src/mocks/affiliates.js` (D14) |
| VII. UI y rutas | ✅ | ✅ | Carga, error y vacío por tarjeta; la ruta dentro de `ProtectedRoute`, `DashboardLayout` y `AffiliateAccessGate`; formularios con `<label>`; interruptores con `role="switch"` |

Sin excepciones. La constitución no se modifica.

## Estructura del proyecto

### Documentación

```text
specs/008-account-team/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   ├── api.md                  # Operaciones que simulan los mocks, errores y pedidos al backend
│   └── routes.md               # /cuenta y la vuelta desde /pagos/datos-para-cobrar
├── checklists/requirements.md
└── tasks.md                    # Lo crea /speckit-tasks
```

### Código

```text
src/
├── app/
│   ├── AffiliateAccessGate.jsx     # suma `role` al contexto (D2)
│   ├── CurrentAccountMenu.jsx      # pasa el enlace a /cuenta (D13)
│   ├── sections.js                 # "Cuenta" después de "Pagos", fuera de la barra inferior (D1)
│   ├── pages.js, router.jsx        # /cuenta
├── mocks/
│   ├── accounts.js                 # getMockSessionUser() (D14)
│   ├── affiliates.js               # comportamientos y afiliados nuevos (D14, A14)
│   └── payout-accounts.js          # cuenta de cobro simulada compartida (D6)
└── features/
    ├── auth/components/AccountMenu.jsx  # enlace opcional, solo en el celular (D13)
    ├── payments/                        # mock usa payout-accounts; PayoutDataPage respeta `returnTo` (D5, D6)
    └── account/
        ├── api/account.api.js           # empresa, equipo, invitar, reenviar, rol, quitar, avisos
        ├── components/
        │   ├── CompanyCard.jsx          # "Datos de la empresa y cobro", espera, pendientes, "Editar datos"
        │   ├── TeamCard.jsx             # título, "+ Invitar usuario", notas, mensajes, tabla o tarjetas
        │   ├── InviteForm.jsx           # nombre, email y rol (A6)
        │   ├── TeamTable.jsx            # desde 768 px
        │   ├── TeamCards.jsx            # debajo de 768 px (A13)
        │   ├── MemberActions.jsx        # selector de rol, "Quitar" con confirmación, "Reenviar"
        │   ├── MemberStatusLabel.jsx
        │   ├── NotificationsCard.jsx
        │   └── NotificationSwitch.jsx   # (D10)
        ├── hooks/
        │   ├── useCompany.js, useTeam.js, useNotificationPreferences.js
        │   ├── useInviteMember.js, useResendInvitation.js, useChangeMemberRole.js, useRemoveMember.js
        │   └── useUpdateNotificationPreference.js
        ├── mocks/account.mock.js
        ├── pages/AccountPage.jsx
        ├── schemas/account.schema.js
        └── utils/account-format.js      # etiquetas de rol, estado y régimen
```

**Decisión de estructura**: no se crean carpetas globales nuevas. `payout-accounts.js` va en `src/mocks`, que ya existe, porque lo usan los mocks de dos features.

## Qué se muestra

| Condición | Vista |
|-----------|-------|
| Reglas de `AffiliateAccessGate` (spec 003) | Lo que define la spec 003 |
| Cualquier rol | Título "Cuenta y equipo" y "Notificaciones" |
| `sections.payments` | "Datos de la empresa y cobro" |
| `role === 'admin'` | "Usuarios de tu equipo" |

Cada tarjeta tiene su indicador de carga y su error con "Reintentar" (A11), sin tapar a las demás. El estado vacío de los datos de la empresa es el de los datos pendientes (A2); el equipo nunca está vacío (siempre está la fila de quien usa el portal) y los avisos siempre son tres, así que no tienen estado vacío (Constitución VII).

### Ubicación

| Rol | Desde 1024 px | Debajo de 1024 px |
|-----|---------------|-------------------|
| Admin | Equipo a la izquierda (2/3); datos de la empresa y avisos a la derecha (1/3), como el diseño | Una columna: equipo, datos de la empresa, avisos |
| Finanzas y Lectura | Datos de la empresa a la izquierda (2/3); avisos a la derecha (1/3) | Una columna: datos de la empresa, avisos |

Sin «Comisión y pagos», la columna derecha tiene solo los avisos; si además no es Admin, los avisos van solos a la izquierda.

### Datos de la empresa según la cuenta

| `account.status` | Muestra | Admin y Finanzas |
|------------------|---------|------------------|
| `active` | Razón social, RFC o CUIT, régimen o condición frente al IVA, cuenta y constancia (diseño) | "Editar datos" y la nota del diseño |
| `awaiting_confirmation`, `on_hold` | Lo mismo, con el aviso de espera de A3 | Lo mismo |
| `pending` | El aviso de A2, sin los datos | "Completar datos para cobrar" |

### Estados del equipo (A10)

| Estado | Texto | Color |
|--------|-------|-------|
| `active` | "Activo" (diseño) | Éxito (diseño) |
| `invitation_pending` | "Invitación pendiente" (diseño) | Advertencia (diseño) |
| `invitation_expired` | "Invitación vencida" | Error |
| `deactivated` | "Desactivado" | Gris |

## Comportamiento responsivo

| Ancho | Navegación | Contenido |
|-------|------------|-----------|
| Menos de 768 px | Barra inferior sin "Cuenta"; "Cuenta y equipo" en el menú de la cuenta | Una columna; el equipo como tarjetas (A13); botones a todo el ancho |
| 768 a 1023 px | Encabezado con "Cuenta" | Una columna; el equipo como tabla, con texto que pasa de línea |
| Desde 1024 px | Encabezado | Dos columnas (2/3 y 1/3), como el diseño |

- Botones, enlaces, selectores e interruptores miden al menos 44 px de alto (FR-027).
- Nombres, emails, razones sociales y archivos largos pasan de línea; la página nunca se desplaza hacia los lados.
- El orden del HTML es el visual.
- Con seis secciones, el encabezado entre 768 y 1023 px se revisa en el cierre; si no entra, se ajustan los espacios como en Eventos.

## Cambios en lo ya construido

| Qué | Dónde | Efecto en lo actual |
|-----|-------|---------------------|
| "Cuenta" en el encabezado | `sections.js` | Una sección más en el encabezado; la barra inferior no cambia (D1) |
| `/cuenta` | `router.jsx`, `pages.js` | Ninguno |
| `role` en el contexto de la sección | `AffiliateAccessGate.jsx` | Ninguno visible (D2) |
| Enlace "Cuenta y equipo" en el menú, solo en el celular | `AccountMenu.jsx`, `CurrentAccountMenu.jsx` | Un ítem más en el menú debajo de 768 px (D13) |
| La cuenta de cobro simulada pasa a `src/mocks/payout-accounts.js` | `payments.mock.js` | Ninguno visible (D6) |
| `PayoutDataPage` vuelve a `returnTo` | `payments/pages/PayoutDataPage.jsx` | Desde Pagos sigue volviendo a `/pagos` (D5) |
| Completar datos o cambiar la cuenta en Pagos invalida también `['company', affiliateId]` | `payments/hooks/useSavePayoutData.js`, `useUpdateBankAccount.js` | Un pedido más solo si Cuenta y equipo estaba en la caché; Cuenta no muestra datos viejos (FR-010, FR-011) |
| `getMockSessionUser()` | `src/mocks/accounts.js` | Ninguno |
| Comportamientos y afiliados nuevos | `affiliates.js` | Aparecen en la cuenta `panel@seeker.test` (A14) |

Al cerrar se repiten Pagos (spec 007: cuenta, completar datos), la navegación y el menú de la cuenta (specs 001 y 003).

## Orden de construcción

1. **Base**: cuenta simulada compartida, sesión simulada, afiliados, esquemas, API, mocks, consultas, ruta, sección, rol en el contexto y la página con sus tarjetas vacías.
2. **Historia 1**: datos de la empresa, espera y "Cuenta y equipo" en el menú del celular. Es la primera entrega; al cerrarla se mide la velocidad.
3. **Historia 2**: "Completar datos para cobrar" con vuelta a `/cuenta` y "Editar datos" con el aviso.
4. **Historia 3**: tabla y tarjetas del equipo, invitar y reenviar.
5. **Historia 4**: cambiar el rol y quitar.
6. **Historia 5**: notificaciones.
7. **Cierre**: accesibilidad, anchos, velocidad, privacidad, comparación con Figma, roles y regresiones.

## Agregados

No están en el diseño ni en el pedido con estas palabras, y son visibles. Aprobados por el usuario el 2026-12-21, junto con la propuesta de contrato ([contracts/api.md](./contracts/api.md)), al pedir las tareas.

| # | Agregado | Por qué |
|---|----------|---------|
| A1 | En el celular, "Cuenta y equipo" en el menú de la cuenta, debajo del perfil | FR-001; aclaración del 2026-12-21 |
| A2 | Datos pendientes: "Faltan tus datos para cobrar. Sin ellos no podemos pagarte." y, para Admin y Finanzas, "Completar datos para cobrar"; al volver: "Guardamos tus datos. Finanzas revisa tu constancia antes de tu primer pago." (los textos de Pagos, A14 de la spec 007) | FR-011 |
| A3 | En espera: "Pagos en espera hasta el 19 dic, 14:00. Confirmá la cuenta nueva desde el email que te enviamos." (el texto de Pagos, A13 de la spec 007) | FR-010 |
| A4 | "Editar datos" muestra debajo "Estamos construyendo esta opción." (el texto del aviso provisional del portal) | FR-008; aclaración del 2026-12-21 |
| A5 | Condición frente al IVA en Argentina: la fila se llama "Condición frente al IVA"; la constancia, "Constancia de ARCA" | FR-006; el diseño solo muestra México |
| A6 | "Invitar usuario" en la misma tarjeta: "Nombre", "Email" y "Rol" ("Elegí un rol": Admin, Finanzas, Lectura), "Enviar invitación" ("Enviando…") y "Cancelar"; errores "Escribí el nombre.", "Escribí un email válido.", "Elegí un rol." y el de USER_EXISTS; al enviar: "Le enviamos la invitación a <email>. Vence en 7 días." | FR-015, FR-016 |
| A7 | "Reenviar" ("Reenviando…") y, al terminar, "Le reenviamos la invitación a <email>." | FR-017 |
| A8 | Cambiar rol: un selector en la columna Rol de las personas activas ("Rol de <nombre>" para lectores de pantalla); se guarda al elegir; "Ahora <nombre> es <rol>."; si falla, vuelve al rol anterior | FR-018, FR-020 |
| A9 | "Quitar" pide confirmar en la misma fila: "¿Quitar el acceso de <nombre>?", "Sí, quitar" ("Quitando…") y "Cancelar"; al terminar: "<nombre> ya no tiene acceso a <afiliado>." | FR-019 |
| A10 | Estados "Invitación vencida" (color de error) y "Desactivado" (gris) | FR-013 |
| A11 | Errores: "No pudimos cargar los datos de tu empresa", "No pudimos cargar tu equipo" y "No pudimos cargar tus avisos", cada uno con "Revisá tu conexión y probá de nuevo." y "Reintentar"; al enviar: "No pudimos <enviar la invitación / reenviar la invitación / cambiar el rol / quitar el acceso>. Revisá tu conexión y probá de nuevo."; sin permiso: "No tenés permiso para hacer esto." | FR-021, FR-023 |
| A12 | Al fallar un aviso: "No pudimos guardar tus avisos. Probá de nuevo." | FR-029 |
| A13 | En el celular, una tarjeta por persona: nombre y estado; email; rol (o su selector); acciones a todo el ancho | FR-026 |
| A14 | Afiliados simulados nuevos (tabla del quickstart) en la cuenta de prueba | FR-031 |
| A15 | Los mensajes de éxito del equipo aparecen arriba de la tabla, en una región `aria-live`, y se van al hacer otra acción | FR-015 a FR-019 |

## Diferencias con el diseño

| Diseño | Se usa | Motivo |
|--------|--------|--------|
| "Quitar" en Juan Pérez sin selector de rol | Selector de rol en las personas activas | FR-018 |
| Solo estados "Activo" e "Invitación pendiente" | Cuatro estados | FR-013 |
| "Editar datos" abre un formulario (sin diseño) | Aviso provisional | Aclaración del 2026-12-21 |
| RFC y régimen de México | CUIT y condición frente al IVA en Argentina | FR-006 |
| Barra inferior sin "Cuenta" | Igual; "Cuenta y equipo" en el menú de la cuenta | FR-001 |
| "Ana Torres" con `alianzas@ocesa.com.mx` | El email de la cuenta de prueba (`ana.torres@ocesa.com.mx`) | La fila "(vos)" es la persona de la sesión simulada |
| Encabezado con el mismo espacio entre secciones en todos los anchos | Entre 768 y 1023 px, menos espacio entre secciones (en `MainNavigation`) | Con seis secciones, el menú de la cuenta no entraba a 768 px (T031) |

T032: la comparación se hizo con las medidas de los nodos del Figma (anchos, alturas y textos), porque la cuota del MCP de Figma se agotó y no hubo captura nueva. Conviene repetirla con la captura cuando vuelva la cuota.

## Antes de publicar

No frenan la construcción, pero sí la salida a producción:

- El contrato real y los pedidos de [contracts/api.md](./contracts/api.md).
- Qué cambia "Editar datos" (pendiente de producto).
- La compresión de archivos en el servidor, pendiente desde la spec 002.

## Complejidad

Sin desviaciones de la constitución.

## Conexión con el backend (2026-12-22)

> Manda sobre lo de arriba si algo se contradice. Reemplaza a A3, A4 y A12.

Cuenta y equipo deja las rutas inventadas y usa el backend real. El equipo y los datos para cobrar ya existían; en `backoffice-backend` se agregan los avisos y se abre a Lectura la consulta de los datos para cobrar (Phase 26 de su spec 001).

### Qué se muestra en `/cuenta`

| Rol | Datos de la empresa y cobro | Equipo | Notificaciones |
|-----|-----------------------------|--------|----------------|
| Admin | Con "Editar datos" o "Completar datos para cobrar" | Sí | Sí |
| Finanzas | Con "Editar datos" o "Completar datos para cobrar" | No se pide | Sí |
| Lectura | Sin acciones | No se pide | Sí |

Los datos de la empresa, solo con `sections.payments`. Las acciones, con `sees_billing_data`, que el backend da a Admin y Finanzas.

### Cambios en este repo

| Qué | Dónde |
|-----|-------|
| Esquemas con los nombres del backend (`read`, `pending`, `expired`, `disabled`, `user`) | `account/schemas/account.schema.js` |
| Operaciones reales y sus `codigo` | `account/api/account.api.js` |
| Orden, "(vos)" y nombre completo, que el backend no entrega armados | `account/utils/team.js` |
| Formulario de "Editar datos" y su hook | `account/components/EditCompanyForm.jsx`, `account/hooks/useUpdateCompany.js` |
| Datos simulados con la forma del backend | `account/mocks/account.mock.js`, `src/mocks/payout-accounts.js` |
| `useAccessLost` y `formatDeadline` pasan de Pagos a `src/`, porque los usan dos features (Constitución IV) | `src/hooks/useAccessLost.js`, `src/utils/payout-format.js` |

### Agregados de esta etapa

No están en el diseño. Aprobados por el usuario el 2026-12-22.

| # | Agregado | Por qué |
|---|----------|---------|
| A16 | "Editar datos" abre en la misma tarjeta, en lugar de las filas que se editan, "Régimen fiscal" (o "Condición frente al IVA") con el valor actual, la constancia y la cuenta nueva, con "Dejá vacío lo que no quieras cambiar.", "Guardar" ("Guardando…") y "Cancelar" | FR-008, FR-009 |
| A17 | Al guardar: "Guardamos los cambios." y, si pidió otra cuenta, "Te enviamos un email para confirmar la nueva cuenta. Tenés hasta el <fecha y hora>; mientras tanto sigue vigente la anterior." (el texto de Pagos) | FR-009 |
| A18 | Si uno falla: "No pudimos guardar <el régimen fiscal / la condición frente al IVA / la constancia / la cuenta>. Revisá tu conexión y probá de nuevo."; si otro ya se había guardado, antes dice "Los demás cambios se guardaron." Un dato rechazado muestra su error en el campo, como en la activación | FR-009 |
| A19 | Cambio sin confirmar: el texto de Pagos (spec 007, A24) | FR-010 |
| A20 | Constancia: "Cargada el 21 dic 2026" | FR-006; el backend no entrega el nombre |
| A21 | Invitar a quien ya tiene cuenta de Seeker: "<email> ya tenía cuenta de Seeker: ya puede entrar a <afiliado>." | FR-015 |
| A22 | Email que Seeker rechaza al invitar: "No pudimos invitar a ese email. Revisalo o escribinos." en el campo | FR-015; pasa si hay dos usuarios con ese email |
| A23 | Sin razón social o RFC / CUIT: "Tus datos fiscales serán completados por Seeker antes de tu primera liquidación." (el texto de la activación) | FR-006 |

### Verificación de la constitución

Sin excepciones: sin dependencias nuevas (I), JSDoc y Zod (II), solo Tailwind (III), lo compartido en `src/` y sin imports entre features (IV), TanStack Query y `apiClient` (V), datos simulados con la forma del backend (VI), permisos validados por la API y cuenta enmascarada (VII).

### Riesgos

- **Publicar antes el backend, con su migración**: sin él, Lectura ve un error en los datos de la empresa y los avisos no cargan.
- **Los avisos no envían emails todavía**: la pantalla promete "Los lunes por email." y nadie lo envía. Conviene no publicar la tarjeta sin tener fecha para los envíos.
