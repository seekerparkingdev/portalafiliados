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
| `requiresPayoutData` | booleano | `false`: activación sin paso 2 (FR-019) |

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

## Formularios

### Ingreso

| Campo | Regla | Mensaje |
|-------|-------|---------|
| `email` | Obligatorio, formato válido; se quitan espacios | "Ingresá tu email" / "Revisá el formato del email" |
| `password` | Obligatorio | "Ingresá tu contraseña" |
| `remember` | Opcional, desmarcado | |

### Paso 1: contraseña

| Campo | Regla | Mensaje |
|-------|-------|---------|
| `password` | 10 caracteres o más | "Usá al menos 10 caracteres" |
| `password` | Al menos una letra y un número | "Combiná letras y números" |
| `passwordConfirmation` | Igual a `password` | "Las contraseñas no coinciden" |
| `acceptedTerms` | Marcado | "Tenés que aceptar los términos para continuar" |

### Paso 2: datos para cobrar

| Campo | Normalización | Regla | Mensaje |
|-------|---------------|-------|---------|
| `legalName` | Quitar espacios de los extremos | Obligatorio | "Ingresá la razón social" |
| `taxId` | Quitar espacios, pasar a mayúsculas | 12 o 13 caracteres: letras, números, Ñ o & | "El RFC tiene 12 o 13 caracteres" |
| `taxRegime` | | Código del catálogo | "Elegí un régimen fiscal" |
| `clabe` | Quitar espacios y guiones | 18 dígitos | "La CLABE tiene 18 dígitos" |
| `taxCertificate` | | Obligatorio, PDF | "Subí tu constancia en PDF" |
| `taxCertificate` | | Hasta 10 MB | "El archivo supera los 10 MB" |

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
 ├─ valid + !requiresPayoutData ──► aviso provisional (pendiente de diseño)
 └─ valid ──► paso 1 ──(cuenta activa, sesión iniciada)──► paso 2
                                   ├─ guardar ──► paso 3 con resumen
                                   └─ después ──► paso 3 con pendiente ──► panel
```

### Ingreso

```text
correcto ──► 1 afiliado ──► panel
         ├─► 2 o más ────► aviso provisional (selector pendiente de diseño)
         └─► ninguno ────► aviso provisional
incorrecto (1 a 4) ──► mensaje genérico
incorrecto (5) ──► bloqueo de 15 min ──► contador en cero
```

Los intentos se cuentan por email, tenga cuenta o no. Un ingreso correcto también reinicia el contador.
