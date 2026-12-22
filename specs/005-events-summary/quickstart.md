# Guía de validación: Resumen de eventos

## Preparación

```bash
npm install
VITE_USE_MOCKS=true npm run dev      # o en .env.development.local
```

Ingresar con `panel@seeker.test` / `Seeker2026demo`, elegir el afiliado del caso y abrir "Eventos" (o `/eventos`).

## Afiliados simulados

Son los de las specs 003 y 004; esta feature agrega tres (A9).

| Afiliado | Qué prueba |
|----------|------------|
| Liverpool | El diseño: próximos y uno en curso, en varios venues, con reservas vía links, valor y comisión |
| Listas largas | Muchos eventos, nombres largos, finalizados; venues con 1, 2 y 3 o más estacionamientos |
| Solo comisión | Sin valor: ni columna ni total |
| Sin comisión | Sin comisión: ni columna ni total |
| Solo mis ventas | Ve solo las ventas de sus links: reservas sin paréntesis ni "vía tus links" |
| Sin links | No comparte links: ve todas las ventas, sin "vía tus links" |
| Con service charge (nuevo) | La nota y el total de valor no dicen "sin service charge" |
| Con extras (nuevo) | La nota dice que los extras y seguros están incluidos |
| Muchos eventos (nuevo) | 60 finalizados: 3 páginas; algunos sin estacionamientos |
| Sin eventos próximos (nuevo) | Lista larga con solo finalizados: aviso con "En curso" y "Finalizados" |
| Sin alcance | Ningún evento: estado vacío |
| Eventos apagados (nuevo), Secciones apagadas | Sin la sección: no aparece en la navegación, `/eventos` lleva a `/panel` y Mi panel no muestra "Ver todos los eventos" |
| En pausa | Ve sus eventos y cifras igual |
| Argentina | Formato de números, montos y fechas de Argentina |
| Sin conexión | Falla la carga: error con "Reintentar" |
| Falla al filtrar | Carga bien y falla al cambiar de filtro: se conservan los datos y el error reemplaza la tabla |
| Configuración con error, Acceso quitado | Reglas de `AffiliateAccessGate` (spec 003) |

## Escenarios

| # | Pasos | Resultado esperado |
|---|-------|--------------------|
| E1 | Liverpool, abrir Eventos | Título, texto, "Próximos" elegido, "Todos mis venues", cuatro totales y la tabla solo con los que no empezaron, del más cercano al más lejano (US1, FR-009, FR-013) |
| E2 | Liverpool, mirar un evento de varios días y los montos | Fecha con el día en que empieza ("24 oct 2026"); montos de un millón o más abreviados ("$1.68M") con el monto completo al pasar el mouse y para el lector de pantalla (D10) |
| E3 | Liverpool, mirar reservas | "1,204 (201)" en las filas y "<n> vía tus links" en el total (FR-006) |
| E4 | Listas largas, mirar "Venue · estacionamientos" | Nombres con 1 o 2; "<n> estacionamientos" con 3 o más (FR-005); "Festival de Primavera" aparece con ceros, no como error |
| E5 | Mirar el pie de la tabla | La nota de alcance y montos y la indicación de que un clic abre Ventas (FR-010) |
| E6 | Con service charge | La nota no dice que excluye el service charge; el total de valor no dice "sin service charge" |
| E34 | "Solo comisión" | La nota dice "Solo aparecen eventos de tu alcance." y no nombra el valor ni el service charge (FR-010) |
| E7 | Solo comisión y Sin comisión | Falta la columna y el total que no corresponde; en la respuesta tampoco llega (FR-008, FR-021) |
| E8 | Solo mis ventas y Sin links | Reservas sin paréntesis y sin "vía tus links" |
| E9 | Liverpool, "En curso"; Listas largas, "Finalizados" | Solo los que están en curso; después los terminados, del más reciente al más antiguo, con "Finalizado" (FR-013) |
| E10 | Listas largas, "Finalizados" | Los terminados del catálogo largo ("Gira de Otoño", "Copa Universitaria"), del más reciente al más antiguo |
| E11 | Elegir un venue y cambiar de estado | El venue sigue elegido; tabla y totales de ese venue; "Eventos donde participás" y sus próximos cuentan todos los estados del venue; reservas, valor y comisión cambian con el estado (FR-013) |
| E12 | Venue y estado sin eventos | Aviso y opción de volver a "Todos mis venues" (FR-014) |
| E13 | Cambiar de filtro con la red lenta | Los datos anteriores siguen a la vista, señalados como en actualización, hasta que llegan los nuevos |
| E14 | Elegir un evento con el mouse, con Tab y Enter, y en el celular | Se abre Ventas con ese evento elegido (FR-015) |
| E15 | Mi panel de Liverpool, "Mis eventos" | "Ver todos los eventos" al pie, también en el celular, con 44 px de alto; abre Eventos (FR-004) |
| E16 | Sin eventos próximos | Aviso y opción de ver "En curso" o "Finalizados" (FR-016) |
| E17 | Sin alcance | "Todavía no participás en eventos." (FR-016) |
| E18 | Sin conexión | "No pudimos cargar tus eventos" y "Reintentar"; el resto del portal funciona |
| E19 | Falla al filtrar | Al cambiar de filtro, el error reemplaza la tabla y "Reintentar" la recupera |
| E20 | Eventos apagados: navegación, `/eventos` y Mi panel | Sin "Eventos" en el encabezado; `/eventos` lleva a `/panel`; sin "Ver todos los eventos" (FR-001) |
| E21 | En pausa | Ve sus eventos y cifras (FR-017) |
| E22 | Argentina | "1.204", montos en ARS y fechas de Argentina |
| E23 | Cambiar de afiliado desde el menú y volver a Eventos | Filtros en "Próximos" y "Todos mis venues", con los eventos del nuevo afiliado |
| E24 | Menos de 768 px, de 320 a 767 | Barra inferior sin "Eventos"; totales en 2 columnas; una tarjeta por evento con todos sus datos; sin desplazamiento horizontal; filtros y tarjetas de 44 px o más (FR-018) |
| E25 | 768, 1024 y 1440 px | La tabla del diseño, sin desplazamiento horizontal; los nombres largos pasan a otra línea |
| E26 | Teclado y lector de pantalla | La tabla anuncia sus columnas y las tarjetas el nombre de cada dato; el estado se lee como texto (FR-019) |
| E27 | Revisar las respuestas en las herramientas del navegador | Sin porcentajes, bases, tipo de regla, service charge por reserva ni datos de clientes (FR-020, SC-004) |
| E28 | 4G normal (8,1 Mb/s, 165 ms), sin caché, build con mocks | Eventos a la vista en menos de 3 s (SC-001); cambiar de filtro en menos de 2 s (SC-002) |
| E29 | Muchos eventos, "Finalizados": "Siguiente", "Anterior" y después cambiar de estado o de venue | "Mostrando 1–25 de 60", 25 filas por página sin repetir, totales iguales en todas; el foco pasa a la lista; al cambiar un filtro vuelve a la primera (FR-024) |
| E30 | Muchos eventos, un evento sin estacionamientos | "<venue> · 0 estacionamientos" (FR-005) |
| E31 | Con extras, y una configuración con extras y service charge (API simulada) | Los textos de A8 (FR-010) |
| E32 | Contra el backend local, con el afiliado 21 | Próximos, En curso y Finalizados cumplen el esquema; 402 eventos; páginas; sin pantallas con error (FR-023) |
| E33 | API simulada: 403 `19028` y `19029`, 404 por un venue que salió del alcance, falla de los venues, página que ya no existe | Lo que dice `contracts/api.md`; con la página inexistente, vuelve a la primera |

Al cerrar se repiten los escenarios de las listas, la navegación y la barra inferior de Mi panel (spec 003) y la navegación de Mis links (spec 004).
