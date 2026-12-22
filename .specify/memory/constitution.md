<!--
Sync Impact Report
- Version change: 1.0.1 → 2.0.0 (MAJOR, 2026-12-22): el principio VI pasa de "Mocks y desarrollo
  paralelo" a "Datos reales y mocks excepcionales". Todo el portal está conectado al backend: la capa
  `api/` ya no alterna con mocks, que solo se admiten mientras un endpoint no exista. Se ajustan la
  estructura de carpetas y la puerta de calidad sobre mocks. Plantillas sin cambios.

Informe anterior (1.0.1)
- Version change: 1.0.0 → 1.0.1 (PATCH, 2026-12-16): en el principio I, "React Router DOM" pasa a
  "React Router (paquete `react-router`)", porque `react-router-dom` se eliminó en la versión 8.
  Sin cambios de reglas ni de plantillas.

Informe anterior (1.0.0)
- Version change: (plantilla sin completar) → 1.0.0
- Principios definidos (nuevos):
  I. Stack tecnológico inmutable
  II. JavaScript exclusivo con contratos JSDoc
  III. Estilos exclusivamente con Tailwind CSS
  IV. Arquitectura feature-based con aislamiento estricto
  V. Gestión de estado y separación de responsabilidades
  VI. Mocks y desarrollo paralelo
  VII. Calidad de UI, seguridad y accesibilidad
- Secciones añadidas: Estructura de carpetas de referencia; Puertas de calidad y verificación;
  Governance
- Secciones eliminadas: ninguna
- Plantillas revisadas: .specify/templates/plan-template.md, spec-template.md,
  tasks-template.md: ✅ sin cambios requeridos (leen la constitución en tiempo de ejecución)
- TODOs diferidos: ninguno en este documento. Brechas del repositorio actual frente a la
  constitución (dependencias, jsconfig.json, alias @/, src/App.css) se listan en el resumen
  como acciones siguientes.
-->
# Seeker Partners Frontend Constitution

Constitución técnica del frontend de un SaaS / dashboard privado, desarrollado por un equipo
pequeño (1 a 3 desarrolladores). Los principios son estrictos, verificables y no negociables:
cualquier excepción MUST justificarse por escrito en el plan de la feature.

## Core Principles

### I. Stack tecnológico inmutable

El stack es fijo; añadir, sustituir o eliminar una pieza requiere una enmienda (MAJOR).

- **Framework y build**: React (v18+) con Vite, en modo SPA / Client-Side Rendering. Prohibido
  SSR, SSG o meta-frameworks (Next.js, Remix, etc.).
- **Routing**: React Router (paquete `react-router`) con `createBrowserRouter`. Toda página MUST cargarse con
  `React.lazy` y renderizarse dentro de `Suspense` (code-splitting obligatorio).
- **Server state**: TanStack Query (`@tanstack/react-query`) para TODAS las peticiones HTTP,
  caché, paginación y mutaciones.
- **Client state**: Zustand, únicamente para sesión (auth) y preferencias globales de UI
  (p. ej. sidebar, tema).
- **Formularios y validación**: React Hook Form + esquemas Zod vía `@hookform/resolvers/zod`.
- **Cliente HTTP**: una única instancia de Axios en `src/lib/api-client.js`, con interceptores
  para inyectar el token JWT y manejar globalmente los errores 401. Prohibido instanciar otro
  cliente Axios o usar `fetch` directamente.

**Razón**: un equipo pequeño necesita un stack predecible y sin solapamientos; una sola forma
de hacer cada cosa reduce decisiones, revisiones y deuda técnica.

### II. JavaScript exclusivo con contratos JSDoc

- El código MUST escribirse en JavaScript moderno (ES2022+), solo en archivos `.js` y `.jsx`.
- Queda prohibido introducir TypeScript: archivos `.ts`/`.tsx`, `interface`/`type` de TS,
  `tsconfig.json` con fines de compilación o compilación con `tsc`.
- Los contratos de datos MUST documentarse con JSDoc (`@typedef`, `@param`, `@returns`) y los
  esquemas Zod de la feature; el autocompletado del IDE se apoya en `jsconfig.json`, que MUST
  definir el alias `@/` → `src/`.

**Razón**: mantener la toolchain simple sin renunciar a contratos explícitos y a la ayuda del
IDE.

### III. Estilos exclusivamente con Tailwind CSS

- Los estilos MUST expresarse con clases utilitarias de Tailwind CSS en el JSX.
- Prohibido crear archivos `.css` por componente, CSS Modules (`*.module.css`) y librerías
  CSS-in-JS (styled-components, Emotion, etc.). Solo se permite el CSS global de entrada que
  importa Tailwind y define tokens del tema (`src/index.css`).
- Prohibidos los valores arbitrarios (p. ej. `w-[347px]`) salvo caso justificado con un
  comentario en el código; los valores recurrentes MUST convertirse en tokens del tema.

**Razón**: un único sistema de estilos garantiza consistencia visual y evita CSS muerto.

### IV. Arquitectura feature-based con aislamiento estricto

- El código de negocio MUST organizarse en `src/features/<nombre-feature>/`, con las
  subcarpetas `api/`, `components/`, `hooks/`, `mocks/`, `pages/`, `schemas/` y `store/`
  (solo las que se necesiten).
- Una feature MUST NOT importar archivos de otra feature. Todo recurso usado por 2 o más
  features MUST promoverse a la carpeta global correspondiente de `src/`.
- Los imports entre carpetas MUST usar el alias `@/` (p. ej. `@/components/Button`). Prohibidos
  los imports relativos de más de un nivel (`../../`); se permiten `./` y `../`.

**Razón**: el aislamiento permite desarrollar, mover o eliminar una feature sin efectos
colaterales.

### V. Gestión de estado y separación de responsabilidades

- Prohibido usar `useEffect` + `fetch`/`axios` en componentes para obtener datos del servidor.
  Toda operación remota MUST encapsularse en custom hooks (basados en TanStack Query) dentro
  de `features/<nombre>/hooks/`, que consumen funciones de `features/<nombre>/api/`.
- Prohibido duplicar server state (datos de la API) en Zustand o en `useState`.
- Las páginas (`pages/`) coordinan hooks y layouts. Los componentes (`components/`) son
  mayormente presentacionales: reciben datos y callbacks por props y no llaman a la API.

**Razón**: una sola fuente de verdad para datos remotos elimina inconsistencias de caché y
simplifica los componentes.

### VI. Datos reales y mocks excepcionales

- La capa `api/` de cada feature MUST usar el `apiClient` real y validar las respuestas con los
  esquemas Zod de la feature.
- Un mock solo se admite mientras un endpoint no exista en el backend. MUST vivir en
  `src/features/<feature>/mocks/<nombre>.mock.js`, activarse con `VITE_USE_MOCKS`, respetar los
  esquemas Zod y borrarse al conectar la feature.
- Prohibido hardcodear arrays o datos falsos en archivos `.jsx`.

**Razón**: con el backend disponible, mantener dos fuentes de datos duplica trabajo y esconde
diferencias con el contrato real.

### VII. Calidad de UI, seguridad y accesibilidad

- Toda vista que consuma una query MUST implementar explícitamente tres estados visuales:
  carga (`isLoading`), error (`isError`) y vacío.
- Todas las rutas privadas MUST declararse en `src/app/router.jsx` como hijas de
  `<ProtectedRoute />` y `<DashboardLayout />`. Las rutas públicas (login, acceso por link)
  MUST declararse fuera de ese árbol de forma explícita.
- Accesibilidad básica obligatoria: `aria-label` en todo botón de solo ícono y `<label>`
  asociado a cada input (o `aria-label`/`aria-labelledby` cuando no haya label visible).

**Razón**: estados explícitos y rutas protegidas centralizadas evitan pantallas rotas y
accesos no controlados; la accesibilidad es un requisito mínimo, no un extra.

## Estructura de carpetas de referencia

```text
src/
├── app/          # router.jsx, providers (QueryClient, Router)
├── assets/
├── components/   # UI genérica reutilizable
├── config/
├── features/
│   └── <nombre-feature>/
│       ├── api/ components/ hooks/ mocks/ pages/ schemas/ store/
├── hooks/        # hooks genéricos
├── layouts/      # DashboardLayout
├── lib/          # api-client.js, query-client, etc.
├── mocks/        # utilidades de los mocks excepcionales (principio VI)
└── utils/
```

Crear una carpeta global nueva en `src/` requiere una enmienda (MINOR).

## Puertas de calidad y verificación

Antes de mergear, cada cambio MUST cumplir:

- `npm run lint` y `npm run build` sin errores.
- Sin archivos `.ts`/`.tsx`, `*.module.css`, CSS por componente ni dependencias CSS-in-JS.
- Sin imports entre features ni imports relativos `../../`.
- Sin `useEffect` con `fetch`/`axios` en componentes, ni llamadas HTTP fuera de
  `src/lib/api-client.js` y las carpetas `api/`.
- Sin datos falsos en `.jsx`; mocks solo para endpoints que no existen, alineados con sus esquemas Zod.
- Estados de carga, error y vacío presentes en cada vista con queries.
- Rutas privadas bajo `<ProtectedRoute />` + `<DashboardLayout />`.

Siempre que sea posible, estas reglas SHOULD automatizarse con reglas de lint (oxlint) para
que su verificación no dependa solo de la revisión manual.

## Governance

- Esta constitución prevalece sobre cualquier otra práctica del proyecto. Cada `/speckit-plan`
  MUST incluir un "Constitution Check" y documentar cualquier desviación con su justificación.
- **Enmiendas**: se proponen como cambio a este archivo con su motivación y se aprueban en
  revisión por al menos otro integrante del equipo (o por el responsable del proyecto si el
  equipo es de una sola persona).
- **Versionado** (SemVer): MAJOR al eliminar o redefinir un principio o cambiar el stack;
  MINOR al añadir un principio, sección o carpeta global, o ampliar materialmente una guía;
  PATCH para aclaraciones y redacción.
- **Cumplimiento**: toda revisión de código MUST verificar los principios I–VII y las puertas
  de calidad.

**Version**: 2.0.0 | **Ratified**: 2026-12-15 | **Last Amended**: 2026-12-22
