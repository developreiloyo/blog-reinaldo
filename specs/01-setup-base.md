# Spec 01 — Setup Base

## Estado
PENDIENTE

## Por qué existe
El proyecto no tiene código todavía. Esta spec cubre todo lo necesario para
tener un entorno local funcional y un servidor de producción listo para recibir
las specs siguientes. No se implementa ninguna feature de negocio aquí.

## Criterio de entrada
- Repo git inicializado ✅
- CLAUDE.md y reglas Cursor en su lugar ✅
- VPS Hostinger nuevo contratado y con acceso SSH

## Criterio de salida
- `docker compose up` levanta backend + frontend + db + redis sin errores
- `http://localhost:3010` responde con la home del blog (placeholder)
- `http://localhost:8010/health/ready/` responde `200 OK`
- En producción: dominio con HTTPS activo, `https://{{dominio}}/health/ready/` responde 200
- Panel admin Django accesible en `https://{{dominio}}/django-admin/`

---

## Fase 1 — Backend Django mínimo

- [ ] Crear `backend/` con estructura de apps: `core`, `posts`, `comentarios`, `newsletter`, `usuarios`
- [ ] `core/settings/base.py`, `dev.py`, `prod.py` — settings separados por entorno
- [ ] `core/urls.py` con `health/` y `health/ready/` implementados
- [ ] Modelo `User` customizado en `usuarios/` con auth por email (sin username)
- [ ] `createsuperuser` funcional
- [ ] `python manage.py migrate` sin errores
- [ ] `requirements.txt` con dependencias base:
  - `django`, `djangorestframework`, `psycopg2-binary`
  - `celery`, `redis`, `django-redis`
  - `djangorestframework-simplejwt`
  - `django-cors-headers`
  - `python-magic`, `bleach`, `Pillow`
  - `sentry-sdk[django]`

## Fase 2 — Frontend Next.js mínimo

- [ ] Crear `frontend/` con Next.js 16 App Router + TypeScript
- [ ] Tailwind CSS configurado
- [ ] `src/middleware.ts` con CSP nonce-based y guard de auth para `/admin/`
- [ ] Proxy BFF en `src/app/api/proxy/[...path]/route.ts`
- [ ] Home placeholder: título del blog + "próximamente"
- [ ] `npm run build` sin errores de TypeScript
- [ ] `package.json` con dependencias base:
  - `zustand`, `@tanstack/react-query`
  - `@sentry/nextjs`

## Fase 3 — Docker Compose local

- [ ] `docker-compose.yml` con servicios: `backend`, `frontend`, `db`, `redis`
- [ ] Volumen nombrado `nextjs_cache:/app/.next` (evita recompilación total)
- [ ] `NODE_OPTIONS: "--max-old-space-size=3072"` en el servicio frontend
- [ ] `tsconfig.json` con `"tsBuildInfoFile": "/tmp/tsconfig.tsbuildinfo"`
- [ ] `docker compose up -d` levanta todo sin errores
- [ ] `docker compose logs -f backend` muestra Django corriendo en puerto 8000
- [ ] Variables desde `.env` — no hardcoded en compose

## Fase 4 — Producción: VPS + Traefik + dominio

- [ ] VPS Hostinger nuevo configurado (Ubuntu 24.04)
- [ ] Docker + Docker Compose instalados en el VPS
- [ ] `docker-compose.prod.yml` con Traefik como reverse proxy
  - Redirect HTTP→HTTPS 301 (catch-all, excepto `/.well-known/acme-challenge/`)
  - `www` → apex 308 vía Traefik
  - `restart: unless-stopped` en todos los servicios
  - Redis: `maxmemory 256mb`, `allkeys-lru`
  - Celery: `--concurrency=2`
- [ ] Certificado SSL Let's Encrypt automático vía Traefik ACME
- [ ] Dominio apuntando al VPS (A record)
- [ ] `https://{{dominio}}/health/ready/` responde 200
- [ ] Firewall: solo puertos 22 (SSH), 80 y 443 abiertos — PostgreSQL y Redis NO expuestos
- [ ] `.env` en el VPS con todos los valores reales (nunca en el repo)

## Fase 5 — Celery + Redis

- [ ] `celery -A core worker` arranca sin errores
- [ ] `celery -A core beat` arranca sin errores
- [ ] Task de prueba: `debug_task` corriendo en el worker
- [ ] Redis con `--appendonly yes` (AOF habilitado)

---

## Decisiones de arquitectura

**¿Por qué VPS propio en lugar de Vercel + Railway?**
Mismo stack que DescubraSul (ya conocido), control total sobre Redis y Celery
para el sistema de newsletter, y costo predecible.

**¿Por qué un VPS nuevo y no compartir con DescubraSul?**
Aislamiento total: una caída de un proyecto no afecta al otro. DB, Redis
y red Docker completamente separados.

**¿Por qué User customizado desde el inicio?**
Django no permite cambiar el modelo de User después de la primera migración.
Crearlo ahora (aunque sea mínimo) evita una migración destructiva a futuro.

**¿Por qué `health/ready/` además de `health/`?**
`/health/` = liveness (proceso Django vivo).
`/health/ready/` = readiness (DB accesible). Traefik usa el liveness;
el monitoreo externo usa el readiness para detectar fallos de base de datos.

## Qué NO hace esta spec
- No implementa ningún modelo de negocio (posts, comentarios, newsletter)
- No termina de operar Sentry: `prod.py` ya lo inicializa si hay `SENTRY_DSN_BACKEND`. No forma parte de la spec 06
- No configura backups de PostgreSQL
- No configura CI/CD (se puede agregar en una spec futura)

## Archivos que se crean en esta spec

```
backend/
├── core/
│   ├── settings/
│   │   ├── base.py
│   │   ├── dev.py
│   │   └── prod.py
│   ├── urls.py
│   ├── middleware.py
│   └── wsgi.py / asgi.py
├── usuarios/
│   └── models.py          # User customizado
├── manage.py
└── requirements.txt

frontend/
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx       # Home placeholder
│   │   └── api/proxy/[...path]/route.ts
│   └── middleware.ts
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
└── package.json

docker-compose.yml
docker-compose.prod.yml
Dockerfile.backend
Dockerfile.frontend
```
