# Contrato propuesto: API de ingreso y activación

**Estado**: propuesta del frontend para construir los mocks. **No está acordada con el backend.** Cuando llegue el contrato real se ajusta la capa `api/`, los esquemas y los mocks.

Los datos están definidos en [data-model.md](../data-model.md).

## Formato de error

```json
{ "code": "LOGIN_LOCKED", "message": "texto opcional", "retryAfterSeconds": 900 }
```

La interfaz decide el texto según `code`, no muestra `message`.

## Operaciones

| Operación | Método y ruta | Envía | Recibe | Errores |
|-----------|---------------|-------|--------|---------|
| Ingresar | `POST /auth/login` | `email`, `password` | `token` | `INVALID_CREDENTIALS` (401), `LOGIN_LOCKED` (423) |
| Cerrar sesión | `POST /auth/logout` | token de la sesión que se cierra, en la cabecera `Authorization` | vacío; el portal no espera la respuesta | |
| Usuario actual | `GET /auth/me` | | `User` | `UNAUTHENTICATED` (401) |
| Consultar invitación | `GET /invitations/:token` | | `Invitation` | |
| Activar cuenta | `POST /invitations/:token/activate` | `password`, `acceptedTerms` | `token` | `INVITATION_EXPIRED` (410), `INVITATION_USED` (409) |
| Pedir nueva invitación | `POST /invitations/:token/renew` | | vacío | `INVITATION_INVALID` (404) |
| Pedir código de recuperación, o reenviarlo | `POST /auth/password-recovery` | `email` | vacío, exista o no la cuenta | |
| Verificar código | `POST /auth/password-recovery/verify` | `email`, `code` | `resetToken` | `RECOVERY_CODE_INVALID` (400), `RECOVERY_CODE_EXPIRED` (410) |
| Cambiar contraseña | `POST /auth/password-recovery/reset` | `resetToken`, `password` | vacío | `RECOVERY_CODE_EXPIRED` (410), `VALIDATION_ERROR` (422) |
| Guardar datos para cobrar | `POST /affiliates/:affiliateId/payout-data` | formulario con archivo | `PayoutDataSummary` | `VALIDATION_ERROR` (422), `PAYOUT_DATA_EXISTS` (409) |

Los campos del formulario y de `PayoutDataSummary` dependen del país: ver "Paso 2" en [data-model.md](../data-model.md). La operación es la misma.

Cualquier operación puede fallar con `NETWORK_ERROR`, que muestra la opción de reintentar.

## Textos por código

| Código | Texto |
|--------|-------|
| `INVALID_CREDENTIALS` | "El email o la contraseña no coinciden." |
| `LOGIN_LOCKED` | "Demasiados intentos. Probá de nuevo en 15 minutos" |
| `RECOVERY_CODE_INVALID` | "El código no es correcto." |
| `RECOVERY_CODE_EXPIRED` | "El código venció. Pedí uno nuevo." |
| `NETWORK_ERROR` y desconocidos | "No pudimos conectarnos. Probá de nuevo." |
| `VALIDATION_ERROR` | "Revisá los datos e intentá de nuevo." |
| `PAYOUT_DATA_EXISTS` | No es un error para la persona: pasa a "Listo" con "Tu afiliado ya tenía cargados los datos para cobrar. No guardamos los que escribiste." |

## Preguntas para el backend

1. ¿La sesión usa token JWT, como supone la constitución, o cookie?
2. ¿Qué códigos y estados HTTP devuelve cada error? Solo `LOGIN_LOCKED` está confirmado.
3. ¿La invitación informa si el correo ya tiene cuenta y si faltan datos para cobrar?
4. ¿La constancia se envía junto con los datos o por separado? ¿Cuál es el tamaño máximo?
5. ¿El bloqueo cuenta también los emails sin cuenta? Si no, revela cuáles existen.
6. ¿Pedir una invitación nueva anula la anterior si todavía está vigente?
7. ¿"Recordarme" cambia la duración de la sesión en el servidor?
8. ¿El código dura 10 minutos y admite 5 intentos? ¿Cada cuánto se puede reenviar y qué responde si se pide antes? ¿Hay un límite total de envíos e intentos por email? Sin él, se pueden seguir probando códigos pidiendo uno nuevo cada vez.
9. ¿Pedir un código tarda lo mismo con y sin cuenta? Si no, se puede deducir qué emails existen.
10. ¿Cambiar la contraseña levanta el bloqueo por intentos y cierra las demás sesiones?
11. ¿La regla de contraseña (8 caracteres, letras, números, mayúsculas y minúsculas) es la misma del resto de Seeker?
12. ¿El permiso para cambiar la contraseña dura 10 minutos desde la verificación y sirve una sola vez?
13. ¿Las invitaciones apuntan al portal del país del afiliado? ¿Qué pasa si se abren en el del otro? Si la invitación informara el país, el portal podría avisarlo antes de pedir los datos equivocados.
14. Para Argentina, ¿los datos se llaman `vatCondition` y `cbu`, y qué códigos usa la condición frente al IVA?
15. ¿El backend comprueba los dígitos verificadores de CUIT, CBU / CVU, RFC y CLABE, y con qué error responde?
16. ¿Cuánto dura una sesión en el servidor? Si el aviso de cierre no llega, sigue siendo válida hasta que venza.
17. Si otra persona del afiliado ya cargó los datos para cobrar, ¿el segundo guardado se rechaza con `PAYOUT_DATA_EXISTS`, sin devolver los datos existentes? ¿Y si los dos se envían a la vez?
18. ¿El servidor rechaza que una persona con rol Lectura guarde datos para cobrar, aunque el portal no se lo ofrezca?
