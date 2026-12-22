# Guía de prueba: Cuenta y equipo

## Antes de empezar

```bash
npm install
VITE_USE_MOCKS=true npm run dev        # México
VITE_USE_MOCKS=true VITE_COUNTRY=ar npm run dev   # Argentina
```

Cuentas de prueba (spec 001):

| Cuenta | Rol | Para qué |
|--------|-----|----------|
| `ana.torres@ocesa.com.mx` | Admin de Ocesa | El diseño: "Ana Torres (vos)", Juan Pérez y Lucía Ruiz |
| `panel@seeker.test` | Admin en un afiliado por caso | Los afiliados de la tabla de abajo |
| `cuenta@seeker.test` | Finanzas de Ocesa | Sin equipo; con "Editar datos" |
| `varios@seeker.test` | Admin de Ocesa y Lectura de Liverpool | Cambiar de afiliado y de rol |

## Afiliados simulados

Son los de las specs 003 a 007; esta feature agrega los marcados como nuevos.

| Afiliado | Qué prueba |
|----------|------------|
| Liverpool | Datos cargados (CLABE terminada en 4821) y el equipo del diseño |
| Equipo completo (nuevo) | Un miembro de cada estado: activo, invitación pendiente, vencida y desactivado |
| Equipo grande (nuevo) | 40 personas: la tabla sin páginas ni desbordes, nombres y emails largos |
| Último Admin (nuevo) | Cambiar el rol o quitar a otro Admin responde "Tiene que quedar al menos un Admin en el equipo." |
| Falla Cuenta (nuevo) | Error con "Reintentar" en los datos de la empresa y en el equipo, cada uno en su tarjeta |
| Falla al guardar avisos (nuevo) | El interruptor vuelve atrás con el error |
| Permiso quitado (nuevo) | La primera acción del equipo funciona; en la segunda, otro Admin ya le cambió el rol a Lectura: "No tenés permiso para hacer esto." y la pantalla pasa a la de Lectura (vale hasta recargar la página) |
| Datos para cobrar pendientes | "Faltan tus datos para cobrar" y "Completar datos para cobrar", que vuelve a `/cuenta` |
| Cuenta en espera | "Pagos en espera hasta el …" |
| Secciones apagadas | Sin «Comisión y pagos»: sin "Datos de la empresa y cobro"; equipo y avisos sí |
| Argentina | CUIT, condición frente al IVA y "CBU / CVU terminado en …" |

## Escenarios

1. **Historia 1**: con `ana.torres@ocesa.com.mx`, comparar con el Figma (nodo 6047:10319) a 1440 px. Con Argentina, CUIT y condición frente al IVA. En "Cuenta en espera", la fecha de espera.
2. **Historia 2**: en "Datos para cobrar pendientes", "Completar datos para cobrar", completar y volver a `/cuenta` con el aviso; también "Cancelar". En Liverpool, "Editar datos" muestra "Estamos construyendo esta opción." y nada cambia.
3. **Historia 3**: invitar con cada rol; invitar `finanzas@ocesa.com.mx` (ya está): aviso debajo del email. Reenviar en "Equipo completo" la vencida: pasa a pendiente.
4. **Historia 4**: cambiar el rol de Juan Pérez; quitarlo (confirmar y cancelar); en "Último Admin", el aviso; la propia fila sin acciones. Con la red desconectada en el navegador (herramientas de desarrollo → sin conexión), invitar, reenviar, cambiar un rol, quitar y cambiar un aviso: cada uno muestra su error y nada cambia.
5. **Historia 5**: prender y apagar cada aviso, salir y volver: se conserva. En "Falla al guardar avisos", vuelve atrás. Con `varios@seeker.test`, cambiar un aviso en Ocesa no cambia Liverpool.
6. **Roles**: con `cuenta@seeker.test` (Finanzas), sin equipo y con "Editar datos"; con Liverpool en `varios@seeker.test` (Lectura), sin equipo ni "Editar datos" ni "Completar datos para cobrar", con avisos. En la pestaña de red, Finanzas y Lectura no piden el equipo.
7. **Navegación**: "Cuenta" en el encabezado después de "Pagos"; debajo de 768 px, no está en la barra inferior y sí en el menú de la cuenta.
8. **Privacidad**: después de completar datos, buscar CLABE, CBU, RFC o CUIT completos en `localStorage`, `sessionStorage` y la consola: no aparecen. En las respuestas, ningún porcentaje ni base.
9. **Anchos**: 320, 375, 767, 768, 1024, 1280 y 1440 px sin desplazamiento horizontal; el equipo como tarjetas debajo de 768 px.
10. **Accesibilidad**: todo con teclado; el foco va al primer campo al abrir "Invitar usuario" y vuelve al botón al cerrar; los interruptores se anuncian como interruptores con su estado; las acciones nombran a la persona; áreas táctiles de 44 px.
11. **Velocidad**: con el build simulado y 4G normal, los datos de la empresa en menos de 3 s (SC-001).
12. **Regresiones**: Pagos sigue mostrando y cambiando la cuenta igual, y "Completar datos para cobrar" desde Pagos vuelve a `/pagos`; la navegación y el menú de la cuenta de las specs 001 y 003 siguen igual.

## Comprobaciones finales

```bash
npm run lint
npm run build
```

Y el build sin mocks no contiene datos simulados de Cuenta y equipo.

## Conexión con el backend (2026-12-22)

Reemplaza a los escenarios 1, 2 y 6 en lo que se contradigan. Con datos simulados, salvo C10.

| Caso | Qué probar |
|------|------------|
| C1 | Liverpool (`panel@seeker.test`): filas con "CLABE terminada en 4821" y "Cargada el …"; en Argentina, CUIT y condición frente al IVA |
| C2 | "Editar datos": cambiar solo el régimen; solo la constancia; solo la cuenta ("Te enviamos un email…" y sigue la anterior); los tres; ninguno. Pagos muestra lo mismo |
| C3 | Régimen y cuenta `000000000000000000` juntos: el régimen queda guardado y la cuenta muestra su error en el campo; corregirla y guardar envía solo la cuenta |
| C4 | "Datos para cobrar pendientes" y "Falta la constancia": el aviso, lo ya cargado y "Completar datos para cobrar", que vuelve a `/cuenta` |
| C5 | "Cuenta en espera": "Hay un cambio de cuenta sin confirmar…" |
| C6 | Invitar un email nuevo, uno repetido, `concuenta@…` (entra "Activo") y `duplicado@…` (error en el campo) |
| C7 | "Equipo completo": reenviar, cambiar rol y quitar; "Último Admin" y "Permiso quitado" |
| C8 | Lectura (`varios@seeker.test` en Liverpool): ve los datos, sin acciones ni equipo; sus avisos se guardan. Pagos no le muestra la cuenta |
| C9 | Avisos: prender, recargar la sección y "Falla al guardar avisos" |
| C10 | Con el backend: los tres roles, invitar, reenviar, cambiar rol, quitar, editar datos y avisos. Los avisos necesitan la migración |
