# Investigación: Ingreso al portal y activación de cuenta

**Fecha**: 2026-12-16 | **Plan**: [plan.md](./plan.md)

## D1. Paquete de rutas

- **Decisión**: `react-router` 8, con `createBrowserRouter`.
- **Motivo**: `react-router-dom` se eliminó en la versión 8; las mismas funciones se importan desde `react-router`. Cumple lo que pide la constitución (React Router con `createBrowserRouter`). Requiere React 19.2.7 y Node 22.22 o superiores, y el proyecto los cumple.
- **Alternativas**: `react-router-dom` 7, que conserva el nombre pero obliga a migrar después.
- **Constitución**: nombre actualizado en la versión 1.0.1.

## D2. Dónde vive la sesión

- **Decisión**: `src/lib/session-store.js` con Zustand: `token`, `remember` y `selectedAffiliateId`. Usuario y afiliados se piden con `useMe`.
- **Motivo**: la usan el cliente HTTP, `ProtectedRoute` y todas las features futuras, y una feature no puede importar de otra. No se duplican datos de la API en Zustand.
- **Alternativas**: `features/auth/store`, que rompería el aislamiento cuando otra feature necesite el afiliado.

## D3. "Recordarme"

- **Decisión**: marcado, la sesión va a `localStorage`; sin marcar, a `sessionStorage`. Al ingresar se limpia el otro. Tras activar la cuenta se usa `sessionStorage`.
- **Motivo**: cumple FR-005 sin backend.
- **Límites**: con `sessionStorage`, una pestaña nueva pide ingresar otra vez, y algunos navegadores restauran la sesión al recuperar pestañas. Si el backend usa cookies, esto se revisa en la integración.

## D4. Simulación

- **Decisión**: funciones de mock propias, cargadas con `import()` solo si `import.meta.env.VITE_USE_MOCKS` es `'true'` (comparado en cada archivo de `api/`), con 600 ms de latencia. El caso depende del email o del enlace usado.
- **Motivo**: no agrega dependencias y deja los mocks fuera del código de producción.
- **Estado que persiste**: intentos fallidos, bloqueos y enlaces usados, en `localStorage`, para poder recargar o reabrir un enlace. Se guarda un identificador de escenario, nunca contraseñas, enlaces, RFC ni CLABE.
- **Alternativas**: MSW, más realista pero es otra dependencia.

## D5. Errores

- **Decisión**: la capa `api/` convierte todo error en `ApiError` con `code`, `status` y `retryAfterSeconds`. Las pantallas eligen el texto según `code`.
- **Motivo**: el contrato real no está definido; si cambia, se ajusta un solo archivo.
- **401**: el cliente HTTP cierra la sesión solo si había una iniciada; un login incorrecto no redirige.

## D6. Pasos de la activación

- **Decisión**: una sola ruta, `/activar/:token`, con el paso actual en memoria. Los datos del enlace no se vuelven a pedir durante el proceso.
- **Motivo**: el enlace queda usado al terminar el paso 1; pedirlos de nuevo mostraría "ya usado" a mitad de camino. Recargar sí los pide, que es lo que define la spec.
- **Alternativas**: una ruta por paso, que permitiría entrar al paso 2 sin haber hecho el 1.

## D7. Invitado con cuenta de Seeker

- **Decisión**: redirigir a `/ingresar`, reemplazando la entrada del historial, y pasar email y nombre del afiliado por el estado de navegación, no por la URL.
- **Motivo**: evita exponer el correo en la dirección y no muestra el enlace en pantalla.

## D8. Fuente Inter

- **Decisión**: archivo variable `woff2` alojado en el proyecto, con su licencia (SIL OFL).
- **Motivo**: es la fuente del diseño; no agrega dependencias ni envía visitas a servidores de terceros.
- **Alternativas**: Google Fonts (pedido externo) o `@fontsource-variable/inter` (dependencia fuera del stack).

## D9. Valores del diseño

Tomados de Figma y definidos como tokens en `src/index.css`.

| Uso | Valor |
|-----|-------|
| Azul de marca: panel y logo | `#394a8f` |
| Azul de acción: botón, enlace, paso activo | `#4b6fc7` |
| Fondo | `#f3f3f3` |
| Texto principal / etiquetas / secundario | `#1a1a1a` / `#4d4d4d` / `#6b6b6b` |
| Texto de ejemplo en campos | `#757575` |
| Texto sobre el panel azul | `#e3eaf7` |
| Borde de campo / de tarjeta | `#d1d5db` / `#e5e5e5` |
| Paso inactivo | `#dce2ec` |
| Botón secundario: borde / texto | `#61b4ce` / `#2a7f9b` |
| Zona de archivo: fondo / borde punteado | `#f7f8fc` / `#c1c7df` |
| Aviso: fondo / borde / texto | `#fff4e5` / `#f3d9b1` / `#6b3a00` |
| Error: fondo / borde / texto | `#f8e3e1` / `#ebc0bb` / `#8a1f16` |
| Esquinas: campo / botón / tarjeta / login | 6 / 10 / 12 / 14 px |
| Alto de campo y botón: login / activación | 44 / 48 px |
| Textos | 12, 13, 14, 15, 16, 17, 18, 20, 28 y 36.5 px |

**Diferencia justificada**: los textos de ayuda usan `#737373` en el diseño. Sobre el fondo `#f3f3f3` el contraste es de 4.3:1, por debajo del mínimo recomendado de 4.5:1; ahí se usa `#6b6b6b`, que ya existe en el diseño.

## D10. Régimen fiscal

- **Decisión**: lista fija con los códigos del SAT en `src/config/tax-regimes.js`.
- **Motivo**: es un catálogo público y estable, y lo reutilizarán Pagos (4.5) y Cuenta (4.6).
- **A confirmar en la integración**: si el backend entrega su propia lista.

## D11. Pruebas

- **Decisión**: validación manual con `quickstart.md`.
- **Motivo**: el proyecto no tiene test runner y elegirlo es una decisión pendiente aparte.
