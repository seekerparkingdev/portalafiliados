# Guía de validación: Vista compartida de resultados

## Preparación

```bash
npm install
VITE_USE_MOCKS=true npm run dev
```

Para empezar de cero, borra los datos del sitio en el navegador.

## Links simulados

El PIN es `482913`, salvo donde se indica.

| Link | Caso |
|------|------|
| `/r/demo-publico` | Público, con valor generado y sin comisión; es el ejemplo del diseño |
| `/r/demo-sin-valor` | Público, sin valor ni comisión; rango fijo |
| `/r/demo-comision` | Público, con valor y comisión; últimos 30 días, más de 10 filas y una sin reservas |
| `/r/demo-argentina` | Público, en pesos argentinos |
| `/r/demo-sin-actividad` | Público, todo en cero |
| `/r/demo-pin` | Con PIN |
| `/r/demo-pin-ceros` | Con PIN `004821` |
| `/r/demo-pin-cambia` | Con PIN; el permiso deja de servir en la primera actualización |
| `/r/demo-pasa-a-pin` | Público; pasa a pedir PIN en la primera actualización |
| `/r/demo-se-revoca` | Público; deja de estar disponible en la primera actualización |
| `/r/demo-vencido`, `/r/demo-revocado` | No disponibles |
| `/r/demo-pausado` | Afiliado en pausa: no disponible |
| `/r/demo-sin-conexion` | Error de conexión |
| `/r/cualquier-otro` | Inexistente |

En cada actualización, los clicks suben en 1, para poder verla. "Actualizado hace…" se cuenta desde que llegaron las cifras (D11): con mocks o con el backend, al abrir dice "hace un momento".

## Escenarios

| # | Pasos | Resultado esperado | Requisitos |
|---|-------|--------------------|------------|
| 1 | Abrir `demo-publico` sin sesión | Resultados directos, como el diseño 5.2: 4 indicadores, desglose, período y "actualizado hace un momento", que pasa a "hace 1 min" al minuto | FR-001, FR-002, FR-012, FR-013, FR-014 |
| 2 | Abrir `demo-sin-valor` | 3 indicadores que ocupan toda la fila; el rango de fechas como período | FR-014, FR-018 |
| 3 | Abrir `demo-comision` | 5 indicadores; "Comisión" con un solo monto, sin "por confirmar"; "Últimos 30 días"; sin porcentaje | FR-015, FR-018 |
| 4 | En `demo-comision`, elegir "Ver todos" | Pasa de 10 filas a todas, de mayor a menor, sin la que no tiene reservas; el foco queda en la primera fila nueva | FR-017, FR-023 |
| 5 | Abrir `demo-argentina` | "Argentina" y cifras con punto de miles | FR-012, FR-020 |
| 6 | Abrir `demo-sin-actividad` | Indicadores en 0 y "Todavía no hay reservas en este período." | FR-022 |
| 7 | Abrir `demo-sin-conexion` y elegir "Reintentar" | Mensaje de error; vuelve a intentar | FR-022 |
| 8 | Abrir `demo-pin` | Como el diseño 5.1; botón inactivo hasta los 6 dígitos y "Verificando…" al enviar | FR-003, FR-004 |
| 9 | Ingresar `111111` | "El código no es correcto.", casillas vacías y foco en la primera | FR-005 |
| 10 | Pegar `482 913` e ingresar | Resultados | FR-003 |
| 11 | Recargar; después, cerrar la pestaña y abrir el link en otra | Primero sigue viendo los resultados; después pide el PIN | FR-006 |
| 12 | Con los resultados abiertos, adelantar el reloj 12 horas y recargar | Pide el PIN | FR-006 |
| 13 | Revisar el almacenamiento del navegador y la dirección | Sin el PIN | FR-007 |
| 14 | Ingresar `004821` en `demo-pin-ceros` | Resultados | FR-003 |
| 15 | Cortar la conexión y enviar un PIN | Error de conexión con los dígitos conservados; no cuenta como intento | FR-022 |
| 16 | Fallar 5 veces en `demo-pin`, recargar e ingresar el PIN correcto | Mensaje exacto de bloqueo; sigue bloqueado | FR-008, FR-009 |
| 17 | Con `demo-pin` bloqueado, abrir `demo-pin-ceros` | Permite ingresar | FR-008 |
| 18 | Adelantar el reloj 15 minutos e ingresar el PIN correcto | Resultados | FR-008 |
| 19 | Repetir el bloqueo y, sin recargar, adelantar el reloj 5 minutos e intentar; después, otros 10 e ingresar el PIN correcto | Las casillas siguen activas y se repite el mensaje; a los 15 minutos del bloqueo, entra | FR-008 |
| 20 | De cero, fallar 4 veces en `demo-pin`, ingresar bien, abrir el link en otra pestaña y fallar una vez | "El código no es correcto.", sin bloqueo | FR-008, SC-004 |
| 21 | Abrir `demo-vencido`, `demo-revocado`, `demo-pausado` y uno inexistente | El mismo aviso en los cuatro, sin nombre ni motivo | FR-010 |
| 22 | En `demo-publico`, cambiar de pestaña y volver | Los clicks suben sin recargar ni tapar la página | FR-030 |
| 23 | Dejar `demo-publico` a la vista 5 minutos | Los clicks suben | FR-030 |
| 24 | En `demo-publico`, cortar la conexión, cambiar de pestaña y volver | Se conservan las cifras | FR-030 |
| 25 | En `demo-se-revoca`, cambiar de pestaña y volver | El aviso de no disponible reemplaza los resultados | FR-011 |
| 26 | En `demo-pin-cambia`, ingresar, cambiar de pestaña y volver | Pide el PIN | FR-006, FR-011 |
| 27 | Abrir `demo-pasa-a-pin`, cambiar de pestaña y volver; ingresar el PIN | Primero ve los resultados sin PIN; al volver se le pide, sin cifras a la vista; con el PIN, los ve otra vez | FR-003, FR-030 |
| 28 | Con sesión en el portal, abrir `demo-publico` y volver a `/panel` | Se ve igual que sin sesión y la sesión sigue abierta | FR-001 |
| 29 | Inspeccionar `<head>` en cada vista | `robots` con `noindex` y `referrer` con `no-referrer`; al salir a `/ingresar` ya no están | FR-021, FR-024 |
| 30 | Recorrer todo con teclado y lector de pantalla | Cada casilla, error y cambio de vista se anuncia | FR-023 |
| 31 | Revisar en 320, 390, 768, 1024 y 1440 px | Sin desplazamiento horizontal ni cifras cortadas | FR-023, SC-006 |

## Sin mocks

Con `VITE_USE_MOCKS=false` y el backend local (`backoffice-backend`, rama `feature-portal-afiliados`, con la Phase 17). Las vistas se crean desde el admin del backend (`afiliados/{id}/vista-compartida`) con un afiliado creado en ese mismo backend (ver MEMORY.md).

| # | Comprobar | Requisitos |
|---|-----------|------------|
| 32 | Con sesión en el portal, los pedidos a `/vistas-compartidas` no llevan su token; con permiso, llevan `X-Vista-Acceso` | FR-001 |
| 33 | El código compilado no contiene los datos simulados | Constitución VI |
| 34 | Con valor y comisión apagados en la vista, la respuesta no los trae y la página no los menciona; los campos de más (`average_ticket`, valor y comisión por fila) no se muestran ni se conservan | FR-016, FR-019 |
| 35 | Vista con PIN: sin permiso se ve el nombre y ninguna cifra; 4 PIN incorrectos dan "El código no es correcto." y el quinto, el bloqueo; el correcto durante el bloqueo, también | FR-003, FR-008 |
| 36 | Regenerar el PIN desde el admin con los resultados abiertos y volver a la pestaña: pide el PIN | FR-006, FR-028 |
| 37 | Regenerar el link, revocarlo o pausar al afiliado con los resultados abiertos y volver a la pestaña: aviso de no disponible | FR-010, FR-011 |
| 38 | En las herramientas del navegador, las respuestas traen `X-Robots-Tag: noindex` y `Cache-Control: no-store` | FR-021 |

## Velocidad

Compilar con `VITE_USE_MOCKS=true`, servir con `npm run preview` y, en las herramientas del navegador, elegir la red "4G rápida" (la 4G normal: 8,1 Mb/s y 165 ms de demora) y desactivar la caché.

| # | Pasos | Resultado esperado | Requisitos |
|---|-------|--------------------|------------|
| 39 | Abrir `demo-publico` y medir hasta ver los indicadores | Menos de 3 segundos, incluida la demora simulada. Se repite al conectar la API | SC-001 |

Medido el 2026-12-17: 2,5 segundos. Con "4G lenta" tarda 4,9 segundos con los archivos comprimidos y 7,4 sin comprimir; queda fuera del criterio, que habla de una conexión móvil normal.

## Repetir de la spec 001

Por los cambios en las casillas, en la tarjeta de estado y en los mocks: escenarios 1, 15 a 17, 22 a 34 y 44 de [su guía](../001-portal-access/quickstart.md).

## No se puede probar aquí

- Dos IP distintas, el registro de accesos, la regeneración y la revocación reales: son del backend.
- El encabezado `noindex` y el dominio: son del servidor donde se publique.
