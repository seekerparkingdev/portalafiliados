# MEMORY.md — Seeker Partners (Afiliados)

Memoria del proyecto entre sesiones. Máximo ~50 líneas: resume o elimina lo que ya no aporte.

## Estado actual

- Spec Kit con integración Claude (`.specify/`, `.claude/skills/speckit-*`); constitución v1.0.1.
- 001 ingreso y activación (4.0/4.1): cerrada (2026-12-21), conectada al backend real y probada por el usuario.
- 002 vista compartida (5.x): `/r/demo-publico`, `/r/demo-pin` (PIN `482913`). No usar `git stash pop` (stash viejo).
- 003 Mi panel, 004 Mis links, 005 Eventos, 006 Ventas, 007 Pagos y 008 Cuenta y equipo: hechas con mocks;
  se prueban con `panel@seeker.test`. Carga 2,9 s de 3 s en 4G (sin margen). Sus endpoints no existen
  todavía en el backend (404). Pendientes: 007 T043 (cuando cierre el backend) y 008 T041 (Figma, sin cuota).
- Backend: `Backend v2/backoffice-backend` (rama `feature-portal-afiliados`), Docker en `http://localhost`, Mailpit
  `localhost:8025`. Usa la base compartida de develop con otra `APP_KEY`: crear y activar afiliados con el mismo
  backend (si no, `validar` da 500 al descifrar la CLABE/CBU). Develop (seekerdev.com) tiene una versión vieja
  del portal. Detalle en `specs/001-portal-access/contracts/api.md`.
- Antes de publicar: API real del resto de las features, `X-Robots-Tag` y compresión en el servidor.
- Repo `seekerparkingdev/portalafiliados` (`origin`, rama `master`); el viejo quedó como `old`. Pendiente de un
  admin: rama por defecto a `master` y crear `staging` (`Tomasdmiguel` tiene push, no admin).

## Decisiones (y por qué)

- Solo frontend: el backend es la autoridad de seguridad y datos. JS + JSDoc, sin TypeScript (equipo chico).
- Features aisladas, mocks por feature con `VITE_USE_MOCKS`. `src/index.css` es el único CSS.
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
- Mocks importados dentro de `if (import.meta.env.VITE_USE_MOCKS === 'true')`; activarlos solo en
  `.env.development.local` (en `.env` o `.env.local` entran al build).
- Vite no permite dos `npm run dev`: para probar aparte, compilar con mocks en otra carpeta y servirla.
- TanStack Query: `networkMode: 'always'`. React Hook Form: `setFocus` no anda después de `reset()`.
- Funciones que no son componentes van en `src/utils/`, no en `components/`.
- Playwright: instalar en el scratchpad y usar `chromium-1259` con `executablePath`.
- La constitución la define el usuario. Antes de tocar el entorno del backend, confirmar a qué base apunta:
  la "local" es la de develop, y cambiar su cola o migrarla afecta a todos.

## Próximos pasos

- Elegir test runner (probablemente Vitest + Testing Library).
- Pedidos al backend: desplegar `feature-portal-afiliados` en develop; exigir razón social y RFC/CUIT al activar
  afiliados con comisión y factura; `datosCobroFaltantes` sin descifrar.
