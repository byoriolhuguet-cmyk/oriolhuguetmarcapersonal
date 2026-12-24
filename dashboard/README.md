# Panel personal · oriolhuguet.com/dashboard

Next.js 15 (App Router). Acceso solo con contraseña (cookie firmada, 30 días, 8 intentos/15 min por IP). Todo el contenido vive bajo `/dashboard`.

## Desplegar en Vercel
Esta carpeta vive en el repositorio de la web (`oriolhuguetmarcapersonal/dashboard`) y se despliega como un **segundo proyecto de Vercel**. La web principal (`oriolhuguet.com`) reenvía `/dashboard` a ese proyecto con un *rewrite* en su `vercel.json`, y `.vercelignore` evita que el código del panel se publique como archivos estáticos de la web.

1. Vercel → **Add New → Project** → importa el repositorio `oriolhuguetmarcapersonal` otra vez.
   - **Project Name:** `oriolhuguet-dashboard` (si está cogido, avisa: hay que cambiar el destino del rewrite en el `vercel.json` de la raíz).
   - **Root Directory:** `dashboard`. Framework: Next.js (se detecta solo).
   - No añadas un `.vercelignore` en la raíz que excluya `dashboard`: Vercel también lo aplica a este proyecto y el build falla con `NEXT_NO_VERSION`. El código del panel se protege en la web principal con los `redirects` del `vercel.json` de la raíz.
2. **Settings → Environment Variables** (Production): `DASH_PASSWORD_HASH` y `SESSION_SECRET`.
3. **Storage → Create → Upstash Redis** (plan gratis) → *Connect to Project*. Añade solo `KV_REST_API_URL` y `KV_REST_API_TOKEN`. Sin esto los datos solo se guardan en el navegador.
4. **Redeploy**. El panel queda en `https://www.oriolhuguet.com/dashboard`.

## App en el móvil
Abre `oriolhuguet.com/dashboard` en el móvil y añádelo a la pantalla de inicio (iPhone: Safari → Compartir → *Añadir a pantalla de inicio*; Android: Chrome → ⋮ → *Instalar app*). Se abre a pantalla completa, con barra de pestañas abajo (Inicio, Agenda, Proyectos, Finanzas y Más). El service worker no guarda datos en caché: todo se lee siempre de la nube.

## Sincronización entre dispositivos
- Cada cambio se guarda al momento en el dispositivo y, medio segundo después, en la nube (Upstash Redis).
- Al volver a la app (desbloquear el móvil, cambiar de pestaña, recuperar conexión) o al cambiar de sección, se vuelve a leer de la nube lo que hay en pantalla.
- Si un guardado falla (sin cobertura), se reintenta cada 10 s y al recuperar la conexión; lo editado sin conexión se sube al volver.
- Cada lista se guarda entera: si editas la misma lista en dos dispositivos a la vez sin refrescar, gana el último que guarda.

## Cambiar la contraseña
`PW='nueva-contraseña' node scripts/hash-password.mjs` → copia las dos líneas a Vercel (Environment Variables) y redeploy. Cambiar `SESSION_SECRET` cierra todas las sesiones.

## Cómo está montado
- `src/middleware.ts`: bloquea todo (páginas y API) sin sesión válida.
- `src/app/api/data/[key]`: almacén clave-valor (Upstash Redis). Cada lista/tabla es una clave.
- `src/components/RecordList.tsx`: tabla/tablero/formulario genérico; casi todas las secciones son configuración de este componente.
- Proyectos: `proj:<id>:tasks|meetings|fin|folders|clubs|cal…`. Plantilla “Con CRM de clubes” (Recomed) añade CRM y clasificación.

## Conexiones (sección «Conexiones» del panel)
- **Google Calendar (lectura, automático)**: pega en Conexiones la «Dirección secreta en formato iCal» de cada calendario. Se guarda en la clave `secret:gcal` (solo legible desde el servidor). También vale la variable `GCAL_ICS_URLS` (varias separadas por comas). Los eventos aparecen en Inicio, Agenda → Calendario, el informe y la orden «hoy». Se releen cada 5 min.
- **WhatsApp (API oficial de WhatsApp Business / Cloud API de Meta)**: webhook `https://www.oriolhuguet.com/dashboard/api/whatsapp`. Variables: `WA_TOKEN`, `WA_PHONE_ID`, `WA_TO` (tu móvil con prefijo, sin +), `WA_VERIFY_TOKEN`, `WA_APP_SECRET`; opcional `WA_TEMPLATE`/`WA_TEMPLATE_LANG` para el informe cuando hace más de 24 h que no escribes. Solo acepta mensajes de `WA_TO` firmados por Meta. Órdenes: gasto/ingreso, tarea, evento, nota/idea, hábito, peso, entreno, hoy, mañana, semana, tareas, ayuda (`src/lib/server/commands.ts`). Se pueden probar desde el chat de Conexiones.
- **Informe diario**: Vercel Cron (`vercel.json`) llama a `/dashboard/api/cron/daily` a las 06:00 UTC con `CRON_SECRET`. Envía por email (`GMAIL_USER` + `GMAIL_APP_PASSWORD`, contraseña de aplicación de Google; destino `REPORT_TO` o el mismo Gmail) y/o WhatsApp. Vista previa y envío de prueba en Conexiones.
- **Drive / carpetas locales**: enlaces y rutas de referencia por proyecto. Una web alojada no puede leer tu disco.
- **Mapa**: Leaflet + OpenStreetMap (sin API key). Pegar un enlace de Google Maps fija el pin.
