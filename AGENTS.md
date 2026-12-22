# AGENTS.md — Seeker Partners (Afiliados)

Portal web (SaaS privado) para afiliados de Seeker (p. ej. Liverpool, Ocesa): comparten links
de venta de estacionamiento por venue y evento, siguen sus ventas y comisiones, y gestionan
facturas, pagos y su equipo. Este repo es **solo frontend**; el backend vive en otro proyecto.

Módulos: ingreso y activación (4.0–4.1) · panel (4.2) · links (4.3) · eventos (4.7) ·
ventas (4.4) · pagos y facturas (4.5) · móvil (4.6) · cuenta y equipo (4.8) · vista compartida
con PIN `/r/:token` (5.x). El detalle de cada pantalla vive en `specs/<feature>/spec.md`.

## Stack y estructura

- React 19 + Vite 8 (SPA, CSR), Tailwind CSS 4, JavaScript (`.js`/`.jsx`), oxlint.
- React Router 8 (`react-router`), TanStack Query, Zustand, React Hook Form + Zod, Axios. Ver
  `.specify/memory/constitution.md`.
- `.specify/memory/constitution.md`: reglas de arquitectura obligatorias (fuente de verdad).
- `.specify/` y `.claude/skills/speckit-*`: GitHub Spec Kit (specs, planes, tareas).
- `specs/<feature>/`: spec, plan y tareas de cada feature (los crea Spec Kit).
- `MEMORY.md`: memoria del proyecto entre sesiones.
- `src/features/<feature>/{api,components,hooks,mocks,pages,schemas,store}`: código por
  dominio. Lo compartido va en `src/{app,components,config,hooks,layouts,lib,mocks,utils}`.

## Comandos

```bash
npm install
npm run dev       # servidor de desarrollo
npm run lint      # oxlint
npm run build     # build de producción
npm run preview   # sirve el build
```

El desarrollo necesita el backend local (`VITE_API_URL`): los mocks se borraron el 2026-12-22, salvo el de
liquidaciones y facturas, que no tienen backend ni ruta. Aún no hay test runner.

## Convenciones

- Código, nombres de variables y funciones en inglés; textos de UI en español (México/LatAm);
  comentarios en español.
- Documentos de Spec Kit (spec, plan, research, data-model, contratos, quickstart, tareas y
  checklists) siempre en español, incluidos títulos y etiquetas aunque la plantilla esté en
  inglés (p. ej. "Dado / Cuando / Entonces", "DEBE"). Se mantienen igual los nombres de archivo,
  los identificadores (`FR-001`, `SC-001`, `US1`, `T001`, `[P]`) y `[NEEDS CLARIFICATION]`.
- Componentes en `PascalCase.jsx`, hooks `useAlgo.js`, mocks `<nombre>.mock.js`.
- Imports con alias `@/`; nunca `../../`.
- Contratos de datos con JSDoc `@typedef` + esquemas Zod en `schemas/`.
- Estilos solo con clases de Tailwind; `src/index.css` es el único CSS.
- Flujo de datos: componente → hook de la feature (TanStack Query) → `api/` → `apiClient`
  (`src/lib/api-client.js`).

## Reglas de dominio / trampas conocidas

- **Roles** (Admin, Finanzas, Lectura): Admin todo; Finanzas sube facturas y edita datos de
  cobro; Lectura solo ve. La UI oculta lo que el rol no puede hacer, pero el permiso real lo
  valida la API.
- **Lo configura Seeker, no el afiliado**: qué secciones ve cada afiliado (p. ej. "detalle por
  reserva" en Ventas) y su alcance (venues/eventos). La UI se adapta a lo que habilite la API.
- **Montos**: sin service charge por defecto; nunca mostrar el % ni la base de la comisión.
  "Por confirmar" = comisiones de eventos sin check-in o dentro de las 48 h.
- **Privacidad**: el cliente final siempre se muestra enmascarado (como lo entregue la API);
  nunca mostrar, guardar ni loguear sus datos personales, ni contraseñas, PIN o tokens.
- **Seguridad en el backend**: bloqueo tras 5 intentos fallidos (15 min) en login y PIN,
  vencimiento de invitaciones y links, espera de 24 h al cambiar la cuenta de cobro. El
  frontend solo refleja esos estados; lo que un usuario no debe ver no debe llegar al
  navegador (no ocultarlo solo con CSS/JS).
- **Rutas**: login, activación (4.1) y `/r/:token` son públicas; el resto va dentro de
  `<ProtectedRoute />` + `<DashboardLayout />`.
- **Multi-afiliado**: un usuario puede pertenecer a varios afiliados; todo lo que se pide a
  la API depende del afiliado seleccionado.
- La imagen de "historia" (4.3b) y la gestión de links compartidos (sección 1.3) los resuelve
  el backend/admin de Seeker, no este repo.
- Las cifras las calcula la API; el frontend solo las formatea (`Intl`, MXN) y muestra periodo
  y última actualización.

## Forma de trabajar

- Features nuevas: seguir Spec Kit (`/speckit-specify` → `/speckit-plan` → `/speckit-tasks` →
  `/speckit-implement`) y respetar la constitución.
- Cambios a una feature ya especificada (incluidos los pedidos sueltos del usuario): nunca editar
  el código primero. Se actualiza la spec (`/speckit-clarify` o `/speckit-specify`), después el
  plan si lo afecta, se agregan las tareas (`/speckit-tasks` o `/speckit-converge`) y recién ahí
  se implementa con `/speckit-implement`.
- Todo lo visible para el usuario viene de un requisito de la spec o del diseño. Si hace falta
  algo más, se lista como "Agregado" en el plan y se pregunta antes de crear las tareas. Cada
  tarea de una historia indica su requisito (`FR-xxx`), y `/speckit-analyze` reporta las que no.
- Cambios de más de un archivo o que toquen arquitectura: proponer un plan corto antes de
  editar.
- Cambios pequeños y enfocados; no refactorizar lo que no se pidió.
- Al terminar: explicar qué cambió, por qué y cómo se verificó; actualizar `MEMORY.md` si hubo
  decisiones, aprendizajes o cambio de estado.

## Límites

- ✅ Siempre: seguir la constitución; validar las respuestas con los esquemas Zod; implementar
  estados de carga, error y vacío; pasar lint y build; responder en español.
- ⚠ Pregunta antes: instalar o quitar dependencias; crear carpetas globales nuevas en `src/`;
  cambiar el contrato de datos con la API o los esquemas; modificar la constitución o
  `.specify/`; borrar archivos.
- 🚫 Nunca: hacer `git commit` o `push` (lo hace el usuario); introducir TypeScript, CSS por
  componente o CSS-in-JS; hardcodear datos falsos en `.jsx`; exponer datos de clientes,
  contraseñas, PIN o tokens; mostrar el % o la base de la comisión; subir secretos o `.env`.

## Verificación

1. `npm run lint` y `npm run build` sin errores.
2. `npm run dev` con el backend local y probar el flujo en el navegador, incluidos los estados
   de carga, error y vacío, cada rol (Admin, Finanzas, Lectura) y la vista móvil (< 768 px).
3. Revisar el checklist de "Puertas de calidad" de la constitución.
