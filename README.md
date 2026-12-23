# LuCare

Super app personal de salud y organización: junta en un solo lugar el gimnasio, las pastillas y citas, el sueño, los hábitos y el ánimo del día, para no depender de varias apps sueltas.

[![Demo en vivo](https://img.shields.io/badge/Demo-en%20vivo-2ea44f?style=for-the-badge)](https://lucare.vercel.app) &nbsp; [lucare.vercel.app](https://lucare.vercel.app) (entra con la [cuenta de prueba](#probar-la-demo); abajo también está cómo verla en modo demo local, sin cuenta)

<table>
  <tr>
    <td><img src="docs/capturas/hoy-escritorio.png" alt="Panel Hoy en escritorio" width="420"></td>
    <td><img src="docs/capturas/gimnasio-plan-escritorio.png" alt="Gimnasio: plan de 5 días en escritorio" width="420"></td>
    <td><img src="docs/capturas/hoy-movil.png" alt="Panel Hoy en el celular" width="170"></td>
  </tr>
  <tr>
    <td align="center">Hoy (escritorio)</td>
    <td align="center">Gimnasio: plan de 5 días</td>
    <td align="center">Hoy (celular)</td>
  </tr>
</table>

<sub>Capturas tomadas en modo demo, con datos de ejemplo. Hay más en [docs/capturas](docs/capturas), por ejemplo [Gimnasio en el celular](docs/capturas/gimnasio-plan-movil.png).</sub>

## Probar la demo

Entra a la [demo en vivo](https://lucare.vercel.app/login) con la cuenta de prueba pública:

| Correo | Contraseña |
| --- | --- |
| `demo@lucare.example` | `LucareDemo2026!` |

La cuenta trae datos de ejemplo: un plan de gimnasio de 5 días con sesiones de las últimas semanas, registro de sueño, hábitos con racha, medicamentos y citas, ánimo y journal. Puedes crear, editar y borrar lo que quieras dentro de esa cuenta. Cada cuenta solo ve sus propios datos, así que la cuenta de prueba no ve los de nadie más.

La cuenta de prueba no permite cambiar su contraseña ni su correo. Si los datos de ejemplo se desordenan, se restauran con el script de reinicio del proyecto.

## Stack

Next.js 16 (App Router), TypeScript, Tailwind v4, shadcn/ui, Lucide, Supabase (Auth y Postgres con RLS) y PWA con Serwist. Interfaz en español (Ecuador, zona `America/Guayaquil`). Se despliega en Vercel.

## Qué incluye

- **Hoy:** panel diario que se puede personalizar (orden y visibilidad de los bloques).
- **Gimnasio:** plan de 5 días, plantillas por día, sesión en vivo con temporizador de descanso y estadísticas.
- **Cuidado:** rutinas, medicamentos y citas con recordatorios.
- **Cuerpo:** medidas y fotos de progreso.
- **Sueño y hábitos:** registro de sueño y hábitos con racha.
- **Mente:** ánimo, journal breve y respiración 4-4-4.
- **Agenda y ajustes:** calendario, recordatorios Web Push y vistas para escritorio y celular.
- **PWA:** se puede instalar en el celular.

## Cómo correrlo (modo demo, sin Supabase)

Necesitas Node.js 20 o más y npm.

```bash
git clone https://github.com/Scorpwik/lucare.git
cd lucare
npm install
cp .env.example .env.local
# En .env.local deja estas dos líneas en true:
# LUCARE_DEMO_MODE=true
# NEXT_PUBLIC_LUCARE_DEMO_MODE=true
npm run dev -- --port 4321 --hostname 127.0.0.1
```

1. Abre `http://127.0.0.1:4321/login` y pulsa **Entrar en modo demo**.
2. Explora **Hoy**, **Gimnasio**, **Cuidado**, **Mente**, **Agenda** y **Ajustes**.

En modo demo los datos son de ejemplo y no se conectan a ninguna base. Las capturas de este README salen de ahí.

## Autor

Proyecto personal de **Joshua Lozada** (estudiante de Diseño de Medios Interactivos, USFQ).

---

## Variables de entorno

Copia `.env.example` a `.env.local`.

| Variable | Uso |
|----------|-----|
| `NEXT_PUBLIC_SUPABASE_URL` | URL del proyecto Supabase |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave anon / publishable |
| `SUPABASE_SERVICE_ROLE_KEY` | Solo servidor (push/API) |
| `LUCARE_DEMO_MODE` / `NEXT_PUBLIC_LUCARE_DEMO_MODE` | Solo si es `true`: datos demo sin Supabase |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` / `VAPID_PRIVATE_KEY` | Web Push |
| `GOOGLE_*` / `NOTION_*` | Integraciones (stubs) |

Para **deploy en Vercel** con datos reales:

- `LUCARE_DEMO_MODE=false`
- `NEXT_PUBLIC_LUCARE_DEMO_MODE=false`
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
- VAPID (opcional hasta activar push)

## Supabase local (opcional)

```bash
npx supabase start
npx supabase db reset   # aplica migraciones en supabase/migrations/
```

Migraciones relevantes:

- `20261120175435_lucare_phase0_phase1.sql` — núcleo Fase 0–1
- `20261120182818_lucare_phase2_phase3.sql` — gimnasio, cuerpo, sueño/hábitos, mente, cuidado personal
- `20261120201802_lucare_advisor_function_hardening.sql` — `search_path` fijo y permisos en `handle_new_user`

## Scripts

```bash
npm run dev
npm run build      # usar LUCARE_DEMO_MODE=true si no hay Supabase en CI local
npm run start
npm run lint
npm run typecheck
node scripts/generate-pwa-icons.mjs   # requiere sharp (dev)
```

## Rutas principales

| Ruta | Descripción |
|------|-------------|
| `/hoy` | Panel diario personalizable |
| `/gimnasio` | Gym (rutina, plantillas, stats); `/gym` redirige aquí |
| `/cuidado` | Piel, pastillas, citas |
| `/cuidado-personal` | Rutinas de higiene y cuidado |
| `/cuerpo` | Peso, medidas, fotos |
| `/sueno-habitos` | Sueño manual + hábitos |
| `/mente` | Ánimo, journal, respiración |
| `/agenda` | Calendario e integraciones |
| `/ajustes` | Tema, push, widgets |
| `/login` | Sesión Supabase o demo |

## Despliegue (Vercel)

Conecta el repo, define las variables anteriores y despliega. No expongas `SUPABASE_SERVICE_ROLE_KEY` en variables `NEXT_PUBLIC_*`.

---

*LuCare — en honor a Lucas.*

## Notas de desarrollo

Notas internas del proyecto, por si alguien más lo retoma.

- Sistema de diseño **Instrumento vivo v3** (IBM Plex Sans/Mono, Doto, vidrio, sombras 1–4, rojo de señal `#C51E2A`). Referencia: `docs/lucare-v3.html`.
- Alcance actual (Fases 0–3): layout PC (sidebar) y móvil (4 pestañas y hoja «Más»), auth con Supabase (magic link y correo/contraseña) más modo demo por flag, y migraciones con RLS. Integraciones Google/Notion: solo stubs.
- Fuera de alcance por ahora: Nutrición, OAuth real en producción y aplicar migraciones a un proyecto remoto desde este repo.
- **No** ejecutar `db push` contra producción desde el agente; las migraciones se aplican a mano en el dashboard de Supabase.

---

*LuCare — en honor a Lucas.*
