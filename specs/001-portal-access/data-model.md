# Modelo de datos: Ingreso al portal y activación de cuenta

**Fecha**: 2026-12-16 | **Spec**: [spec.md](./spec.md)

Los nombres de campos son una propuesta: el contrato real lo define el backend.

## Entidades

### Usuario (`User`)

| Campo | Tipo | Regla |
|-------|------|-------|
| `id` | texto | Obligatorio |
| `name` | texto | Obligatorio |
| `email` | texto | Email válido |
| `memberships` | lista de `Membership` | Puede estar vacía |

### Pertenencia (`Membership`)

| Campo | Tipo | Regla |
|-------|------|-------|
| `affiliateId` | texto | Obligatorio |
| `affiliateName` | texto | Obligatorio |
| `role` | `admin` \| `finance` \| `viewer` | Admin, Finanzas o Lectura |

### Sesión (`Session`)

Se guarda en el navegador.

| Campo | Tipo | Regla |
|-------|------|-------|
| `token` | texto o nulo | Nulo si no hay sesión |
| `remember` | booleano | Define dónde se guarda |
| `selectedAffiliateId` | texto o nulo | Debe existir en `memberships` |

### Invitación (`Invitation`)

| Campo | Tipo | Regla |
|-------|------|-------|
| `status` | `valid` \| `expired` \| `used` \| `invalid` | Obligatorio |
| `email` | texto | Solo si es `valid` |
| `affiliateId`, `affiliateName` | texto | Solo si es `valid` |
| `role` | igual que en `Membership` | Solo si es `valid` |
| `hasSeekerAccount` | booleano | `true`: va al login (FR-020) |
| `requiresPayoutData` | booleano | `true`: tres pasos. `false`: dos pasos, sin datos para cobrar (FR-019). Con `role: viewer` debería ser `false`; si no lo es, se ignora |

Con cualquier estado distinto de `valid` no se reciben datos del afiliado ni del correo.

### Resumen de datos para cobrar (`PayoutDataSummary`)

Es lo único que se muestra después de guardar; llega enmascarado.

| Campo | Ejemplo |
|-------|---------|
| `legalName` | Ocesa Entretenimiento S.A. de C.V. |
| `taxIdMasked` | `OCE••••••••3` |
| `clabeMasked` | `•••• •••• •••• ••4821` |
| `taxCertificateName` | `constancia-ocesa.pdf` |
| `status` | `in_review` |

En Argentina (`VITE_COUNTRY=ar`):

| Campo | Ejemplo |
|-------|---------|
| `legalName` | Ocesa Argentina S.A. |
| `taxIdMasked` | `30-••••••••-7` |
| `vatCondition` | `registered` (se muestra "Responsable inscripto") |
| `cbuMasked` | `•••• •••• •••• •••• ••4821` |
| `taxCertificateName` | `constancia-ocesa.pdf` |
| `status` | `in_review` |

### Recuperación de contraseña (`PasswordRecovery`)

Vive solo en memoria mientras la pantalla está abierta.

| Campo | Tipo | Regla |
|-------|------|-------|
| `email` | texto | El que escribió la persona, tenga cuenta o no |
| `resetToken` | texto o nulo | Lo entrega la verificación; dura 10 minutos desde ese momento y sirve para un solo cambio |
| `resendAvailableAt` | fecha | 60 segundos después de cada envío; no cambia si se vuelve a escribir el mismo email |

El código dura 10 minutos, admite 5 intentos y deja de servir al pedir otro. Esas reglas las aplica el backend.

### Configuración de la publicación

| Dato | Valores | Regla |
|------|---------|-------|
| País (`VITE_COUNTRY`) | `mx` \| `ar` | Vacío equivale a `mx`; otro valor detiene el arranque y el build |

## Formularios

### Ingreso

| Campo | Regla | Mensaje |
|-------|-------|---------|
| `email` | Obligatorio, formato válido; se quitan espacios | "Ingresá tu email." / "Revisá el formato del email" |
| `password` | Obligatorio | "Ingresá tu contraseña" |
| `remember` | Opcional, desmarcado | |

### Paso 1: contraseña

| Campo | Regla | Mensaje |
|-------|-------|---------|
| `password` | 8 caracteres o más | "Usá al menos 8 caracteres" |
| `password` | Al menos una letra y un número | "Combiná letras y números" |
| `password` | Al menos una mayúscula y una minúscula | "Combiná mayúsculas y minúsculas" |
| `passwordConfirmation` | Igual a `password` | "Las contraseñas no coinciden" |
| `acceptedTerms` | Marcado | "Tenés que aceptar los términos para continuar" |

Textos que cambian respecto del diseño 4.1 (FR-013): "Tiene que tener al menos 8 caracteres.", "Mínimo 8 caracteres" y "Usá letras, números, mayúsculas y minúsculas. Evitá tu nombre o tu correo.".

### Recuperar contraseña

| Campo | Regla | Mensaje |
|-------|-------|---------|
| `email` | Igual que en el ingreso | "Ingresá tu email." / "Revisá el formato del email" |
| `code` | 6 dígitos; se quitan espacios | El botón queda inactivo hasta completarlo |
| `password` | Igual que en el paso 1 | Lista: "Mínimo 8 caracteres.", "Debe incluir letras y números", "Debe incluir mayúsculas y minúsculas" |
| `passwordConfirmation` | Igual a `password` | "Las contraseñas no coinciden", al salir del campo |

### Paso 2: datos para cobrar (México)

| Campo | Normalización | Regla | Mensaje |
|-------|---------------|-------|---------|
| `legalName` | Quitar espacios de los extremos | Obligatorio | "Ingresá la razón social" |
| `taxId` | Quitar espacios, pasar a mayúsculas | 12 o 13 caracteres: letras, números, Ñ o & | "El RFC tiene 12 o 13 caracteres" |
| `taxRegime` | | Código del catálogo | "Elegí un régimen fiscal" |
| `clabe` | Quitar espacios y guiones | 18 dígitos | "La CLABE tiene 18 dígitos" |
| `taxCertificate` | | Obligatorio, PDF | "Subí tu constancia en PDF" |
| `taxCertificate` | | Hasta 10 MB | "El archivo supera los 10 MB" |

### Paso 2: datos para cobrar (Argentina)

| Campo | Normalización | Regla | Mensaje |
|-------|---------------|-------|---------|
| `legalName` | Igual que en México | Obligatorio | "Ingresá la razón social" |
| `taxId` | Quitar espacios y guiones | 11 dígitos | "El CUIT tiene 11 dígitos" |
| `vatCondition` | | `registered` (Responsable inscripto), `monotributo` (Monotributo) o `exempt` (Exento) | "Elegí tu condición frente al IVA" |
| `cbu` | Quitar espacios y guiones | 22 dígitos | "El CBU o CVU tiene 22 dígitos" |
| `taxCertificate` | | Igual que en México | Los mismos |

Los mensajes de CUIT, condición frente al IVA y CBU / CVU no están en el diseño; los aprobó el usuario (A4 del [plan](./plan.md)).

## Transiciones

### Invitación

```text
valid ──(completa el paso 1)──► used
valid ──(pasan 7 días)────────► expired ──(pide una nueva)──► llega otra por email
```

### Activación

```text
enlace
 ├─ expired / used / invalid ──► mensaje con su acción
 ├─ valid + hasSeekerAccount ──► login con aviso
 ├─ valid + (!requiresPayoutData o Lectura) ──► contraseña ──(cuenta activa, sesión iniciada)──► listo ──► panel
 └─ valid + requiresPayoutData, Admin o Finanzas ──► contraseña ──(cuenta activa, sesión iniciada)──► datos para cobrar
        datos para cobrar ├─ guardar ──► listo con resumen ──► panel
                          ├─ guardar, pero ya los cargó otra persona ──► listo con aviso ──► panel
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
email ──(pide el código)──► código
código ├─ incorrecto (1 a 4) ──► "El código no es correcto."
       ├─ incorrecto (5) o pasan 10 min ──► "El código venció. Pedí uno nuevo."
       ├─ reenviar ──► código nuevo, espera de 60 s
       ├─ usar otro email ──► email ──(mismo email, dentro de los 60 s)──► código, sin otro envío
       └─ correcto ──► contraseña nueva
contraseña nueva ├─ guardar ──► confirmación ──► login
                 └─ pasan 10 min desde la verificación ──► código, con el aviso de vencido
```

### Ingreso

```text
correcto ──► 1 afiliado ──► panel
         ├─► 2 o más ────► selector ──► panel del afiliado elegido
         └─► ninguno ────► mensaje sin acceso ──► login
incorrecto (1 a 4) ──► mensaje genérico
incorrecto (5) ──► bloqueo de 15 min ──► contador en cero
```

Los intentos se cuentan por email, tenga cuenta o no. Un ingreso correcto o un cambio de contraseña también reinician el contador; el cambio de contraseña además levanta el bloqueo.
