# Seeker Partners (Afiliados)

Portal web de los afiliados de Seeker (por ejemplo, Liverpool u Ocesa). Desde el portal, cada afiliado
comparte links de venta de estacionamiento por venue y evento, sigue sus ventas y comisiones, y gestiona
sus facturas, sus pagos y su equipo.

Este repo es **solo el frontend**. La API vive en `backoffice-backend` (rama `feature-portal-afiliados`),
que es la autoridad de los datos, los permisos y la seguridad.

## Módulos

| Módulo | Ruta | Spec | Estado |
|--------|------|------|--------|
| Ingreso, activación y recuperación (4.0–4.1) | `/ingresar`, `/activar`, `/recuperar-contrasena`, `/restablecer-contrasena` | [001](specs/001-portal-access/spec.md) | Conectado al backend |
| Vista compartida con PIN (5.x) | `/r/:token` | [002](specs/002-shared-results-view/spec.md) | Conectado al backend |
| Mi panel (4.2) | `/panel` | [003](specs/003-affiliate-dashboard/spec.md) | Con mocks |
| Mis links (4.3) | `/mis-links` | [004](specs/004-affiliate-links/spec.md) | Con mocks |
| Eventos (4.7) | `/eventos` | [005](specs/005-events-summary/spec.md) | Con mocks |
| Ventas (4.4) | `/ventas` | [006](specs/006-affiliate-sales/spec.md) | Con mocks |
| Pagos y facturas (4.5) | `/pagos` | [007](specs/007-affiliate-payments/spec.md) | Con mocks |
| Cuenta y equipo (4.8) | `/cuenta` | [008](specs/008-account-team/spec.md) | Con mocks |

Las rutas de ingreso y `/r/:token` son públicas. El resto requiere sesión.

## Stack

React 19 + Vite 8 (SPA) · Tailwind CSS 4 · JavaScript con JSDoc (sin TypeScript) · React Router 8 ·
TanStack Query · Zustand · React Hook Form + Zod · Axios · oxlint.

## Requisitos

- Node.js `^20.19` o `>=22.12` (lo pide Vite 8).
- Para usar la API real: el backend local (`backoffice-backend`, con Docker en `http://localhost`).

## Puesta en marcha

```bash
npm install
cp .env.example .env.development.local   # y ajustar las variables
npm run dev
```

### Variables de entorno

| Variable | Para qué sirve |
|----------|----------------|
| `VITE_USE_MOCKS` | `true` usa los datos simulados de cada feature, sin backend |
| `VITE_API_URL` | Base de la API con su prefijo, p. ej. `http://localhost/api/admin/v1/` |
| `VITE_API_PROXY` | Backend local para el proxy de desarrollo (evita CORS). Vacío: sin proxy |
| `VITE_COUNTRY` | País de la publicación: `mx` (por defecto) o `ar` |

Pon las variables en `.env.development.local`. Si van en `.env` o `.env.local`, los mocks entran al build de
producción. No se suben archivos `.env`, salvo `.env.example`.

### Con mocks

Con `VITE_USE_MOCKS=true` todas las cuentas usan la contraseña `Seeker2026demo`:

| Cuenta | Caso |
|--------|------|
| `panel@seeker.test` | Panel, links, eventos, ventas y pagos con datos |
| `varios@seeker.test` | Dos afiliados (Ocesa y Liverpool) |
| `cuenta@seeker.test` | Un afiliado con el rol Finanzas |
| `ninguno@seeker.test` | Sin afiliados |
| `suspendida@seeker.test` · `afiliado-suspendido@seeker.test` | Cuenta o afiliado suspendidos |
| `sinconexion@seeker.test` | Error de conexión |

Vista compartida: `/r/demo-publico` (público) y `/r/demo-pin` (PIN `482913`). Los demás casos están en
el `quickstart.md` de cada spec.

### Con el backend

Con `VITE_USE_MOCKS=false`. Los afiliados de prueba se crean y se activan desde ese mismo backend: el
backend local usa la base de develop con otra `APP_KEY`. Los emails de activación llegan a Mailpit
(`http://localhost:8025`).

## Comandos

```bash
npm run dev       # servidor de desarrollo
npm run lint      # oxlint
npm run build     # build de producción en dist/
npm run preview   # sirve el build
```

Todavía no hay tests automáticos: cada feature se valida con los escenarios de su `quickstart.md`.

## Estructura

```text
src/
├── app/          # router, proveedores, rutas protegidas y navegación
├── components/   # componentes compartidos
├── features/     # un módulo por feature: api, components, hooks, mocks, pages, schemas, store
├── hooks/  layouts/  lib/  mocks/  utils/   # lo que comparten varias features
└── index.css     # único CSS (Tailwind y tokens del tema)
specs/            # spec, plan, contrato y tareas de cada feature (GitHub Spec Kit)
```

Los datos van de componente a hook de la feature (TanStack Query), de ahí a `api/`, y de ahí a
`apiClient` o a los mocks.

## Cómo se trabaja

- Las features siguen [GitHub Spec Kit](https://github.com/github/spec-kit): spec → plan → tareas →
  implementación. Las reglas de arquitectura están en `.specify/memory/constitution.md`.
- Las convenciones, las reglas de dominio y los límites están en [AGENTS.md](AGENTS.md). El estado y las
  decisiones del proyecto están en [MEMORY.md](MEMORY.md).
- Código en inglés, y textos de UI y documentación en español (México/LatAm).
