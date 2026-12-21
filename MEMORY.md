# MEMORY.md — Seeker Partners (Afiliados)

Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.

## Estado actual

- Spec Kit con integración Claude (`.specify/`, `.claude/skills/speckit-*`); constitución v1.0.1.
- Feature 001 (`specs/001-portal-access`, ingreso 4.0 y activación 4.1): 120 tareas hechas, con
  recuperar contraseña, Argentina (`VITE_COUNTRY=ar`; lo que cambia por país, en `payout-country.js`)
  y variantes por rol (`demo-lectura`, `demo-datos-cargados`, `demo-datos-simultaneos`).
- Feature 002 (vista compartida 5.x): 34 tareas; `/r/demo-publico` y `/r/demo-pin` (PIN `482913`).
  El stash "Vista compartida (spec 002)" es una versión anterior: no usar `git stash pop`.
- Feature 003 (`specs/003-affiliate-dashboard`, Mi panel 4.2/4.6 y navegación): 53 tareas hechas, con
  convergencia. Se prueba con `panel@seeker.test` (un afiliado por caso). Primera carga con 4G
  normal (8,1 Mb/s, 165 ms, sin caché): 2,9 s de 3 s, sin margen; filtros 0,7 s de 2 s.
- Feature 004 (`specs/004-affiliate-links`, Mis links 4.3/4.3b): 40 tareas hechas (2026-12-18), con
  convergencia. Mismos afiliados + "Sin links asignados"; QR e historias de los mocks son de
  prueba (no QR reales). Carga 2,9 s de 3 s; búsqueda ~30 ms. Copiar/compartir y aviso de pausa
  pasaron a `src/`; venues y eventos simulados, a `src/mocks/scopes.js`.
- Feature 005 (`specs/005-events-summary`, Eventos 4.7): 33 tareas hechas (2026-12-18). Suma
  `sections.events` a la configuración; Eventos no va en la barra inferior (`isInBottomNav: false`) y se
  llega desde "Ver todos los eventos" de Mi panel. Carga 2,9 s de 3 s; filtros 0,7 s.
- Feature 006 (`specs/006-affiliate-sales`, Ventas 4.4): 37 tareas hechas (2026-12-18). Ventas aparece solo con
  «Detalle por reserva» (sin ella, Eventos no enlaza a Ventas). `CustomRangeForm` y `ShortMoney` pasaron a
  `src/components`; el esquema del rango, a `src/utils/period.js`. Carga 2,9 s de 3 s; filtros 0,7 s.
- Feature 007 (`specs/007-affiliate-payments`, Pagos 4.5): 41 tareas hechas (2026-12-18); carga 2,9 s de 3 s. Datos para cobrar
  compartidos: `payout-country.js` en `src/config`, esquema en `src/utils`, campos en `src/components`; cuentas
  simuladas en `src/mocks/accounts.js` (el mock de Pagos necesita el rol). Probar con `panel@seeker.test`.
- Feature 008 (`specs/008-account-team`, Cuenta y equipo 4.8): 36 tareas hechas (2026-12-21); carga 2,9 s de 3 s. Cuenta de cobro y datos fiscales
  simulados compartidos con Pagos en `src/mocks/payout-accounts.js`; el rol llega en el contexto del gate. Encabezado: menos espacio entre 768 y
  1023 px por la sexta sección. La comparación con el Figma fue por medidas (sin cuota). Incluye
  Notificaciones del Figma; «Ver como afiliado» va aparte; "Editar datos" muestra el aviso provisional (pendiente de producto).
  Dudas de 4.8 ya cargadas en "Dudas afiliados" (2026-12-21): resueltas en "4.8 · Cuenta y equipo"; pendientes en "Cuenta y equipo".
- Antes de publicar: API real (contratos en espera), `X-Robots-Tag` y compresión en el servidor.
- Repo en `seekerparkingdev/portalafiliados` (`origin`, rama `master`) desde 2026-12-21; el anterior,
  `Tomasdmiguel/Afiliados`, quedó como remoto `old`. Pendiente de un admin: rama por defecto a `master`
  (hoy `feat/cuenta-y-equipo`, que después se borra) y crear `staging`. La cuenta `Tomasdmiguel` tiene push, no admin.

## Decisiones (y por qué)

- Solo frontend: el backend está en otro proyecto y es la autoridad de seguridad y datos.
- JavaScript + JSDoc, sin TypeScript: toolchain simple para un equipo de 1 a 3 devs.
- Arquitectura por features con aislamiento estricto: cada feature se puede mover o borrar
  sin efectos colaterales.
- Mocks por feature activados con `VITE_USE_MOCKS`: avanzar sin depender del backend.
- No es solo lectura: es un SaaS con login, activación por invitación, links, ventas, facturas
  (subida PDF + XML), pagos y equipo con roles (Admin, Finanzas, Lectura). Pantallas 4.0–4.8.
- Rutas públicas: login, activación (4.1) y `/r/:token` + PIN (vista compartida 5.x).
- `src/index.css` es el único CSS permitido (Tailwind 4 lo necesita como entrada).
- Commits y push los hace siempre el usuario.
- Documentos de Spec Kit siempre en español, con títulos incluidos (regla en `AGENTS.md`).
- Sesión en `src/lib/session-store.js` (la usan todas las features); login y activación en una
  sola feature, `auth`. Lo pendiente de diseño muestra un aviso provisional.
- Cerrar sesión es inmediato en el navegador y no espera al servidor; con "Recordarme", las demás
  pestañas siguen el cierre o el cambio de persona (cada una conserva su afiliado).

## Aprendizajes y errores a evitar

- `specify init` sin TTY falla al pedir confirmación: usar `--force --non-interactive`.
- React Router 8 eliminó `react-router-dom`: se instala e importa `react-router`.
- Figma: el MCP oficial agota su cuota (plan Starter); usar `figma-mcp-rs` (`npx figma-mcp-rs`, por
  stdio si no está en la sesión) con su plugin abierto en Figma Desktop ("plugin not connected" si
  no). Estados y errores: sección 6 de la página de Afiliados.
- No agregar UI fuera de la spec o del diseño sin preguntar (pasó con "Cerrar sesión").
- Los mocks se importan dentro de `if (import.meta.env.VITE_USE_MOCKS === 'true')`: en una función aparte
  quedan en el build de producción.
- Vite no permite dos `npm run dev` a la vez en este proyecto: para probar aparte, compilar con
  mocks en otra carpeta y servirla.
- `VITE_USE_MOCKS=true` en `.env` o `.env.local` mete los mocks en `npm run build`: usar
  `.env.development.local`, que solo aplica a `npm run dev`.
- TanStack Query pausa los pedidos sin conexión: `networkMode: 'always'` en `query-client.js`.
- Las funciones que no son componentes no van en `components/`: si sirven a varias features, en `src/utils/`
  (p. ej. `results-format.js`). `profile-name.js` de `auth` sigue ahí, sin decidir.
- Playwright: el navegador en caché (`chromium-1259`) se usa con `executablePath`; instalar `playwright`
  en el scratchpad, no en el repo.
- React Hook Form: `setFocus` no funciona después de `reset()`; usar `setValue`.
- La constitución la define el usuario; no proponer principios por cuenta propia.
- No suponer el alcance a partir de una sola pantalla: al principio se asumió "solo lectura"
  por los diseños 5.x y era incorrecto.

## Próximos pasos

- Pagos 007: convergencia (2026-12-21); T042 hecha ("RFC que no coincide") y T044 (aviso de guardado una sola vez); T043 queda para cuando cierre el backend (pedido 8 de su `contracts/api.md`). Cuenta y equipo (008): convergencia hecha (T037–T040) y correcciones de la revisión del PR #1 (T042–T051); T041 (comparar con la captura del Figma) cuando vuelva la cuota.
- Elegir test runner (probablemente Vitest + Testing Library).
