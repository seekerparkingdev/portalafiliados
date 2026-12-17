# Plan de implementación: Vista compartida de resultados

**Rama**: `002-shared-results-view` | **Fecha**: 2026-12-17 | **Spec**: [spec.md](./spec.md)

**Entrada**: `specs/002-shared-results-view/spec.md`

## Resumen

Construir la página pública `/r/:token` con datos simulados: ingreso con PIN, resultados, bloqueo y link no disponible. Va en una feature nueva, `src/features/shared-view`, separada de `auth`: no usa la sesión del portal ni la modifica. Los datos pasan por una capa `api/` que hoy responde con mocks y después con el backend.

### Qué se construye y qué no

| Parte | En este plan |
|-------|--------------|
| Ingreso con PIN, con error y bloqueo | Sí |
| Resultados: indicadores, desglose, período y actualización automática | Sí |
| Link no disponible, carga, error y sin actividad | Sí |
| Versión para celular | Sí, la definimos nosotros |
| Etiqueta `noindex` en la página | Sí |
| Encabezado `noindex` en la respuesta y dominio de `/r/` | **No**: dependen del servidor donde se publique |
| Historia 5, FR-025 a FR-029: configuración, token, bloqueo por IP y registro de accesos | **No**: son del backoffice y el backend. Los mocks simulan su efecto |

## Contexto técnico

**Lenguaje/Versión**: JavaScript ES2022+ (`.js`/`.jsx`) con JSDoc; React 19.3

**Dependencias principales**: las ya instaladas (React Router 8, TanStack Query 5, React Hook Form 7, Zod 4, Axios 1, Tailwind CSS 4). **No se agrega ninguna.**

**Almacenamiento**: el permiso de acceso en `sessionStorage`; el estado de los mocks en `localStorage`. El PIN no se guarda

**Pruebas**: sin test runner; `npm run lint`, `npm run build` y validación manual con [quickstart.md](./quickstart.md)

**Plataforma**: navegadores modernos de escritorio y móvil, desde 320 px

**Tipo de proyecto**: aplicación web, solo frontend (SPA)

**Rendimiento**: resultados en menos de 3 s con una conexión móvil normal (SC-001); la página se descarga por separado del portal

**Restricciones**: sin backend; nada que el link no permita ver llega al navegador (FR-016); el token es secreto (FR-024)

**Alcance**: 1 ruta con 5 vistas (PIN, resultados, no disponible, carga y error)

No quedan puntos por aclarar.

## Verificación de la constitución

*Puerta: debe cumplirse antes de la investigación y revisarse después del diseño.*

| Principio | Antes | Después | Cómo se cumple |
|-----------|-------|---------|----------------|
| I. Stack | ✅ | ✅ | Sin dependencias nuevas; página con `React.lazy`; una sola instancia de Axios |
| II. JavaScript y JSDoc | ✅ | ✅ | Esquemas Zod y `@typedef` en la feature |
| III. Solo Tailwind | ✅ | ✅ | Dos colores nuevos como tokens (`#495564`, texto del encabezado; `#f0f2f6`, fondo de la barra y separadores); la barra se dibuja con SVG, sin estilos en línea (D7) |
| IV. Features aisladas | ✅ | ✅ | No importa nada de `auth`; lo que usan las dos pasa a `src/` (D8) |
| V. Estado | ✅ | ✅ | Los resultados viven solo en TanStack Query; el permiso de acceso no es dato del servidor en caché (D3) |
| VI. Mocks | ⚠️ | ⚠️ | Una excepción justificada en "Complejidad". El resto, en la feature, validados con Zod y elegidos con `VITE_USE_MOCKS` |
| VII. UI y rutas | ✅ | ✅ | Carga, error y vacío; ruta pública declarada fuera de `ProtectedRoute` |

Una excepción, justificada en [Complejidad](#complejidad). La constitución no se modifica.

## Estructura del proyecto

### Documentación

```text
specs/002-shared-results-view/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/api.md            # Operaciones del visitante que simulan los mocks
└── tasks.md                    # Lo crea /speckit-tasks
```

### Código

```text
src/
├── app/
│   ├── pages.js                # + SharedViewPage
│   └── router.jsx              # + /r/:token, pública
├── components/
│   ├── CodeField.jsx           # + variante centrada, sin etiqueta visible
│   └── StatusCard.jsx          # + opción sin logo
├── index.css                   # + 2 colores
├── lib/api-client.js           # + pedidos sin la sesión del portal
├── mocks/simulate-latency.js   # movido desde auth
├── utils/results-format.js     # cifras, período y "hace 5 min"
└── features/shared-view/
    ├── api/shared-view.api.js
    ├── components/
    │   ├── SharedViewLayout.jsx    # encabezado, noindex y contenido
    │   ├── PinForm.jsx
    │   ├── ResultsView.jsx         # título, período, indicadores, desglose y pie
    │   ├── ResultsKpis.jsx
    │   ├── ResultsBreakdown.jsx
    │   └── UnavailableNotice.jsx
    ├── hooks/
    │   ├── useSharedView.js        # consulta el link
    │   ├── useSharedResults.js     # consulta y actualiza los resultados
    │   ├── useVerifyPin.js
    │   ├── useSharedAccess.js      # permiso de esta pestaña
    │   └── useNow.js               # mantiene al día "hace 5 min"
    ├── mocks/
    │   ├── shared-view.mock.js
    │   └── shared-view-state.js    # intentos y bloqueos simulados
    ├── pages/SharedViewPage.jsx    # decide qué vista mostrar
    └── schemas/shared-view.schema.js
```

**Decisión de estructura**: una feature propia, porque no comparte sesión, usuario ni afiliado con `auth`. `SharedViewLayout` queda en la feature: ninguna otra pantalla usa ese encabezado. No hay carpetas globales fuera de las previstas: `src/mocks/` y `src/utils/` ya figuran en la constitución, aunque todavía no existían; el usuario aprobó crearlas (2026-12-17).

## Qué vista se muestra

En este orden; la primera condición que se cumple decide.

| # | Condición | Vista |
|---|-----------|-------|
| 1 | El link, el PIN o los resultados responden `SHARED_VIEW_UNAVAILABLE` | No disponible |
| 2 | Falla el link sin una respuesta anterior, o fallan los resultados sin cifras previas, salvo con `PIN_REQUIRED` | Error con "Reintentar" |
| 3 | El link pide PIN y esta pestaña no tiene permiso vigente | Ingreso con PIN |
| 4 | Hay resultados | Resultados, aunque falle una actualización |
| 5 | Cualquier otro caso | Carga |

Si falla la conexión al validar el PIN, se sigue en el ingreso con el aviso de error y los dígitos escritos.

Si los resultados responden `PIN_REQUIRED`, se borra el permiso y se vuelve a consultar el link, lo que lleva al caso 3.

## Comportamiento responsivo

| Ancho | Ingreso con PIN | Resultados |
|-------|-----------------|------------|
| Menos de 640 px | Tarjeta a todo el ancho con 16 px de margen; las casillas se reparten el espacio | Período debajo del título; un indicador por fila; en el desglose, la barra y la cantidad van debajo del nombre |
| 640 a 1023 px | Tarjeta de 412 px centrada | Indicadores en 2 columnas (3 si son tres); desglose en una línea |
| Desde 1024 px | Como el diseño | Como el diseño: todos los indicadores en una fila, contenido de 1036 px |

Con cinco indicadores, las cifras bajan de 30 a 20 px desde 1024 px, para que un monto de millones con centavos entre en una línea.

## Cambios en lo ya construido

| Qué | Dónde | Efecto en lo actual |
|-----|-------|---------------------|
| Opción para pedir datos sin enviar la sesión del portal | `api-client.js` | Ninguno: los pedidos actuales no la usan |
| Variante centrada de las casillas (48 × 58 px, etiqueta solo para lectores de pantalla) | `CodeField.jsx` | Ninguno: recuperar contraseña usa la actual |
| Opción sin logo, porque ya está en el encabezado, y foco al título cuando reemplaza a otra vista | `StatusCard.jsx` | Ninguno |
| `simulateLatency` pasa a `src/mocks/` | Los mocks de `auth` cambian su import | Ninguno visible |

Al cerrar se repiten los escenarios de recuperar contraseña de la spec 001.

## Orden de construcción

1. **Base**: cliente HTTP, componentes compartidos, colores, esquemas, API, mocks, encabezado y ruta.
2. **Historia 1**: resultados con link público. Es la primera entrega.
3. **Historia 2**: ingreso con PIN y permiso de la pestaña.
4. **Historia 3**: bloqueo con 5 fallos seguidos; las casillas siguen activas.
5. **Historia 4**: link no disponible, también con la página abierta.
6. **Cierre**: accesibilidad, anchos, comparación con Figma y escenarios de la spec 001 afectados.

## Agregados

Ninguno pendiente de aprobar. Lo que no está en el diseño ya figura en la spec: "Ver todos", "Todavía no hay reservas en este período.", "actualizado hace un momento" y "Verificando…".

## Diferencias con el diseño

| Diseño | Se usa | Motivo |
|--------|--------|--------|
| Aviso del PIN y pie en `#737373` | `ink-muted` (`#6b6b6b`), que ya existe | Sobre el fondo gris, el original no llega al contraste mínimo de 4.5:1 |
| Bordes redondeados de 10 px en tarjetas | `rounded-button` (10 px), que ya existe | Misma medida, sin token nuevo |
| Título de 29 px | 28 px (`text-28`), que ya existe | Diferencia de 1 px; evita otro token |
| Barra sin relación con las cifras | Proporcional a la fila más alta | Supuesto de la spec |

## Antes de publicar

No frenan la construcción, pero sí la salida a producción:

- El contrato real con el backend y las preguntas de [contracts/api.md](./contracts/api.md).
- Que `seekerparking.<país>/r/` sirva esta página y agregue el encabezado `X-Robots-Tag: noindex`.
- Que el servidor comprima los archivos (gzip o Brotli): en una conexión lenta ahorra unos 2,5 segundos.

## Complejidad

| Desviación | Por qué hace falta | Alternativa descartada |
|------------|--------------------|------------------------|
| `src/mocks/simulate-latency.js` no es un interceptor ni un catálogo, lo único que el principio VI admite en `src/mocks/` | Es la demora simulada que usan los mocks de `auth` y `shared-view`, y el principio IV obliga a llevar a una carpeta global lo que comparten dos features. Carpeta aprobada por el usuario (2026-12-17) | Duplicarla en cada feature: dos copias que se pueden desalinear. Ponerla en `src/lib/`: mezcla código de prueba con el de producción |
