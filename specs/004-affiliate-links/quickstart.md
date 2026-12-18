# Guía de validación: Mis links

## Preparación

```bash
npm install
VITE_USE_MOCKS=true npm run dev      # o en .env.development.local
```

Ingresar con `panel@seeker.test` / `Seeker2026demo`, elegir el afiliado del caso y abrir "Mis links" (o `/mis-links`).

## Afiliados simulados

Son los de la spec 003; esta feature agrega uno ("Sin links asignados").

| Afiliado | Qué prueba |
|----------|------------|
| Liverpool | El diseño: link principal, venues y eventos, uno que vence pronto |
| Listas largas | Muchos links, nombres largos, vencido, pausado, sin descuento, "Solo seguimiento"; un link cuyo QR falla y otro cuya historia no se puede generar |
| Sin comisión | No ve su comisión en Mi panel, pero ve "Genera comisión" y "Solo seguimiento" |
| En pausa | Aviso de pausa, "Ya no aplica descuento" y todo lo de compartir desactivado |
| Argentina | Formato de números y fechas de Argentina |
| Sin alcance | Solo el link principal |
| Sin links asignados | Comparte links pero no tiene ninguno: estado vacío |
| Sin links, Secciones apagadas | Sin la sección: no aparece en la navegación y `/mis-links` lleva a `/panel` |
| Sin conexión | Falla la lista: error con "Reintentar" |
| Configuración con error, Acceso quitado | Reglas de `AffiliateAccessGate` (spec 003) |

## Escenarios

| # | Pasos | Resultado esperado | Requisitos |
|---|-------|--------------------|------------|
| 1 | Liverpool: abrir Mis links | Título, texto, filtros con cantidades, buscador y una tarjeta por link; "Tu link principal" primero | FR-004, FR-005, FR-008, FR-009 |
| 2 | Revisar una tarjeta de evento, una de venue y la principal | Tipo, nombre, detalle ("venue · fecha", "Todos los eventos del venue", "Todos tus venues"), vencimiento, link, descuento, atribución y las 3 cifras | FR-005, FR-007 |
| 3 | Liverpool: link que vence pronto | "Vence pronto" con la fecha | FR-006 |
| 4 | "Copiar" en una tarjeta y pegar | El link de esa tarjeta; «¡Copiado!» 2 s en ese botón; el ancho no cambia | FR-012 |
| 5 | Copiar en dos tarjetas seguidas | «¡Copiado!» pasa al último botón | Caso límite |
| 6 | "WhatsApp" | Pestaña nueva de WhatsApp con el mensaje de ese link | FR-013 |
| 7 | "Más" en un celular y en una computadora sin menú para compartir | Menú del dispositivo; sin menú, copia con «¡Copiado!». Cerrar el menú no muestra error | FR-014 |
| 8 | Bloquear el portapapeles (permiso denegado) y copiar | Aviso con el link para copiarlo a mano; sin «¡Copiado!» | FR-012 |
| 9 | "Venues", "Eventos" y "Todos" | Solo los de ese tipo; el principal solo en "Todos" | FR-009 |
| 10 | Buscar "auditorio", "AUDITORIO" y "plaza de toros" sin acento; después algo que no existe | Coincide igual; sin coincidencias, aviso con "Ver todos" | FR-010, FR-011 |
| 11 | "QR" → PNG y SVG | Se descargan `qr-<slug>.png` y `qr-<slug>.svg` | FR-015 |
| 12 | Listas largas: QR del link que falla | Aviso "No pudimos descargar el QR." y se puede reintentar | FR-016 |
| 13 | Mensaje listo: elegir un link con descuento y uno sin | El mensaje cambia; con descuento lo menciona | FR-017, FR-018 |
| 14 | "Copiar mensaje" | Copia el texto completo y muestra «¡Copiado!» | FR-018 |
| 15 | "Descargar historia (1080×1920)" | Se descarga `historia-<slug>.png` de 1080 × 1920 px | FR-019 |
| 16 | Listas largas: elegir el link vencido y el pausado en el mensaje listo | "Copiar mensaje" y "Descargar historia" desactivados, con el motivo | FR-020 |
| 17 | Listas largas: historia del link que no se puede generar | Aviso con el motivo, sin descarga | FR-020 |
| 18 | Listas largas: tarjetas vencida y pausada | Estado, "Ya no aplica descuento", cifras visibles y compartir desactivado | FR-023 |
| 19 | En pausa | Aviso de pausa, "Ya no aplica descuento", todo lo de compartir desactivado y cifras visibles | FR-022 |
| 20 | Sin comisión | Sigue viendo "Genera comisión" o "Solo seguimiento" | FR-029 |
| 21 | Sin links asignados; Sin conexión y "Reintentar" | Estado vacío; error que se recupera | FR-021 |
| 22 | Sin links y Secciones apagadas: navegación y `/mis-links` | No aparece y lleva a `/panel` | FR-001 |
| 23 | Cambiar de afiliado con un filtro y una búsqueda puestos | Links del nuevo afiliado, "Todos" y sin búsqueda | Caso límite |
| 24 | Recorrer la página con teclado y lector de pantalla | Foco visible; cada botón dice de qué link es; «¡Copiado!» se anuncia | FR-025 |
| 25 | Ver la página a 320, 375, 768, 1024 y 1440 px con Listas largas | Sin desplazamiento horizontal; 1, 2 y 3 columnas; botones de 44 px en el celular; barra inferior con "Links" marcada | FR-024, SC-005 |
| 26 | Revisar en las herramientas del navegador las respuestas de cada afiliado | Sin porcentajes, montos ni bases de comisión, ni "Al vencer" | FR-026, SC-004 |
| 27 | Compilar con mocks, servir, red 4G normal (8,1 Mb/s, 165 ms) sin caché y abrir Mis links | Links en menos de 3 s; filtrar y buscar en menos de 1 s | SC-001, SC-003 |

Al cerrar se repiten los escenarios de copiar y de listas de Mi panel (spec 003), porque comparten código.
