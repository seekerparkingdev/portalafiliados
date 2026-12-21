# Modelo de datos: Ingreso al portal y activación de cuenta

**Fecha**: 2026-12-16 | **Actualizado**: 2026-12-21 | **Spec**: [spec.md](./spec.md)

Desde el 2026-12-21 los nombres y formatos son los del backend real, también en los mocks y en los formularios. El detalle de cada respuesta está en [contracts/api.md](./contracts/api.md); lo marcado como pedido al backend puede cambiar cuando se implemente.

## Entidades

### Afiliado del usuario (respuesta de `GET portal-afiliados/afiliados`)

| Campo | Tipo | Regla |
|-------|------|-------|
| `id` | número | Obligatorio |
| `name` | texto | Obligatorio |
| `role` | `admin` \| `finance` \| `read` | Admin, Finanzas o Lectura |
| `paused` | booleano | |
| `user` | `{ id, first_name, last_name, email }` | La persona que ingresó; la misma en todos los elementos |

La lista puede venir vacía (FR-040).

### Sesión del afiliado (respuesta de `GET portal-afiliados/{id_afiliado}/me`)

| Campo | Tipo |
|-------|------|
| `user` | `{ id, first_name, last_name, email }` |
| `affiliate` | `{ id, name, code, shares_links, paused, currency }` |
| `role` | igual que arriba |
| `sections` | `{ links, events, payments, reservation_detail }`, booleanos |
| `commission_mode` | `amount` \| `amount_and_value` \| `none` |
| `can_choose_origin`, `sees_billing_data` | booleanos |
| `affiliates_count` | número |

El país no viene en la respuesta: sale de `VITE_COUNTRY` (FR-036).

### Sesión del navegador (`Session`)

Es del portal, no viene de la API.

| Campo | Tipo | Regla |
|-------|------|-------|
| `token` | texto o nulo | JWT del ingreso o de la activación; vence a las 9 horas |
| `remember` | booleano | Define dónde se guarda |
| `selectedAffiliateId` | número o nulo | Debe existir en la lista de afiliados |

### Invitación (respuesta de `POST afiliados-invitaciones/validar`)

| Campo | Tipo | Regla |
|-------|------|-------|
| `email` | texto | El de la invitación; se muestra sin editar |
| `first_name`, `last_name`, `phone` | texto o nulo | No se usan en estas pantallas |
| `affiliate` | `{ id, name }` | Igual que la lista de afiliados: `name` para la bienvenida; `id` para guardar el paso 2 con la sesión |
| `role` | igual que arriba | |
| `needs_password` | booleano | `false`: ya creó su contraseña con otra invitación → se activa sin pedirla y va al ingreso (FR-020) |
| `status` | `pending` | Las demás situaciones llegan como error (ver abajo) |
| `expires_at` | fecha y hora | |
| `asks_billing_data` | booleano | `true`: tres pasos, porque al afiliado le falta alguno de sus datos para cobrar; `false`: dos (FR-019). Con `role: read` siempre es `false` |
| `legal_name`, `tax_id` | texto | Se muestran sin editar en el paso 2; no se guardan en el navegador |

Estado que el portal deduce de la respuesta:

| Respuesta | Estado en pantalla |
|-----------|--------------------|
| 200 | Vigente |
| 410, `codigo` 19022 | Vencida |
| 409, `codigo` 19033 | Ya usada |
| 404, `codigo` 19021 | Inválida |

### Datos para cobrar (`GET datos-cobro` y respuesta del guardado del paso 2)

El paso 2 la pide al abrirse (ya con la sesión) para saber qué está cargado: `tax_condition` no nulo, `bank_account` no nulo y `tax_certificate` no nulo se muestran como texto y no se piden. El guardado responde igual:

| Campo | Ejemplo | Uso en "Listo" |
|-------|---------|----------------|
| `legal_name` | Ocesa Entretenimiento S.A. de C.V. | Se muestra |
| `tax_id` | `OCE123456AB3` | Se muestra enmascarado: RFC `OCE••••••••3`; CUIT `30-••••••••-7` (FR-017, FR-038) |
| `tax_condition` | `601` / `registered` | Se muestra con su nombre del catálogo |
| `tax_conditions` | `[{ id, name }]` | Catálogo del país |
| `bank_account` | `•••• 4821` | Llega enmascarada; se muestra tal cual |
| `tax_certificate` | `{ uploaded_at }` | El nombre que se muestra es el del archivo elegido |
| `pending_bank_change` | `null` | No se usa en la activación |

### Recuperación de contraseña

Vive solo en memoria mientras la pantalla está abierta.

| Dato | Tipo | Regla |
|------|------|-------|
| `email` | texto | El que escribió la persona, tenga cuenta o no |
| `resendAvailableAt` | fecha | 60 segundos después de cada envío; no cambia si se vuelve a escribir el mismo email |
| `token`, `email` del link | texto | Vienen en la dirección del link; no se guardan ni se registran (FR-025) |

El link dura 60 minutos, sirve una sola vez y deja de servir al pedir otro. Esas reglas las aplica el backend.

### Configuración de la publicación

| Dato | Valores | Regla |
|------|---------|-------|
| País (`VITE_COUNTRY`) | `mx` \| `ar` | Vacío equivale a `mx`; otro valor detiene el arranque y el build |

## Formularios

Los nombres de los campos son los que espera el backend.

### Ingreso

| Campo | Regla | Mensaje |
|-------|-------|---------|
| `email` | Obligatorio, formato válido; se quitan espacios | "Ingresá tu email." / "Revisá el formato del email" |
| `password` | Obligatorio | "Ingresá tu contraseña" |
| `remember` | Opcional, desmarcado; no se envía | |

### Paso 1: contraseña

| Campo | Regla | Mensaje |
|-------|-------|---------|
| `password` | 8 caracteres o más | "Usá al menos 8 caracteres" |
| `password` | Al menos una letra y un número | "Combiná letras y números" |
| `password` | Al menos una mayúscula y una minúscula | "Combiná mayúsculas y minúsculas" |
| `password_confirmation` | Igual a `password` | "Las contraseñas no coinciden" |
| `accepts_terms` | Marcado | "Tenés que aceptar los términos para continuar" |

Textos que cambian respecto del diseño 4.1 (FR-013): "Tiene que tener al menos 8 caracteres.", "Mínimo 8 caracteres" y "Usá letras, números, mayúsculas y minúsculas. Evitá tu nombre o tu correo.".

### Recuperar contraseña

| Campo | Regla | Mensaje |
|-------|-------|---------|
| `email` | Igual que en el ingreso | "Ingresá tu email." / "Revisá el formato del email" |
| `password` | Igual que en el paso 1 | Lista: "Mínimo 8 caracteres.", "Debe incluir letras y números", "Debe incluir mayúsculas y minúsculas" |
| `password_confirmation` | Igual a `password` | "Las contraseñas no coinciden", al salir del campo |

### Paso 2: datos para cobrar (México)

Razón social y RFC se muestran desde la invitación, sin campos.

| Campo | Normalización | Regla | Mensaje |
|-------|---------------|-------|---------|
| `tax_condition` | | Régimen del catálogo: 601, 603, 605, 606, 612, 616, 621, 625 o 626 | "Elegí un régimen fiscal" |
| `bank_account` | Quitar espacios y guiones | 18 dígitos (CLABE); el backend verifica el dígito de control | "La CLABE tiene 18 dígitos" / del backend: "La CLABE no es válida" |
| `tax_certificate` | | Obligatorio, PDF | "Subí tu constancia en PDF" |
| `tax_certificate` | | Hasta 10 MB | "El archivo supera los 10 MB" |

### Paso 2: datos para cobrar (Argentina)

Razón social y CUIT se muestran desde la invitación, sin campos.

| Campo | Normalización | Regla | Mensaje |
|-------|---------------|-------|---------|
| `tax_condition` | | `registered` (Responsable inscripto), `monotax` (Monotributo), `exempt` (Exento) o `final_consumer` (Consumidor final) | "Elegí tu condición frente al IVA" |
| `bank_account` | Quitar espacios y guiones | 22 dígitos (CBU / CVU); el backend verifica los dígitos de control | "El CBU o CVU tiene 22 dígitos" / del backend: "El CBU no es válido" |
| `tax_certificate` | | Igual que en México | Los mismos |

Los mensajes de condición frente al IVA y CBU / CVU no están en el diseño; los aprobó el usuario (A4 del [plan](./plan.md)).

## Transiciones

### Invitación

```text
pendiente ──(completa el paso 1)──► usada
pendiente ──(pasan 7 días)────────► vencida ──(pide una nueva)──► llega otra por email
```

### Activación

```text
enlace
 ├─ vencida / usada / inválida ──► mensaje con su acción
 ├─ vigente + !needs_password ──(se activa sin contraseña)──► login con aviso
 ├─ vigente + (!asks_billing_data o Lectura) ──► contraseña ──(cuenta activa, sesión iniciada)──► listo ──► panel
 └─ vigente + asks_billing_data, Admin o Finanzas ──► contraseña ──(cuenta activa, sesión iniciada)──► datos para cobrar
        datos para cobrar ├─ guardar ──► listo con resumen ──► panel
                          ├─ guardar, pero ya los cargó otra persona (409) ──► listo con aviso ──► panel
                          └─ después ──► listo con pendientes ├─► panel
                                                              └─ cargar datos ahora ──► datos para cobrar (vacío)
```

Qué muestra "Listo", además de "Tu cuenta está lista" e "Ir a mi panel":

| Caso | Texto | Contenido |
|------|-------|-----------|
| Guardados | "Ya podés entrar a tu panel. Esto es lo que quedó guardado." | Resumen y aviso de revisión |
| Pendientes | "Ya podés entrar a tu panel." | Aviso de pendientes y "Cargar datos ahora" |
| Ya cargados por otra persona | "Ya podés entrar a tu panel." | "Tu afiliado ya tenía cargados los datos para cobrar. No guardamos los que escribiste." |
| Sin paso 2, Admin o Finanzas | "Ya podés entrar a tu panel." | Nada más |
| Sin paso 2, Lectura | "Ya podés entrar a tu panel. Tenés acceso de solo lectura." | Nada más |

### Recuperar contraseña

```text
email ──(pide el link)──► revisá tu email
revisá tu email ├─ reenviar (tras 60 s) ──► link nuevo, el anterior deja de servir
                └─ usar otro email ──► email ──(mismo email, dentro de los 60 s)──► revisá tu email, sin otro envío
link del email ├─ no sirve ──► "Este link no es válido o venció. Pedí uno nuevo." ──► email
               └─ sirve ──► contraseña nueva
contraseña nueva ├─ guardar ──► confirmación ──► login
                 ├─ igual a la actual ──► "La contraseña nueva tiene que ser distinta de la actual."
                 └─ el link dejó de servir ──► mensaje del link que no sirve
```

### Ingreso

```text
correcto ──► 1 afiliado ──► panel
         ├─► 2 o más ────► selector ──► panel del afiliado elegido
         └─► ninguno ────► mensaje sin acceso ──► login
incorrecto ──► mensaje genérico
cuenta o afiliado suspendido ──► mensaje de FR-047
```

La sesión vence a las 9 horas del ingreso; el primer pedido rechazado lleva al ingreso.
