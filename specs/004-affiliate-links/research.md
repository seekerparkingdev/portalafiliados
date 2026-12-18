# Investigación: Mis links

Decisiones técnicas del plan. Cada una dice qué se eligió, por qué y qué se descartó.

## D1. Una feature nueva, `links`

- **Decisión**: Mis links va en `src/features/links`, con su página en `/mis-links`, que reemplaza el aviso provisional de la spec 003.
- **Por qué**: la constitución (IV) organiza el código por dominio, y Mis links tiene sus propios datos, mocks y acciones.
- **Descartado**: ponerla dentro de `dashboard`. Las dos pantallas comparten copiar y compartir, pero nada más.

## D2. Copiar, compartir y aviso de pausa pasan a `src/`

- **Decisión**: `useCopyLink` pasa a `src/hooks/`, y `CopyLabel` y `PausedNotice` pasan a `src/components/`. `PausedNotice` recibe el texto armado por cada página.
- **Por qué**: ahora los usan dos features, y la constitución (IV) obliga a subir a `src/` lo que se comparte; una feature no puede importar de otra.
- **Descartado**: copiarlos en `links`. Duplicaría el comportamiento de «¡Copiado!» y la forma de compartir, que deben ser iguales en todo el portal.

## D3. Acceso: comparte links y tiene la sección habilitada

- **Decisión**: en `src/app/sections.js`, Mis links se habilita con `sharesLinks && sections.links`. `AffiliateAccessGate` ya lleva a `/panel` cuando la sección está apagada, también escribiendo la dirección.
- **Por qué**: FR-001 pide las dos condiciones. Hoy en los mocks coinciden, pero el backend las maneja por separado.
- **Descartado**: dejarlo solo en `sections.links`.

## D4. Una sola consulta con todos los links

- **Decisión**: `useAffiliateLinks` pide la lista completa del afiliado; filtrar por tipo y buscar se hace en el navegador, sobre esa lista.
- **Por qué**: SC-003 pide resultados en menos de 1 segundo sin esperar al servidor, y un afiliado tiene decenas de links, no miles (supuesto de la spec).
- **Descartado**: consultar al servidor en cada búsqueda. Sería más lento y no lo necesita el volumen esperado.

## D5. Búsqueda sin mayúsculas ni acentos

- **Decisión**: se compara el texto escrito con el nombre y el venue, los dos pasados a minúsculas y sin marcas diacríticas (`normalize('NFD')` y quitar `\p{Diacritic}`). Se filtra mientras se escribe.
- **Por qué**: FR-010. Con la lista ya cargada, filtrar es inmediato.
- **Descartado**: esperar a que se termine de escribir. No hace falta sin consultas al servidor.

## D6. Descargas de QR e historia

- **Decisión**: las descargas son mutaciones de TanStack Query (`useDownloadLinkFile`) que piden el archivo con `apiClient` como `blob`. Una función común, `src/utils/download-file.js`, lo guarda con un nombre que identifica el link: `qr-<slug>.png`, `qr-<slug>.svg` e `historia-<slug>.png`.
- **Por qué**: la constitución (I) obliga a usar TanStack Query y el cliente único para toda petición. Pedir el archivo con la sesión permite que el servidor rechace una sección apagada o un link vencido (403 y 410) y que la pantalla muestre el motivo (FR-016 y FR-020). La función de guardado sirve también para las facturas de Pagos (4.5).
- **Descartado**: un enlace directo al archivo. No lleva el token de la sesión y no permite mostrar el error en la pantalla.

## D7. QR e historia en los mocks

- **Decisión**: los mocks dibujan archivos de prueba en el navegador: un SVG con una grilla fija y el link corto, su versión PNG, y una historia de 1080 × 1920 px con el nombre, el venue, la fecha, el sello de descuento y el link, sobre el fondo azul de Seeker. No son QR reales.
- **Por qué**: no se agregan dependencias (constitución I) y los QR e historias reales los genera el sistema de Seeker. Alcanza para probar descargas, nombres de archivo, errores y estados.
- **Descartado**: agregar una librería de QR. SC-006 (el QR lleva al link) se verifica con el backend real.

## D8. WhatsApp y "Más"

- **Decisión**: "WhatsApp" abre `https://wa.me/?text=<mensaje>` en una pestaña nueva: en el celular abre la app, y en la computadora WhatsApp Web. "Más" usa `navigator.share({ url })` y, si no existe, copia, como en Mi panel.
- **Por qué**: FR-013 y FR-014. `wa.me` permite elegir el destinatario y funciona sin saber si WhatsApp está instalado.
- **Descartado**: `whatsapp://send`. Falla sin la app instalada.

## D9. Estado, descuento y mensaje los da el sistema de Seeker

- **Decisión**: cada link llega con su `status` (`active`, `expiring`, `expired` o `paused`), su descuento ya calculado y su mensaje para compartir. La pantalla no calcula si vence pronto ni arma el texto.
- **Por qué**: FR-006 y FR-018. Así la fecha "7 días o menos" y el texto con descuento son siempre los del servidor. Con el afiliado en pausa, o con el link vencido o pausado, el descuento no llega (FR-022 y FR-023).
- **Descartado**: calcular "Vence pronto" con la fecha del navegador. Podría no coincidir con el servidor por la zona horaria.

## D10. Catálogo de venues y eventos compartido entre mocks

- **Decisión**: los venues y eventos simulados (hoy dentro del mock de `dashboard`) pasan a `src/mocks/scopes.js`. Los mocks de `dashboard` y de `links` arman los links con la misma dirección: `https://skr.link/<afiliado>-<id>` y `https://skr.link/<afiliado>` para el principal.
- **Por qué**: los links de Mis links tienen que ser los mismos que copia Mi panel. La constitución (VI) permite catálogos compartidos en `src/mocks/`.
- **Descartado**: catálogos separados por feature. Los links no coincidirían entre las dos pantallas.

## D11. Cifras de los mocks

- **Decisión**: los clicks, registros y ventas de cada link se calculan a partir de su identificador, siempre iguales. No se intenta que sumen lo que muestra Mi panel.
- **Por qué**: Mis links muestra totales desde la creación del link (FR-007) y Mi panel muestra un período; no son comparables. Basta con que cada número sea estable entre recargas.
- **Descartado**: reutilizar el generador de ventas de `dashboard`, que no se puede importar desde otra feature.
