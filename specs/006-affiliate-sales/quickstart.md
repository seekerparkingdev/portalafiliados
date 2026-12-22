# Guía de validación: Ventas

## Preparación

```bash
npm install
VITE_USE_MOCKS=true npm run dev      # o en .env.development.local
```

Ingresar con `panel@seeker.test` / `Seeker2026demo`, elegir el afiliado del caso y abrir "Ventas" (o `/ventas`). Para los roles, usar las cuentas de la spec 001 (`demo-lectura` y las de Admin y Finanzas).

## Afiliados simulados

Son los de las specs 003 a 005; esta feature agrega tres (A10).

| Afiliado | Qué prueba |
|----------|------------|
| Liverpool | El diseño: ve todas las ventas, con origen, monto, comisión (también en ventas del evento) y estados; varias páginas en "Este mes" |
| Listas largas | Miles de reservas, muchas páginas, nombres largos, reservas sin evento y de otro año con "Personalizado" |
| Solo comisión | Sin monto ni "Valor de las reservas" |
| Sin comisión | Sin "Tu comisión", sin columna ni filtro "Estado" |
| Solo mis ventas | Solo ve las de sus links: sin Origen ni "vía tus links", y el texto del título sin ", incluidas las que no vinieron de tus links" |
| Sin links | No comparte links: ve todas las ventas del evento, sin Origen ni "vía tus links" |
| Comisión solo por sus ventas (nuevo) | Las ventas del evento con "$0.00" |
| Sin detalle por reserva (nuevo), Secciones apagadas | Ventas no aparece en el encabezado ni en la barra inferior; `/ventas` lleva a `/panel`; en Eventos el nombre no es enlace |
| Sin ventas, Sin alcance | Sin reservas: totales en cero y "No hay reservas en este período." |
| En pausa | Ve sus reservas y cifras igual |
| Argentina | Montos, números, fechas y horas de Argentina |
| Sin conexión | Falla la carga: error con "Reintentar" |
| Falla al filtrar | Carga bien y falla al cambiar de filtro o de página |
| Falla la descarga (nuevo) | La lista carga y el CSV falla |

## Escenarios

| # | Pasos | Resultado esperado |
|---|-------|--------------------|
| E1 | Liverpool, abrir Ventas | Título, texto, "Descargar CSV", cinco filtros ("Este mes", "Todos mis venues", "Todos mis eventos", "Todas", "Todos"), tres totales y la tabla de la más nueva a la más vieja (US1, FR-005, FR-006) |
| E2 | Liverpool, mirar las filas | Fecha "20 oct 14:02", "#SK-…", evento con venue debajo, cliente "J*** M.", "Vía tu link" o "Venta del evento", monto, comisión y estado con los colores del diseño; nota de privacidad debajo (FR-006, FR-007, FR-011) |
| E3 | Liverpool, buscar una anulada | Comisión "$0.00" y "Anulada" (US1) |
| E4 | Comisión solo por sus ventas | Toda "Venta del evento" con "$0.00" (US1) |
| E5 | Liverpool, mirar los totales | "Reservas" con "<n> vía tus links" y "<n> anuladas no se cuentan"; "Valor de las reservas" abreviado desde un millón, con el monto completo al pasar el mouse y para el lector; "Tu comisión" con "<monto> por confirmar" (US2, FR-018) |
| E6 | Solo comisión, Sin comisión, Solo mis ventas y Sin links | Cada uno sin las columnas, filtros y totales que su configuración oculta; en las herramientas del navegador, las respuestas tampoco los traen (FR-009, FR-010) |
| E7 | Liverpool, elegir "Esta semana" y después "Personalizado" con un rango válido | La lista y los totales cambian; "Personalizado" rechaza fin anterior al inicio, fechas futuras y más de 12 meses con el motivo (FR-013) |
| E8 | Liverpool, elegir un venue y abrir "Evento" | Solo los eventos de ese venue (FR-013) |
| E9 | Liverpool, "Origen: Vía tus links" y después "Ventas del evento" | Solo las de ese origen, en la lista y en los totales (US3) |
| E10 | Liverpool, "Estado: Por confirmar" | Solo por confirmar (US3) |
| E11 | Listas largas, ir a la página 2 y volver | "Mostrando 51–100 de <total>", el foco en el título de la tabla; cambiar un filtro vuelve a la página 1 (FR-017, D13) |
| E12 | Liverpool, filtros que no encuentran nada | "No hay reservas con estos filtros." y "Ver todas" (A2) |
| E13 | Eventos de Liverpool, clic en un evento finalizado | Ventas con ese evento, su venue y "Todas las fechas", con todas sus reservas; la dirección queda en `/ventas` (US4, FR-015, D12) |
| E14 | Escribir `/ventas?evento=no-existe` | Se ignora: todos los eventos (casos límite) |
| E15 | Liverpool, "Descargar CSV" con un evento elegido | "Preparando…" y se guarda `ventas-<id del afiliado>-<desde>-<hasta>.csv` (o `-todas-las-fechas.csv`) con todas las reservas de esos filtros (no solo la página), las mismas columnas y nada de lo oculto (FR-020) |
| E16 | Solo comisión y Sin comisión, descargar | El CSV no tiene las columnas ocultas (FR-020, SC-004) |
| E17 | Falla la descarga | "No pudimos descargar el CSV." con "Reintentar"; la lista sigue igual (A8) |
| E18 | Sin detalle por reserva | Ventas no aparece; `/ventas` lleva a `/panel`; en Eventos el nombre no es enlace y la nota no menciona Ventas (FR-001, FR-002, A9) |
| E19 | Revisión de código: el mock de reservas responde 403 con `codigo` 19029 sin `sections.sales`, y `useAffiliateSales` vuelve a pedir la configuración al recibirlo (no se puede apagar la sección en vivo con los mocks) | `AffiliateAccessGate` lleva a `/panel` (FR-003) |
| E20 | Sin conexión | "No pudimos cargar tus ventas" con "Reintentar"; el resto del portal funciona (A3) |
| E21 | Falla al filtrar, cambiar un filtro y después de página | Se conservan filtros y totales; el error con "Reintentar" reemplaza la lista (US5) |
| E22 | Sin ventas | Totales en cero y "No hay reservas en este período." (A1) |
| E23 | En pausa | Ve sus reservas y cifras (casos límite) |
| E24 | Argentina | Formatos de Argentina; hora de Buenos Aires (D10) |
| E25 | Listas largas, "Personalizado" que cruza de año | Las reservas del año anterior muestran el año (D10) |
| E26 | Cambiar de afiliado con filtros elegidos | Lista, totales y filtros iniciales del nuevo afiliado |
| E27 | 320, 375, 767, 768, 1024 y 1440 px | Sin desplazamiento horizontal; debajo de 768 px, período, "Filtros (n)" y tarjetas; desde 768 px, la fila de filtros y la tabla; todo control de 44 px o más (FR-023, FR-024) |
| E28 | Solo teclado y lector de pantalla | Orden: descarga, filtros, "Filtros (n)" con su estado, tabla con encabezados, páginas; se anuncian "Mostrando…" y "Actualizando…" (FR-024) |
| E29 | Cuentas Admin, Finanzas y Lectura | Las tres ven Ventas y descargan el CSV (FR-004) |
| E30 | 4G normal (8,1 Mb/s, 165 ms, sin caché) | Reservas en menos de 3 s; cambio de filtro o de página en menos de 2 s (SC-001, SC-002) |
| E31 | Listas largas, CSV de un mes con 5.000 reservas | Se descarga en menos de 10 s y tiene las mismas filas que la lista (SC-005) |
| E32 | `npm run build` sin mocks | El build no contiene datos simulados de Ventas |
| E33 | Liverpool, con un evento elegido y "Todas las fechas", volver a "Todos mis eventos" | El período vuelve a "Este mes" y la opción desaparece (FR-013, A12) |
| E34 | Liverpool, una compra de dos lugares | Dos filas con el mismo número; "Reservas" la cuenta una vez; una reserva sin número muestra el de la compra (FR-006, FR-018) |
| E35 | CSV grande, "Descargar CSV" | "Preparando…" hasta que está listo y se baja solo; si se sale de Ventas, no baja (FR-020) |
| E36 | API simulada: 403 `19028` y `19029`, 404, CSV que falla, evento sin reservas y fuera del alcance | Lo que dice `contracts/api.md` |
| E37 | Contra el backend local, con el afiliado 21 (solo consultas) | Lista, totales, filtros y evento terminado; sin valor, porque ve solo su comisión |

Al terminar, repetir los escenarios de período y navegación de Mi panel (spec 003) y E1 a E10 de Eventos (spec 005).
