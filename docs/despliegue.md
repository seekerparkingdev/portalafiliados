# Despliegue del portal de afiliados

## Alcance

- `dev` -> cluster `develop` -> `https://partners.seekerdev.com`.
- `stg` -> cluster `staging` -> `https://partners.seekertest.com`.
- Ramas creadas desde `master`; no se modifica producción.
- React se compila para Argentina, sin mocks. `VITE_API_URL=/api/admin/v1`.
- Nginx sirve la SPA y reenvía `/api/` y `/app/` al servicio interno `backoffice-backend-service` del mismo cluster. No se abre CORS ni se añaden credenciales del backend al frontend.
- Reverb usa exclusivamente `VITE_REVERB_APP_KEY`, clave pública. Nunca usar `REVERB_APP_SECRET` ni credenciales de pagos en variables `VITE_*`.

## CI/CD en Cloud Build

Conectar `seekerparkingdev/portalafiliados` a Cloud Build (región global) y crear dos triggers por push con archivo `cloudbuild.yaml`:

- `portalafiliados-dev`: rama `^dev$`, `_ENV=dev`, `_GKE_CLUSTER=develop`.
- `portalafiliados-stg`: rama `^stg$`, `_ENV=stg`, `_GKE_CLUSTER=staging`.
- En cada trigger configurar `_REVERB_APP_KEY` con la clave pública del backend de ese entorno.
- Service account: `66031992383-compute@developer.gserviceaccount.com`, igual que los pipelines existentes. Requiere acceso a Artifact Registry/GCR, logs y despliegue en el cluster; no necesita leer secretos del backend durante el build.

El build valida entorno/cluster, instala con `npm ci`, ejecuta lint sobre código propio, compila, publica imagen con entorno y SHA y despliega esperando disponibilidad. Si lint o build fallan, no despliega. No cambia DNS ni rutas de ingress automáticamente.

## Entrada HTTP y DNS

Después de desplegar Deployment, Service y BackendConfig, preparar la ruta:

```bash
python3 scripts/configure-ingress.py dev
python3 scripts/configure-ingress.py stg
# Aplicar solo tras revisar la salida:
python3 scripts/configure-ingress.py dev --apply
python3 scripts/configure-ingress.py stg --apply
```

El script añade únicamente el host de partners al ingress existente, conserva otras rutas y rechaza un host ya configurado distinto. El backend usa health check `/healthz`.

Para Boti, en Cloudflare (verificar IP del ingress antes de crear):

- A `partners.seekerdev.com` -> `34.13.73.47`, con proxy habilitado.
- A `partners.seekertest.com` -> `34.117.1.61`, con proxy habilitado.

HTTPS público puede terminar en Cloudflare, pero eso no implica TLS hasta el origen. Los ingress actuales solo exponen HTTP y no tienen certificado TLS configurado. Boti debe confirmar una política de conexión al origen compatible para estos hosts. Si se requiere Full/Full (strict), configurar primero HTTPS/certificado en el origen: este cambio NO reduce el modo SSL de las zonas ni instala certificados. No enviar claves privadas por chat.

## Verificación y reversión

- `kubectl rollout status deployment/portalafiliados` en el contexto del entorno.
- Comprobar `/healthz`, `/`, una ruta de SPA, errores 404 de assets inexistentes, login y conexión WebSocket con un usuario de prueba autorizado.
- Las rutas de portal del backend de staging pueden requerir su propio despliegue: el CI del frontend no modifica ni migra el backend.
- Revertir imagen con `kubectl rollout undo deployment/portalafiliados` en el contexto correcto.
- Si se retira un dominio, quitar solo su regla host y su registro DNS, sin reemplazar el ingress completo.
