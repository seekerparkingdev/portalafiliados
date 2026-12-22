# Guía de validación: Pagos y facturas

## Preparación

```bash
npm install
VITE_USE_MOCKS=true npm run dev      # o en .env.development.local
```

Ingresar con `panel@seeker.test` / `Seeker2026demo` (Admin), elegir el afiliado del caso y abrir "Pagos" (o `/pagos`). Para los roles: `varios@seeker.test` (Lectura en Liverpool) y `cuenta@seeker.test` (Finanzas en Ocesa). Para Argentina, `VITE_COUNTRY=ar`.

## Afiliados simulados

Son los de las specs 003 a 006; esta feature agrega los marcados como nuevos (A20).

| Afiliado | Qué prueba |
|----------|------------|
| Liverpool | El diseño: octubre esperando factura, "Datos para facturar", CLABE terminada en 4821 e historial de 5 meses; punto en "Pagos" |
| Factura en revisión (nuevo) | "En revisión", nombre de la factura y "Reemplazar factura" |
| Factura rechazada (nuevo) | El motivo de Finanzas y la zona para subir otra; punto en "Pagos" |
| Lista para pagar (nuevo) | Factura aprobada, sin zona para subir ni datos para facturar |
| Pago nuevo (nuevo) | La última pagada en la tarjeta, con fecha, medio, referencia y "Descargar comprobante"; el punto se apaga al abrir Pagos |
| Acumulada (nuevo) | Bajo el mínimo: "Acumulada", sin barra ni zona para subir |
| Sin factura obligatoria (nuevo) | Barra con "Liquidado" y "Pagado"; sin datos para facturar ni zona para subir |
| Sin IVA (nuevo) | El monto para facturar sin "+ IVA" |
| Quincenal (nuevo) | Períodos "1–15 oct 2026" en la tarjeta y el historial |
| Por evento (nuevo) | Períodos con el nombre del evento; 3 abiertas: aviso "Tenés 2 liquidaciones más por facturar" y elegirlas desde el historial |
| Listas largas | Historial de varias páginas de 12 |
| Sin ventas | Sin liquidaciones; la cuenta de cobro se sigue viendo |
| Datos para cobrar pendientes (nuevo) | "Completar datos para cobrar" y el aviso junto a la subida; el formulario en `/pagos/datos-para-cobrar` |
| Cuenta en espera (nuevo) | "Pagos en espera hasta el …" |
| Factura que no coincide (nuevo) | Al subir: "El monto de la factura no coincide con la liquidación ($20,855.00)." |
| RFC que no coincide (nuevo) | Al subir: "El RFC de la factura no coincide." ("El CUIT de la factura no coincide." con `VITE_COUNTRY=ar`) |
| Sin comisión | Pagos en la navegación y con montos, aunque Mi panel no tenga "Tus pagos" |
| Secciones apagadas | Pagos no aparece; `/pagos` y `/pagos/datos-para-cobrar` llevan a `/panel` |
| En pausa | Pagos igual que siempre |
| Sin conexión | Error con "Reintentar"; subir y guardar dicen que no hay conexión |
| Falla la descarga | "No pudimos descargar el comprobante." |
| Argentina | Solo PDF, CUIT sin uso de CFDI, CBU / CVU, montos en ARS |

## Escenarios

1. **Historia 1**: abrir cada afiliado de estado y comparar etiqueta, barra, textos y montos con [data-model.md](./data-model.md) (`SettlementStatus`). Liverpool contra el Figma (nodo 5357:26369) a 1440 px.
2. **Historia 2**: en Liverpool, "Copiar datos" y pegar en un editor (un dato por línea). Subir un PDF y un XML: pasa a "En revisión". Probar solo el PDF, un archivo de 11 MB y un `.png`: avisa antes de enviar. En "Factura que no coincide", el aviso del monto; en "RFC que no coincide", el del RFC. Reemplazar en "Factura en revisión". Repetir con `VITE_COUNTRY=ar`.
3. **Historia 3**: en "Listas largas", recorrer las páginas ("Mostrando 13–24 de …"). Descargar un comprobante. En "Por evento", elegir otra abierta: la tarjeta y la dirección (`?liquidacion=`) cambian; "Atrás" no vuelve a la anterior.
4. **Historia 4**: "Actualizar datos bancarios" con una CLABE válida, con espacios y con 17 dígitos. Después del guardado, el aviso de 24 h. En "Datos para cobrar pendientes", completar el formulario y volver a `/pagos`.
5. **Historia 5**: "Sin ventas", "Sin conexión", "Secciones apagadas", "En pausa" y "Sin comisión".
6. **Roles**: con `varios@seeker.test` (Lectura), ningún botón de subir, reemplazar, actualizar ni completar; sí "Descargar"; sin punto en "Pagos". Con `cuenta@seeker.test` (Finanzas), todo como Admin.
7. **Navegación**: el punto en el encabezado y en la barra inferior; al cambiar de afiliado, se actualiza.
8. **Privacidad**: después de usar la cuenta y los datos para cobrar, buscar CLABE, CBU, RFC o CUIT completos en `localStorage`, `sessionStorage` y la consola: no aparecen. En las respuestas, ningún porcentaje ni base.
9. **Anchos**: 320, 375, 767, 768, 1024, 1280 y 1440 px sin desplazamiento horizontal; historial como tarjetas debajo de 768 px.
10. **Accesibilidad**: todo con teclado, incluida la zona para subir; el paso actual se anuncia; áreas táctiles de 44 px.
11. **Velocidad**: con el build simulado y 4G normal, la tarjeta en menos de 3 s (SC-001).
12. **Regresiones**: Ventas sigue paginando igual (D13); la activación (spec 001) sigue igual con México y Argentina (D7); "Tus pagos" de Mi panel lleva a `/pagos`.

## Comprobaciones finales

```bash
npm run lint
npm run build
```

Y el build sin mocks no contiene datos simulados de Pagos.

## Etapa 1: conexión con el backend (2026-12-22)

Los escenarios de arriba son de la etapa 2. Para esta etapa:

1. **E1, montos**: iguales a "Tus pagos" de Mi panel, con y sin cobro por mes; sin "Cobrado en" (FR-034, FR-035, SC-007).
2. **E2, quién ve qué**: Admin, Finanzas y Lectura, con y sin comisión, según la tabla del plan. Revisar en la red que Lectura no pide `datos-cobro` (FR-001, FR-003, SC-004).
3. **E3, cambio de cuenta**: con espacios, con 17 dígitos y con una que Seeker rechaza. Después, el aviso con la fecha límite y los 4 dígitos anteriores; al recargar, el aviso de cambio sin confirmar (FR-022, FR-023).
4. **E4, hora**: con `VITE_COUNTRY=mx`, 3 horas menos que la del backend; con `ar`, la misma (FR-038).
5. **E5, confirmar**: abrir el link no cambia nada; el botón confirma; usarlo otra vez, vencido o sin `token` dice que ya no sirve; con y sin sesión (FR-036, FR-037, SC-008).
6. **E6, completar datos**: todos y solo algunos; razón social y RFC sin editar; otra persona los cargó mientras tanto (FR-024).
7. **E7, fallas**: montos y cuenta por separado; sección apagada y rol cambiado con Pagos abierto; en pausa (FR-002, FR-026).
8. **E8, lo oculto**: ningún pedido a liquidaciones ni avisos, sin punto en "Pagos"; la publicación no contiene esas pantallas ni datos simulados (Etapas).
9. **E9, privacidad**: ni cuenta ni código del link en el almacenamiento ni en la consola (FR-025).
10. **E10, anchos y teclado**: 320 a 1440 px, con teclado y áreas de 44 px (FR-030, FR-031, SC-006). Montos en menos de 3 s con 4G (SC-001).
11. **E11, regresiones**: activación (paso 2), "Tus pagos" de Mi panel y Cuenta y equipo.
12. **E12, backend real**: E1 a E3, E5 y E6 contra el Docker local, con el email en Mailpit. Escribe en la base de develop: pedir OK antes.

### Casos simulados de la etapa 1

| Caso | Dónde |
|------|-------|
| Todo cargado; otra frecuencia; sin comisión; sección apagada | Liverpool; Quincenal; Sin comisión; Secciones apagadas |
| Faltan todos los datos; falta solo la constancia; los carga otra persona | Datos para cobrar pendientes; Falta la constancia; Datos cargados por otra persona |
| Cambio sin confirmar | Cuenta en espera |
| Cuenta que no es válida | 18 ceros (22 en Argentina) |
| Falla la carga | Sin conexión |
| Links del email | `/confirmar-cuenta?token=demo-vigente` (sirve una vez), `demo-intentos` (demasiados intentos) y cualquier otro (ya no sirve) |
