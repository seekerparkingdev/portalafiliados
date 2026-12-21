# Contrato: API de ingreso y activación

**Estado**: contrato del backend real (`backoffice-backend`, rama `feature-portal-afiliados`, commit `b757994d`), comparado el 2026-12-21. Incluye los cambios que pidió el portal, hechos ese día en la misma rama (sin publicar todavía).

El portal usa los mismos nombres y formatos que el backend, también en los mocks (decisión del 2026-12-21). Los datos están en [data-model.md](../data-model.md).

## Generalidades

- **Base**: `{VITE_API_URL}/api/admin/v1`.
- **Sesión**: JWT en `Authorization: Bearer <token>`. Vence a las 9 horas del ingreso; no hay renovación. "Recordarme" solo cambia dónde lo guarda el navegador.
- **Respuesta**: `{ "status": "success" | "error", "data": …, "codigo": número | null }`. La capa `api/` devuelve `data` y, en un error, arma el error del portal con el estado HTTP y `codigo`. El login es la excepción: responde `{ message, token }`, sin envoltorio.
- **Validación (422)**: `data` es un objeto `{ campo: [mensajes] }`. El portal marca el campo con su propio texto; el mensaje del backend solo se usa si el portal no tiene uno para ese caso.
- **Textos**: el portal decide los textos por estado HTTP y `codigo`, nunca mostrando `data` cuando es un texto del backend.
- **IDs**: números.
- **Roles**: `admin`, `finance` y `read` (se muestran "Admin", "Finanzas" y "Solo lectura").
- Cualquier operación puede fallar sin conexión: el portal muestra la opción de reintentar.

## Ingreso y sesión

### Ingresar — `POST login`

Envía `{ email, password }`. Responde 200 `{ message, token }`.

| Respuesta | Caso | El portal muestra |
|-----------|------|-------------------|
| 401 (sin `codigo`) | Email inexistente o contraseña incorrecta; el texto del backend los distingue, pero el portal no | "El email o la contraseña no coinciden." (FR-003) |
| 403 sin `codigo` | Cuenta suspendida | «Tu cuenta está suspendida. Si creés que es un error, contactá a Seeker.» (FR-047) |
| 403 con `codigo` 15001 (`COMPANY_SUSPEND`) | Organización suspendida | «Tu afiliado está suspendido. Contactá a Seeker para más información.» (FR-047) |

No hay bloqueo por intentos fallidos (FR-004 retirado).

### Cerrar sesión — `GET destroyToken`

Con el token de la sesión que se cierra en `Authorization`. Responde 200. El portal no espera la respuesta (FR-042).

### Afiliados del usuario — `GET portal-afiliados/afiliados`

Responde una lista, ordenada por nombre, de los afiliados con acceso activo:

```json
[{ "id": 1, "name": "Ocesa", "role": "admin", "paused": false,
   "user": { "id": 341, "first_name": "Ana", "last_name": "Pérez", "email": "ana@ocesa.com" } }]
```

Lista vacía: cuenta sin afiliados (FR-040). `user` se agregó al backend el 2026-12-21 (sin commit aún) para el selector (FR-008).

### Entrar a un afiliado — `GET portal-afiliados/{id_afiliado}/me`

Registra el ingreso, así que se pide solo al entrar al afiliado elegido.

```json
{ "user": { "id": 341, "first_name": "Ana", "last_name": "Pérez", "email": "ana@ocesa.com" },
  "affiliate": { "id": 1, "name": "Ocesa", "code": "OCESA", "shares_links": true, "paused": false, "currency": "MXN" },
  "role": "admin",
  "sections": { "links": true, "events": true, "payments": true, "reservation_detail": false },
  "commission_mode": "amount_and_value",
  "can_choose_origin": false,
  "sees_billing_data": true,
  "affiliates_count": 2 }
```

`commission_mode`: `amount`, `amount_and_value` o `none`. 403 con `codigo` 19028: el usuario ya no tiene acceso a ese afiliado (se aplica el caso límite de la spec).

## Activación

El link del mail es `{portal}/activar?token=…&email=…`. Token y email viajan en el cuerpo de cada pedido. Las tres rutas son públicas.

### Consultar la invitación — `POST afiliados-invitaciones/validar`

Envía `{ token, email }`. Responde:

```json
{ "email": "ana@ocesa.com", "first_name": null, "last_name": null, "phone": null,
  "affiliate": { "id": 1, "name": "Ocesa" }, "role": "admin", "needs_password": true, "status": "pending",
  "expires_at": "2026-12-28 10:00:00", "asks_billing_data": true,
  "legal_name": "Ocesa Entretenimiento S.A. de C.V.", "tax_id": "OCE123456AB3" }
```

| Respuesta | Caso |
|-----------|------|
| 404, `codigo` 19021 | Inválida (no existe o se reenvió) |
| 409, `codigo` 19033 | Ya usada |
| 410, `codigo` 19022 | Vencida |

- `needs_password: false`: la persona ya creó su contraseña con otra invitación (FR-020).
- `asks_billing_data`: Admin o Finanzas, y al afiliado le falta alguno de sus datos para cobrar (FR-019).
- `legal_name` y `tax_id` se muestran sin editar en el paso 2 y no se guardan en el navegador (FR-025).

### Activar la cuenta (paso 1) — `POST afiliados-invitaciones/activar`

Envía `{ token, email, password, password_confirmation, accepts_terms: true }`; sin `password` ni `accepts_terms` cuando `needs_password` es `false`. El backend guarda la fecha de aceptación de términos (FR-012).

Responde la invitación (con `status: "active"`) más `token`, la sesión iniciada (FR-010). `token` es `null` si la persona ya tenía contraseña o si el ingreso la rechazaría por una suspensión: en los dos casos el portal lleva al ingreso con el email cargado (FR-020, FR-047).

Errores: los de `validar` y 422 por campo (`password`, `accepts_terms`).

### Datos para cobrar del paso 2 y de "Cargar datos ahora"

Con la sesión del paso 1 y el `affiliate.id` de la invitación. Rol `admin` o `finance` (403 `codigo` 19030 con otro rol).

1. `GET portal-afiliados/{id_afiliado}/datos-cobro`: qué está cargado. Lo que no es `null` se muestra como texto y no se pide (FR-014, FR-037).
2. `POST portal-afiliados/{id_afiliado}/datos-cobro/activacion`, multipart con los que faltan de `tax_condition`, `bank_account` y `tax_certificate` (PDF, hasta 10 MB), todos obligatorios. La cuenta se guarda directo, sin confirmación por email (FR-045).

| Respuesta | Caso | El portal muestra |
|-----------|------|-------------------|
| 200 | Guardado; `data` igual que `GET datos-cobro` | Resumen de "Listo" (FR-017 / FR-038) |
| 409, `codigo` 19034 | Alguno de los datos enviados ya estaba cargado (otra persona lo cargó mientras tanto); no se guarda nada | "Listo" con el aviso de FR-046 |
| 422 | Campo inválido; `bank_account` con "La CLABE no es válida" o "El CBU no es válido" | Error en el campo |

Forma de `data`:

```json
{ "legal_name": "Ocesa Entretenimiento S.A. de C.V.", "tax_id": "OCE123456AB3",
  "tax_condition": "601", "tax_conditions": [{ "id": "601", "name": "601 · General de Ley Personas Morales" }],
  "bank_account": "•••• 4821", "tax_certificate": { "uploaded_at": "2026-12-21 10:00:00" },
  "pending_bank_change": null }
```

`tax_id` llega completo: el portal lo enmascara al mostrarlo (FR-017 y FR-038). El nombre de la constancia es el del archivo elegido; si ya estaba cargada, "cargada".

**Catálogo `tax_condition`** (lo define el backend según el país de la instancia):
- México: `601`, `603`, `605`, `606`, `612`, `616`, `621`, `625`, `626`.
- Argentina: `registered` (Responsable inscripto), `monotax` (Monotributo), `exempt` (Exento) y `final_consumer` (Consumidor final).

### Pedir una invitación nueva — `POST afiliados-invitaciones/renovar`

Envía `{ token, email }` de la invitación vencida. Manda una nueva de 7 días por email y el link anterior deja de servir (FR-021).

| Respuesta | Caso |
|-----------|------|
| 200 | Enviada |
| 404, `codigo` 19021 | Token inexistente o ya reemplazado |
| 409, `codigo` 19033 | La invitación ya se usó |
| 429, `codigo` 19018 | Se pidió hace menos de 10 minutos (o demasiados pedidos desde la misma IP, sin `codigo`) |

## Recuperar contraseña

Son los endpoints de siempre de Seeker. El link del mail vale 60 minutos y lleva a `{portal}/restablecer-contrasena?token=…&email=…`.

| Operación | Método y ruta | Envía | Respuesta |
|-----------|---------------|-------|-----------|
| Pedir el link, o reenviarlo | `POST usuarios/forgot-password` | `{ email, origin: "portal" }` | 200 siempre, exista o no la cuenta. Pedir otro reemplaza el anterior |
| Comprobar el link al abrirlo | `POST usuarios/verify-reset-token` | `{ email, token }` | 200 si sirve. 422 si es inválido, ya usado o vencido (solo cambia el texto) |
| Guardar la contraseña nueva | `POST usuarios/reset-password` | `{ email, token, password, password_confirmation }` | 200. 422 con los casos de abajo |

422 de `reset-password`:
- Link inválido, usado o vencido (`data` es un texto) → «Este link no es válido o venció. Pedí uno nuevo.» (FR-032).
- Contraseña igual a la actual (`data` es un texto) → «La contraseña nueva tiene que ser distinta de la actual.» (FR-034).
- Validación por campo (`data` es un objeto) → error en el campo.

Como el backend no manda `codigo` en estos 422, el portal distingue «igual a la actual» por la operación y el texto (D30 del plan). No se pide un `codigo`: `reset-password` es el mismo endpoint que usa el backoffice y no se cambia por el portal (decisión del 2026-12-21).

El backend solo exige 8 caracteres; la regla completa de FR-013 la aplica el portal. Cambiar la contraseña no cierra las otras sesiones.

## Cambios pedidos al backend

Hechos el 2026-12-21 en `feature-portal-afiliados` (sin publicar todavía): `user` en la lista de afiliados (FR-008), invitación ya usada con su código (FR-010), `asks_billing_data` según lo que falta y `affiliate { id, name }` (FR-019), términos y sesión al activar (FR-010, FR-012), `datos-cobro/activacion` (FR-045, FR-046) y `renovar` (FR-021).

## Diferencias con el backend local (2026-12-21)

Encontradas al probar contra `backoffice-backend` en Docker (rama `feature-portal-afiliados`), sin escribir datos:

- `POST login` con `email` o `password` vacíos responde 422 con el formato por defecto de Laravel, `{ message, errors: { campo: [mensajes] } }`, sin el envoltorio `{ status, data, codigo }`. No afecta al portal, porque valida esos campos antes de enviar, pero no sigue la regla de las respuestas. El 401 de credenciales incorrectas sí viene con el envoltorio.

Coinciden con este contrato: login incorrecto (401), `validar` y `renovar` con un enlace inválido (404, `codigo` 19021), `forgot-password` con un email sin cuenta (200), `verify-reset-token` con un link inválido (422 con texto) y `portal-afiliados/afiliados` sin sesión (401). Con una cuenta y una invitación reales (T153, el usuario, 2026-12-21) funcionan la activación completa (contraseña, datos para cobrar y "Listo") y la recuperación de contraseña con el link del email.

Problemas del entorno, no del contrato, encontrados en esas pruebas:

- El backend local usa la base compartida de develop, pero con otra `APP_KEY`. Si un afiliado se crea desde el backoffice de develop (seekerdev.com), el backend local no puede descifrar su CLABE/CBU, y `validar` responde 500 (`DecryptException`). Para probar, crear el afiliado y activarlo con el mismo backend. Mejora sugerida al backend: que `Afiliado::datosCobroFaltantes()` mire si el campo está vacío sin descifrarlo (`getRawOriginal`), y que el `catch` registre la excepción, que hoy se pierde.
- El backend de develop (seekerdev.com) tiene una versión anterior al 2026-12-17: `validar` devuelve `affiliate` como texto y no trae `asks_billing_data`, `legal_name` ni `tax_id`. El portal no funciona contra develop hasta que se despliegue la rama `feature-portal-afiliados`.
- `AFILIADOS_PORTAL_URL` sin definir en el backend local: los links de los emails apuntan a `https://afiliados.localhost`, y para probar hay que cambiarlos por `http://localhost:5173`.

