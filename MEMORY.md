# MEMORY.md — Seeker Partners (Afiliados)

Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.

## Estado actual

- Spec Kit con integración Claude (`.specify/`, `.claude/skills/speckit-*`); constitución v2.0.0.
- 001 ingreso y activación (4.0/4.1): cerrada (2026-12-21), conectada al backend real y probada por el usuario.
- 002 vista compartida (5.x): conectada al contrato del backend (su Phase 17) el 21-dic.
  Probada contra el backend con PIN y link público. No usar `git stash pop`.
- 003 Mi panel (4.2/4.6): conectada y probada con el backend real el 2026-12-22 (su Phase 18).
  Falta medir la velocidad con el backend desplegado: contra la base de develop tarda ~11 s por la red.
- 004 Mis links (4.3): conectada y probada con el backend el 2026-12-22 (sus Phases 19 a 21); falta probar el QR en PNG
  y la historia. Desde el 22-dic la historia se genera en la cola: 202 y aviso por Reverb (`src/lib/realtime.js`, 004 D16),
  probado con API y WebSocket simulados. Falta T060 en develop; el Docker local no emite avisos (`BROADCAST_CONNECTION=log`).
- Los porcentajes del backend llegan en % (12.5 es 12,5 %). Con acortador, `updated_at` será la hora de los clicks: ahí
  revisar «actualizado hace…» en 002 y 003 (hoy cuenta desde que llegan las cifras).
- 005 Eventos (4.7): conectada y probada con el backend el 2026-12-22 (sus Phases 22 y 23).
  El front exige `with_service_charge` y `with_extras` en `me`: publicar antes el backend.
- 006 Ventas (4.4): conectada y probada con el backend el 2026-12-22 (su Phase 24).
- 007 Pagos: etapa 1 (montos, cuenta de cobro, datos para cobrar y `/confirmar-cuenta`) conectada y probada con el
  backend el 2026-12-22. Liquidaciones y facturas (`settlements*`, `SettlementsPage`) quedan en el código sin
  ruta hasta que exista Finanzas (decisión del usuario; T043 va con eso).
- 008 Cuenta y equipo: código conectado al contrato el 2026-12-22 (Phase 26 del backend) y probado con mocks. Falta
  probarla con el backend (T061): antes hay que correr su migración `agregar_avisos_a_afiliados_usuarios`. Los avisos
  solo se guardan: los emails no existen. Pendiente T041 (Figma, sin cuota). Carga 2,9 s de 3 s en 4G (sin margen).
- El backend manda las horas en hora de Argentina, sin zona: `expires_at` se convierte al país (007 D17).
- Backend: `Backend v2/backoffice-backend` (rama `feature-portal-afiliados`), Docker en `http://localhost`, Mailpit
  `localhost:8025`. Usa la base compartida de develop con otra `APP_KEY`: crear y activar afiliados con el mismo
  backend (si no, `validar` da 500 al descifrar la CLABE/CBU). Develop (seekerdev.com) tiene una versión vieja
  del portal. Detalle en `specs/001-portal-access/contracts/api.md`.
- Antes de publicar: `VITE_REVERB_APP_KEY` en cada entorno; API real del resto de las features, `X-Robots-Tag` y compresión en el servidor.
- Repo `seekerparkingdev/portalafiliados` (`origin`, rama `master`); el viejo quedó como `old`. Pendiente de un
  admin: rama por defecto a `master` y crear `staging` (`Tomasdmiguel` tiene push, no admin).

## Decisiones (y por qué)

- Solo frontend: el backend es la autoridad de seguridad y datos. JS + JSDoc, sin TypeScript (equipo chico).
- Mocks borrados el 2026-12-22 (están en git, commit `dc1dd45`): todo va contra la API. Queda solo
  `settlements.mock.js`, autónomo (`ACTIVE_CASE` elige el caso), hasta que exista Finanzas.
- `laravel-echo` y `pusher-js` (22-dic, elegidos por el usuario): excepción al stack en el plan de 004; la constitución no se tocó.
- Features aisladas. `src/index.css` es el único CSS.
- Rutas públicas: login, activación, recuperación y `/r/:token`. Roles Admin, Finanzas, Lectura.
- Commits y push los hace el usuario. Documentos de Spec Kit en español, títulos incluidos.
- Sesión en `src/lib/session-store.js`; ingreso, activación y recuperación en la feature `auth`.
- Mensajes por estado HTTP + `codigo` del backend, no por su texto (D30).
- Paso 2 de la activación: datos de Seeker y ya cargados como campos deshabilitados; sin razón social o
  RFC/CUIT, aviso «Tus datos fiscales serán completados por Seeker…» (documento funcional, 2026-12-21).

## Aprendizajes y errores a evitar

- `specify init` sin TTY: `--force --non-interactive`. React Router 8: importar `react-router`.
- Figma: usar `figma-mcp-rs` con su plugin abierto en Figma Desktop (el MCP oficial agota la cuota).
- No agregar UI fuera de la spec o del diseño sin preguntar. No suponer el alcance por una pantalla.
- Vite no permite dos `npm run dev` ni dos `preview`: para probar aparte, compilar en otra carpeta y servirla. Contra
  la API, pasar `VITE_API_URL` al compilar (solo está en `.env.development.local`).
- TanStack Query: `networkMode: 'always'`. React Hook Form: `setFocus` no anda después de `reset()`.
- Funciones que no son componentes van en `src/utils/`, no en `components/`.
- Playwright: instalar en el scratchpad y usar `chromium-1259` con `executablePath`.
- Si en local no llega un email, el `queue-worker` del Docker se cayó: reiniciar el contenedor de la app (con OK: procesa
  la cola de develop).
- La constitución la define el usuario. Antes de tocar el entorno del backend, confirmar a qué base apunta:
  la "local" es la de develop, y cambiar su cola o migrarla afecta a todos.

## Próximos pasos

- Elegir test runner (probablemente Vitest + Testing Library).
- Pedidos al backend: desplegar `feature-portal-afiliados` en develop; exigir razón social y RFC/CUIT al activar
  afiliados con comisión y factura; `datosCobroFaltantes` sin descifrar.
