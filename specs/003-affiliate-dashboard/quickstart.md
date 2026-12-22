# Guía de validación: Mi panel

## Preparación

```bash
npm install
VITE_USE_MOCKS=true npm run dev
```

Ingresar con `panel@seeker.test` y la contraseña `Seeker2026demo`. La cuenta pertenece a todos los afiliados de la tabla; se cambia de uno a otro con el menú de la persona.

## Afiliados simulados

Cubren los casos de FR-033.

| Afiliado | Caso |
|----------|------|
| Liverpool | Completo, como el diseño: comisión y valor, todas las secciones, selector de origen |
| Solo comisión | Sin valor generado; "Cobrado en el año" con monto |
| Sin comisión | Con valor y sin comisión; la sección Pagos está habilitada, pero la tarjeta no aparece |
| Sin links | No comparte links: sin link principal, selector ni copia |
| Solo mis ventas | Comparte links y ve solo sus ventas: sin selector |
| Sin ventas | Nunca vendió; tiene clicks y registros |
| Sin ventas ni links | Nunca vendió y no comparte links |
| Secciones apagadas | Sin Mis links ni Pagos; más de 3 venues y eventos |
| Listas largas | Más de 3 venues y eventos, con eventos terminados, uno próximo sin ventas, nombres largos y filas sin link |
| En pausa | Comparte links y ve pagos |
| En pausa sin comisión | Aviso reducido |
| Argentina | Pesos argentinos |
| Quincenal y Por evento | "A cobrar" sin mes |
| Sin alcance | Sin venues ni eventos |
| Sin conexión | Falla la consulta del panel |
| Falla al filtrar | Carga bien y falla en toda consulta posterior |
| Configuración con error | Falla la configuración |
| Acceso quitado | La persona deja de pertenecer al volver a consultar; se reinicia al recargar la página |

Los roles se prueban con las cuentas de la spec 001: `ana.torres@ocesa.com.mx` (Admin), `cuenta@seeker.test` (Finanzas) y `varios@seeker.test` en Liverpool (Lectura).

## Escenarios

| # | Pasos | Resultado esperado | Requisitos |
|---|-------|--------------------|------------|
| 1 | Ingresar y elegir Liverpool | Panel como el diseño, "Esta semana", cinco indicadores | FR-001, FR-003, FR-013, FR-014 |
| 2 | Pasar por "Solo comisión" y "Sin comisión" | Faltan el valor, o la comisión y los pagos, también en listas y textos; la grilla no deja huecos | FR-014, FR-017, FR-019 |
| 3 | En los dos casos, revisar la respuesta del mock con un punto de interrupción en `dashboard.api.js` | Los campos ocultos no existen | FR-030, FR-031, SC-004 |
| 4 | Comparar las cifras | Los indicadores coinciden con la suma del gráfico. Las listas nunca superan el total; pueden sumar menos, porque muestran 3 filas y hay ventas sin evento | FR-032 |
| 5 | Mirar el dato secundario de cada indicador en los tres períodos; repetir en "Sin ventas" | Variación, parte de los clicks, ticket promedio y "Confirmada + pendiente"; lo que no llega no se muestra | FR-015 |
| 6 | "Sin ventas" y "Sin ventas ni links" | El mensaje reemplaza solo el gráfico; el segundo, sin mención a links | FR-004 |
| 7 | "Sin conexión" y "Configuración con error" | Error con "Reintentar"; el encabezado sigue | FR-004 |
| 8 | Copiar y pegar el link principal | Link correcto; «¡Copiado!» 2 segundos | FR-005, FR-006 |
| 9 | Compartir en un celular, cerrar el menú, y repetir en un navegador sin menú | Menú nativo; cerrar no da error; sin menú, se copia | FR-007 |
| 10 | Bloquear el permiso de copiar | Aviso, sin «¡Copiado!» | FR-006 |
| 11 | Elegir venue y evento; cambiar a un venue sin ese evento | Opciones del alcance; el evento vuelve a "Todos mis eventos" | FR-008 |
| 12 | "Este mes", y "Personalizado" con fechas válidas, invertidas, futuras y de más de 12 meses | Las válidas cambian los resultados; las otras explican el motivo | FR-010 |
| 13 | "Mensual" | Cambia solo el gráfico | FR-009 |
| 14 | "Solo vía mis links" | Bajan ventas, valor y comisión; clicks y registros no cambian | FR-011 |
| 15 | "Sin links" y "Solo mis ventas" | Sin selector de origen | FR-011 |
| 16 | Cambiar filtros rápido | Queda el último; "Actualizando…" mientras tanto; link, saludo y pagos no cambian | FR-012 |
| 17 | "Falla al filtrar": volver a la pestaña después de 1 minuto y, después, cambiar un filtro | Al volver, se conservan las cifras; al filtrar, el error reemplaza solo los resultados | FR-004 |
| 18 | 12 meses por semana, a 320 px | Todas las semanas a la vista, 8 etiquetas como máximo | FR-016, FR-029 |
| 19 | Recorrer el gráfico con flechas, toque y lector de pantalla | Se conocen los valores de cada período | FR-016, FR-029 |
| 20 | Ver "Tus pagos" en Liverpool y "Solo comisión" | "—" en uno y monto en el otro; "Ver detalle de pagos" va a Pagos | FR-017, FR-018 |
| 21 | "Listas largas" | 3 filas; el próximo sin ventas, antes que los terminados; sin botón en terminados y filas sin link | FR-019, FR-020, FR-022 |
| 22 | "Secciones apagadas" | Todas las filas, sin "Todos los links"; navegación con Mi panel y Ventas; `/pagos` lleva a `/panel` | FR-021 a FR-023 |
| 23 | Navegar en escritorio y a 375 px | Sección actual marcada; barra inferior que no tapa contenido; avisos provisionales | FR-023 a FR-025 |
| 24 | "En pausa" y "En pausa sin comisión" | Aviso según el caso, sin descuento y botones desactivados | FR-026 |
| 25 | Ver el panel a 320, 375, 768, 1024 y 1440 px | Sin desplazamiento horizontal; orden de FR-028; desde 768 px, "Tus pagos" a la derecha del gráfico y las listas lado a lado; botones de 44 px | FR-027, FR-028, SC-005 |
| 26 | Cambiar de afiliado con filtros aplicados | Filtros iniciales; nunca se ven datos del anterior | FR-002 |
| 27 | "Acceso quitado": volver a la pestaña después de 1 minuto | Se aplica la regla de la spec 001 | FR-002 |
| 28 | "Argentina", con `VITE_COUNTRY=ar`: el formato sale del país de la publicación | Formato y moneda argentinos | FR-032 |
| 29 | Dejar el panel abierto 5 minutos | "actualizado hace 5 min" y fechas del período | FR-034 |
| 30 | Ingresar con cada rol | El mismo panel | FR-001 |
| 31 | Recorrer todo con teclado | Foco visible y orden lógico | FR-029 |
| 32 | "Tus pagos" en Liverpool, "Quincenal" y "Por evento" | Liverpool: "A cobrar en" el mes en curso, "ventas confirmadas de" el anterior. Los otros: "A cobrar", sin mes ni aclaración | FR-017 |

## Contra el backend

Con `VITE_USE_MOCKS=false` y el backend local (`backoffice-backend`, rama `feature-portal-afiliados`, con la Phase 18). Usa la base compartida: solo consultar, con un afiliado que ya exista y haya sido creado en ese mismo backend (ver MEMORY.md). Ingresar actualiza el último ingreso de la persona.

| # | Comprobar | Requisitos |
|---|-----------|------------|
| 33 | Abrir el panel: un solo pedido a `/panel` y uno a `/alcance`, sin errores de validación en la consola; las cifras de la pantalla son las de la respuesta | FR-001, FR-032 |
| 34 | Cada filtro viaja con el nombre del contrato: `period`, `date_from`, `date_to`, `group_by`, `venue_id`, `event_id`, `origin`; `origin` no viaja si no puede elegirlo | FR-008 a FR-011 |
| 35 | Copiar el link principal y el de un venue: lo copiado es la `url` completa, con `afi` y `afi_link` | FR-006, FR-020 |
| 36 | Con un afiliado que no ve valor o comisión, la respuesta no trae esos campos y la pantalla no los menciona | FR-014, FR-030, FR-031 |
| 37 | Simular en el navegador un 404 y un 403 `19028` de `/panel`: el 404 vuelve a pedir el alcance; el 403, la configuración | FR-002, FR-008 |
| 38 | Apagar el backend: error con "Reintentar"; con cifras en pantalla, se conservan | FR-004 |
| 39 | Medir la carga y un cambio de filtro, también con 12 meses | SC-001, SC-006 |

## Cierre

1. `npm run lint` y `npm run build` sin errores; el build no contiene `mock`, `panel@seeker.test` ni afiliados simulados.
2. Velocidad con 4G normal, con la versión compilada: panel en menos de 3 s y filtros en menos de 2 s (SC-001, SC-006).
3. Repetir ingreso, cambio de afiliado y cierre de sesión de la [spec 001](../001-portal-access/quickstart.md), y los resultados de la [002](../002-shared-results-view/quickstart.md).
4. SC-002 y SC-003 se miden con personas, fuera de esta guía.
