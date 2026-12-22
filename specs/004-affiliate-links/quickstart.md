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
| Listas largas | Muchos links, nombres y direcciones largos, vencido, pausado, evento cancelado, evento terminado sin vencimiento, sin descuento, "Solo seguimiento"; un link cuyo QR falla y otro cuya historia no se puede generar |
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
| 11 | "QR" → PNG y SVG | Se descargan `qr-<nombre>-<id>.png` y `.svg` | FR-015 |
| 12 | Listas largas: QR del link que falla | Aviso "No pudimos descargar el QR." y se puede reintentar | FR-016 |
| 13 | Mensaje listo: elegir un link con descuento y uno sin | El mensaje cambia; con descuento lo menciona | FR-017, FR-018 |
| 14 | "Copiar mensaje" | Copia el texto completo y muestra «¡Copiado!» | FR-018 |
| 15 | "Descargar historia (1080×1920)" | Se descarga `historia-<nombre>-<id>.png` de 1080 × 1920 px | FR-019 |
| 16 | Listas largas: elegir el link vencido, el pausado y el del evento cancelado en el mensaje listo | "Copiar mensaje" y "Descargar historia" desactivados, con el motivo | FR-020 |
| 17 | Listas largas: historia del link que no se puede generar | Aviso con el motivo, sin descarga | FR-020 |
| 18 | Listas largas: tarjetas vencida, pausada, de evento cancelado y de evento terminado sin vencimiento ("Vencido") | Estado, "Ya no aplica descuento", cifras visibles y compartir desactivado | FR-023 |
| 19 | En pausa | Aviso de pausa, "Ya no aplica descuento", todo lo de compartir desactivado y cifras visibles | FR-022 |
| 20 | Sin comisión | Sigue viendo "Genera comisión" o "Solo seguimiento" | FR-029 |
| 21 | Sin links asignados; Sin conexión y "Reintentar" | Estado vacío; error que se recupera | FR-021 |
| 22 | Sin links y Secciones apagadas: navegación y `/mis-links` | No aparece y lleva a `/panel` | FR-001 |
| 23 | Cambiar de afiliado con un filtro y una búsqueda puestos | Links del nuevo afiliado, "Todos" y sin búsqueda | Caso límite |
| 24 | Recorrer la página con teclado y lector de pantalla | Foco visible; cada botón dice de qué link es; «¡Copiado!» se anuncia | FR-025 |
| 25 | Ver la página a 320, 375, 768, 1024 y 1440 px con Listas largas | Sin desplazamiento horizontal; 1, 2 y 3 columnas; botones de 44 px en el celular; barra inferior con "Links" marcada | FR-024, SC-005 |
| 26 | Revisar en las herramientas del navegador las respuestas de cada afiliado | Sin porcentajes, montos ni bases de comisión, ni "Al vencer" | FR-026, SC-004 |
| 27 | Compilar con mocks, servir, red 4G normal (8,1 Mb/s, 165 ms) sin caché y abrir Mis links | Links en menos de 3 s; filtrar y buscar en menos de 1 s | SC-001, SC-003 |
| 28 | Listas largas: link largo en la tarjeta; copiarlo, y copiarlo con el portapapeles bloqueado | Un renglón con "…"; se copia completo; el aviso lo muestra completo | FR-005, FR-012 |
| 32 | Listas largas: tarjetas a la página del afiliado | Una dice "Tu link principal" y va primera; la otra, "Página del afiliado". Las dos con "Todos tus venues" y solo en "Todos" | FR-005, FR-008, FR-009 |

Contra el backend local (sin mocks), con un afiliado que comparta links:

| # | Pasos | Resultado esperado | Requisitos |
|---|-------|--------------------|------------|
| 29 | Abrir Mis links | Las tarjetas coinciden con la respuesta de `/links`: orden, estado, descuento y cifras | FR-005 a FR-008 |
| 30 | Descargar QR (PNG y SVG) e historia, y escanear los QR | Llevan al link de la tarjeta | FR-015, FR-019, SC-006 |
| 31 | 403 `19028` y `19029` en la lista; 409, 404 y 500 en una descarga (API simulada) | Se vuelve a pedir la configuración; aviso de no disponible con la lista actualizada; aviso de falla | FR-001, FR-016, FR-020 |
| 33 | Historia que responde 202 y después llega `portal_story.completed` | "Preparando…" y se descarga sola un PNG, una sola vez; la conexión se cierra | FR-019 |
| 34 | 202 y la historia termina antes de quedar suscripto | Se descarga igual, sin aviso | FR-019 |
| 35 | 202 y llega `portal_story.failed` | Aviso de falla, lista actualizada y se puede reintentar | FR-020 |
| 36 | 202 y no llega ningún aviso, o Reverb no autoriza el canal | Aviso de falla (a los 2 minutos o en el momento), sin descarga | FR-020 |
| 37 | 202, con avisos de otro link o de una exportación en el medio | Se ignoran: sigue "Preparando…" | FR-019 |
| 38 | 202 y salir de Mis links | Se corta la conexión y no se descarga nada | FR-019 |

Los escenarios 33 a 38 necesitan un backend con Reverb (develop) o una API y un WebSocket simulados: el Docker local no emite avisos.

Al cerrar se repiten los escenarios de copiar y de listas de Mi panel (spec 003), porque comparten código.
