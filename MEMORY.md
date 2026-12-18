# MEMORY.md — Seeker Partners (Afiliados)

Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.

## Estado actual

- Base técnica lista (rutas, sesión, cliente HTTP, tokens, componentes) login (4.0) y activación (4.1) con mocks.
- Spec Kit instalado con integración Claude (`.specify/`, `.claude/skills/speckit-*`).
- Constitución v1.0.1 (2026-12-16) en `.specify/memory/constitution.md`.
- Feature 001 (`specs/001-portal-access`): spec de ingreso 4.0 + activación 4.1, solo maquetación
  con mocks. Las 120 tareas están hechas, incluida la fase 5 (selector de afiliado y menú del
  encabezado para cambiar de afiliado y cerrar sesión, 2026-12-17). Recuperar contraseña: ya está en la
  spec (historia 6, FR-029 a FR-035) y terminada (fases 9 a 11). La regla de contraseña
  (8 + mayúsculas) ya es la misma en la activación. Activación de Argentina (FR-036 a FR-039; país por variable de
  entorno `mx`/`ar`, un despliegue por país): terminada (fases 12 y 13); se prueba con `VITE_COUNTRY=ar`. Lo que cambia por país está en `payout-country.js`. Variantes por rol de la activación (FR-018, FR-019, FR-044 a FR-046; Figma 8185:56091): terminadas (fases 17 y 18, 2026-12-17); se prueban con `demo-lectura`, `demo-datos-cargados` y `demo-datos-simultaneos`.
- Feature 002 (`specs/002-shared-results-view`), vista compartida con PIN (5.x): las 34 tareas están hechas
  (2026-12-17): resultados, PIN, bloqueo y link no disponible; se prueban en `/r/demo-publico` y `/r/demo-pin` (PIN `482913`). La velocidad (SC-001) se mide con 4G normal: 2,5 s. Antes de publicar: API real, `X-Robots-Tag` y compresión en el servidor. El stash "Vista compartida (spec 002)" es una versión anterior: no usar `git stash pop`.
- Feature 003 (`specs/003-affiliate-dashboard`), Mi panel (4.2 y 4.6) con la navegación del portal: spec escrita
  (2026-12-17), sin aclaraciones pendientes, plan con agregados aprobados y 37 de 49 tareas hechas (fases 1 a 6: resultados, link, navegación y filtros, 2026-12-18). Sigue la fase 7 (pagos). Se prueba con `panel@seeker.test` (un afiliado por caso). Primera carga con 4G: 2,5 s de 3 s. Es la feature activa.
- Repo con remoto en GitHub (`origin`, rama `master`).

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
- Figma: el MCP oficial agota su cuota (plan Starter); usar `figma-mcp-rs` (`npx figma-mcp-rs`)
  con su plugin abierto en Figma Desktop; si no está registrado en la sesión, se le habla por stdio. Estados y errores: sección 6 de la página de Afiliados.
- No agregar UI fuera de la spec o del diseño sin preguntar (pasó con "Cerrar sesión").
- Vite no permite dos `npm run dev` a la vez en este proyecto: para probar aparte, compilar con
  mocks en otra carpeta y servirla.
- `VITE_USE_MOCKS=true` en `.env` o `.env.local` mete los mocks en `npm run build`: usar
  `.env.development.local`, que solo aplica a `npm run dev`.
- TanStack Query pausa los pedidos sin conexión: `networkMode: 'always'` en `query-client.js`.
- Las funciones que no son componentes no van en `components/`: si sirven a varias features, en `src/utils/`
  (p. ej. `results-format.js`). `payout-country.js` y `profile-name.js` de `auth` siguen ahí, sin decidir.
- Figma: si `figma-mcp-rs` responde "plugin not connected", hay que abrir su plugin en Figma Desktop; sin eso no hay diseño.
- Playwright: el navegador en caché (`chromium-1259`) se usa con `executablePath`; instalar `playwright` en el scratchpad, no en el repo.
- React Hook Form: `setFocus` no funciona después de `reset()`; usar `setValue`.
- La constitución la define el usuario; no proponer principios por cuenta propia.
- No suponer el alcance a partir de una sola pantalla: al principio se asumió "solo lectura"
  por los diseños 5.x y era incorrecto.

## Próximos pasos

- `/speckit-specify` por feature (4.2 panel, 4.3 links, 4.7
  eventos, 4.4 ventas, 4.5 pagos, 4.6 cuenta).
- Elegir test runner (probablemente Vitest + Testing Library).
