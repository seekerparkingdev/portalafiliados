# Guía de validación: Ingreso al portal y activación de cuenta

## Preparación

```bash
npm install
VITE_USE_MOCKS=true npm run dev
```

Para empezar de cero, borra los datos del sitio en el navegador.

## Datos simulados

Contraseña para todos los usuarios: `Seeker2026demo`

| Email | Caso |
|-------|------|
| `ana.torres@ocesa.com.mx` | Un afiliado (Ocesa, Admin) |
| `varios@seeker.test` | Dos afiliados (Ocesa y Liverpool) |
| `ninguno@seeker.test` | Sin afiliados |
| `bloqueado@seeker.test` | Ya bloqueado |
| `sinconexion@seeker.test` | Error de conexión |
| `cuenta@seeker.test` | Un afiliado (Ocesa, Finanzas); es el email de `demo-con-cuenta` |
| `nueva@ocesa.test` | Email de `demo-vigente`; ingresa solo después de activarse |
| `lectura@ocesa.test` | Email de `demo-sin-paso-2`; no puede ingresar hasta que esa activación tenga diseño |

| Enlace | Caso |
|--------|------|
| `/activar/demo-vigente` | Vigente, tres pasos |
| `/activar/demo-con-cuenta` | El correo ya tiene cuenta de Seeker |
| `/activar/demo-sin-paso-2` | Activación sin datos para cobrar |
| `/activar/demo-vencido` | Vencido |
| `/activar/demo-usado` | Ya usado |
| `/activar/demo-vence-al-continuar` | Se abre vigente y vence al pulsar "Continuar" |
| `/activar/demo-sin-conexion` | Error de conexión |
| `/activar/cualquier-otro` | Inválido |

Los mocks no guardan la contraseña creada en la activación: para volver a ingresar se usa la contraseña de arriba.

## Escenarios

| # | Pasos | Resultado esperado | Requisitos |
|---|-------|--------------------|------------|
| 1 | Ingresar con Ana | Llega a `/panel` y ve "Ocesa" | FR-001, FR-007 |
| 2 | Enviar el login vacío y con un email mal escrito | Error en cada campo, sin envío | FR-002 |
| 3 | Ingresar con Ana y otra contraseña | Mensaje genérico; el email se conserva | FR-003 |
| 4 | Repetirlo hasta 5 veces, recargar e ingresar bien | Mensaje exacto de bloqueo; sigue bloqueada | FR-004 |
| 5 | Adelantar 15 minutos el reloj del equipo e ingresar bien | Permite ingresar | FR-004 |
| 6 | Ingresar con "Recordarme", cerrar y abrir el navegador; repetir sin marcarlo | Primero sigue la sesión; después pide ingresar | FR-005 |
| 7 | Abrir `/panel` sin sesión | Va a `/ingresar` | FR-009 |
| 8 | `demo-vigente`: probar contraseña corta, solo letras, distinta y sin aceptar términos | Un error por caso; no avanza | FR-012, FR-013 |
| 9 | Completar los tres pasos con un PDF | Resumen enmascarado y aviso de Finanzas; "Ir a mi panel" funciona | FR-014, FR-016, FR-017 |
| 10 | Pegar la CLABE con espacios y el RFC en minúsculas | Se aceptan | Casos límite |
| 11 | Adjuntar una imagen y un PDF de más de 10 MB | Error que explica el motivo | FR-014 |
| 12 | De cero, usar "Completar después" | "Listo" indica datos pendientes, sin aviso de revisión | FR-015, FR-018 |
| 13 | De cero, terminar el paso 1 y recargar | Enlace ya usado; tras borrar `seeker-partners:session` del almacenamiento, puede ingresar con `nueva@ocesa.test` | FR-010 |
| 14 | `demo-con-cuenta` | Login con `cuenta@seeker.test` cargado y aviso de Ocesa; al ingresar llega a su panel | FR-020 |
| 15 | `demo-vencido` y pedir una nueva | Confirmación; el botón no se puede repetir | FR-021 |
| 16 | `demo-usado` y un enlace cualquiera | Mensaje propio, sin datos del afiliado | FR-010 |
| 17 | Casos sin conexión | Mensaje con opción de reintentar | FR-026 |
| 18 | Con la sesión de Ana, abrir `demo-vigente` y, por separado, `demo-con-cuenta` | Se cierra la sesión de Ana y sigue la persona invitada | Casos límite |
| 19 | Con la sesión de Ana, abrir `demo-vencido` | Ve el mensaje; la sesión de Ana sigue | Casos límite |
| 20 | Fallar 5 veces con un email que no existe | Mismo mensaje de bloqueo | FR-003, FR-004 |
| 21 | `varios@`, `ninguno@`, `demo-sin-paso-2` y "¿Olvidaste tu contraseña?" | Aviso provisional con salida | FR-006, FR-007, FR-019 |

## Revisión visual y de accesibilidad

- Anchos de 320, 390, 768, 1024 y 1440 px: sin desplazamiento horizontal ni textos cortados.
- A 1440 px, comparar con las pantallas de Figma enlazadas en la [spec](./spec.md).
- Completar login y activación solo con teclado, con el foco siempre visible.
- Al fallar un formulario, el foco va al primer campo con error y el lector de pantalla lo anuncia.
- En las herramientas del navegador, comprobar que el almacenamiento no tenga contraseñas, enlaces, RFC ni CLABE.

## Cierre

```bash
npm run lint
npm run build
```

Ambos deben terminar sin errores. Después, revisar las "Puertas de calidad" de la constitución.
