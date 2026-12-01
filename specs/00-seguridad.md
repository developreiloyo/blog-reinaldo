# Spec 00 — Seguridad

## Estado
PENDIENTE

## Por qué existe
`specs/03-Seguridad.md` venía de DescubraSul y describía otro producto: un portfolio estático en inglés, sin backend, sin panel y sin datos de lectores. Este blog es Django 5 + DRF, Next.js 16, PostgreSQL, Redis, Celery y Traefik, en `mikai.blog`. Hay autores (`editor` / `superadmin`), borradores, comentarios públicos y suscriptores. Esta spec reemplaza ese documento y fija los controles de este sistema.

Es transversal. No ocupa el lugar de la spec 03 (panel admin) ni bloquea escribir las specs de producto. Cada feature siguiente tiene que cumplir lo que aquí le toca.

## Criterio de entrada
- Dominio `mikai.blog`, VPS `189.24.30.80` y `docker-compose.prod.yml` ya elegidos
- Secretos previstos en `.env` (ver `.env.example`)
- `AUTH_USER_MODEL` custom ya migrado

## Criterio de salida
- SSH de producción no entra como `root` ni por contraseña
- Desde internet solo responden 22, 80 y 443; Postgres y Redis no tienen `ports:` en producción
- `https://mikai.blog/health/ready/` responde 200 por HTTPS, y el HTTP redirige
- `.env` no está en git; un secreto de prueba lo detiene `gitleaks` antes del commit
- `DEBUG=False` en producción y `CORS_ALLOW_ALL_ORIGINS` no se usa
- Un borrador o un slug inexistente responden 404 en la API pública
- La API pública no devuelve emails de autores, comentaristas ni suscriptores
- Hay un `pg_dump` diario fuera del VPS y una restauración probada
- Login JWT, comentarios y suscripción tienen el throttle de su ámbito

---

## Qué ya está en el repo

No rehacerlo. Completar lo que falta.

- `.gitignore` ignora `.env`
- Producción: `DEBUG=False`, HSTS 1 año con subdominios, cookies de sesión y CSRF `Secure`, CORS por lista, redirect TLS lo hace Traefik (`SECURE_SSL_REDIRECT=False`)
- JWT: access 30 min, refresh 7 días, rotación y blacklist. Hasher principal Argon2
- Rates declarados: `anon` 60/min, `user` 200/min, `auth` 5/15min, `comentario` 3/min, `newsletter` 3/hour
- CSP con nonce en `frontend/src/middleware.ts`
- `XFrameOptionsMiddleware` activo
- En `docker-compose.prod.yml` solo Traefik publica 80/443. Redis: `maxmemory 256mb`, `allkeys-lru`, AOF. Celery `--concurrency=2`. `restart: unless-stopped`
- `docs/vps-setup.md` deja UFW en 22/80/443 y un `pg_dump` local con retención de 7 días

## Fase 1 — VPS

El setup documentado todavía entra por `ssh root@…`. Cerrar esto antes de tratar el dominio como estable.

- [ ] Usuario con `sudo`. Entrar por una segunda sesión y comprobarlo antes de cortar la actual
- [ ] `PermitRootLogin no` y `PasswordAuthentication no`
- [ ] UFW: deny incoming; permitir solo 22, 80 y 443
- [ ] `fail2ban` (o CrowdSec) en SSH
- [ ] `unattended-upgrades` solo para parches de seguridad
- [ ] 2FA en la cuenta de Hostinger y snapshots del VPS activos
- [ ] Docker no publica Postgres ni Redis. UFW no frena un `ports:` de Docker; la garantía es no declararlo
- [ ] Confirmar en el VPS, con `ss` o `docker ps`, que 5432 y 6379 no escuchan en la interfaz pública

## Fase 2 — Secretos y cuentas

- [ ] Secretos solo en `.env` del VPS y de la máquina local. El ejemplo del repo sigue con placeholders
- [ ] El email de Let's Encrypt sale de `LETSENCRYPT_EMAIL` en `.env`. Hoy está escrito en `docker-compose.prod.yml`
- [ ] Remote git por SSH o por un PAT fine-grained con caducidad. Nunca usuario y contraseña en la URL
- [ ] Secret scanning y push protection en GitHub
- [ ] `gitleaks` en pre-commit
- [ ] 2FA en GitHub, Hostinger, el registrador del dominio y el correo que recupera esas cuentas
- [ ] Registrar lock y renovación automática de `mikai.blog`
- [ ] CAA limitado a Let's Encrypt. DNSSEC si el registrador lo ofrece
- [ ] Si un secreto se filtra: revocarlo primero. Reescribir historia solo si el secreto llegó a un remoto

## Fase 3 — Borde HTTP

Traefik es el único borde. No se agrega otro proxy en esta spec.

- [ ] HTTP→HTTPS 301, excepto `/.well-known/acme-challenge/`
- [ ] `www` → apex 308
- [ ] Headers en Traefik para todas las rutas: `Strict-Transport-Security` (1 año, subdominios), `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` sin cámara, micrófono ni geolocalización
- [ ] `Content-Security-Policy` lo sigue emitiendo Next, con nonce. Traefik no pisa ese header
- [ ] `preload` de HSTS solo después de comprobar que todo host del dominio (incluido `media.mikai.blog`, si existe) sirve HTTPS. Hasta entonces `SECURE_HSTS_PRELOAD=False`
- [ ] El dashboard de Traefik no tiene router público
- [ ] Logs json-file con `max-size` y `max-file` en cada servicio
- [ ] `no-new-privileges` y límite de memoria en cada servicio. `read_only` donde el proceso no escribe (el backend necesita media y tmp escribibles)
- [ ] Redis con `requirepass` tomado de `.env`, en la URL interna `REDIS_URL`
- [ ] Chequeo externo de disponibilidad contra `/health/ready/`, con alerta por email

## Fase 4 — Aplicación

Controles del código. La view solo hace HTTP; la regla de negocio vive en `services.py`.

### Auth del panel
- [ ] No hay registro público. `editor` y `superadmin` se crean con `createsuperuser` o en el admin
- [ ] `POST /api/auth/token/` y `POST /api/auth/token/refresh/` usan el throttle `auth` (5/15min). Hoy el rate está declarado y la clase no está enganchada
- [ ] El BFF guarda access y refresh en cookies `HttpOnly`, `Secure`, `SameSite=Lax`. El browser no lee el JWT
- [ ] Refresh rota y el token anterior queda en la blacklist
- [ ] `/admin/*` excepto `/admin/login` redirige a login si no hay cookie. Eso ya está en el middleware; hay que seguir cubriendo las rutas nuevas
- [ ] `/django-admin/` sigue público mientras sea la forma de cargar posts (spec 02). Lleva throttle de login, no se indexa y, al cerrar la spec 03, sale del router público o queda limitado por IP

### Contenido
- [ ] Markdown del autor y de los comentarios: `bleach` antes de guardar. Se sirve `content_html`
- [ ] Uploads renombrados con `uuid4`. Imágenes aceptadas solo si los magic bytes son JPEG, PNG o WebP
- [ ] Al guardar una imagen se eliminan metadatos EXIF, GPS incluido
- [ ] Un borrador no existe para la API pública: 404, el mismo código que un slug desconocido
- [ ] `NEXT_PUBLIC_*` no lleva secretos, DSN aparte. El DSN de Sentry del backend permanece en `SENTRY_DSN_BACKEND`

### Permisos y CORS
- [ ] Endpoints de admin filtran por el usuario cuando el recurso tiene dueño
- [ ] `CORS_ALLOWED_ORIGINS` sale de `.env` y en producción es `https://mikai.blog`
- [ ] Nada de este stack comparte red, volumen, Postgres o Redis con DescubraSul

## Fase 5 — Datos de lectores

Aplica al implementar las specs 04 y 05. No se abre el formulario en producción sin esto.

### Comentarios
- [ ] Estado inicial `pendiente`. Nada se publica solo
- [ ] Honeypot: si el campo oculto viene con valor, se descarta sin error útil para el bot
- [ ] Throttle `comentario` 3/min por IP
- [ ] El email del comentarista no sale en `GET` público
- [ ] Aviso al admin por cada comentario nuevo

### Newsletter
- [ ] Double opt-in. Token UUID4, vence a las 48 horas
- [ ] `Suscriptor.email` único
- [ ] Throttle `newsletter` 3/hour por IP
- [ ] Celery envía solo a suscriptores activos. Nunca a `pendiente` ni `dado_de_baja`
- [ ] Cada envío lleva link de baja con token propio
- [ ] Ningún endpoint público devuelve la lista ni un email de suscriptor
- [ ] El envío masivo no corre dentro del request

### Privacidad
- [ ] Antes del primer comentario o suscripción real, `/privacidad` explica qué se guarda (nombre, email), para qué, cuánto tiempo y cómo darse de baja
- [ ] El formulario pide solo nombre y email

## Fase 6 — Backup

El `pg_dump` de `docs/vps-setup.md` deja el archivo en el mismo disco, siete días. Un fallo del VPS se lleva el dato y la copia.

- [ ] Cron diario: `pg_dump -Fc` de `blog_db`
- [ ] Copia del dump a un bucket R2 distinto del de media, con credencial propia de solo escritura a ese prefijo
- [ ] Retención local corta y retención externa de al menos 30 días
- [ ] Una restauración probada en una base vacía, documentada con fecha en `docs/vps-setup.md`
- [ ] Runbook de una página: VPS nuevo, Docker, `.env`, restore, `docker compose pull && up -d`, chequeo de `/health/ready/`
- [ ] Si Redis se pierde, el sitio sigue leyendo posts. Se acepta rehacer colas de Celery

---

## Decisiones de arquitectura

**Traefik pone los headers comunes. Next pone el CSP.**
La API y el Django admin no pasan por el middleware de Next. Un header de seguridad que tenga que salir en todas las respuestas va en Traefik. El CSP con nonce solo tiene sentido en el HTML de Next; un segundo CSP en Traefik lo pisaría.

**El Django admin es temporalmente público.**
La spec 02 carga posts por ahí. Es la superficie de escritura más sensible hasta que exista el panel. Mitigación ahora: HTTPS, contraseña fuerte, throttle y `noindex`. Al cerrar la spec 03 se restringe.

**Postgres ya existe: el backup no es condicional.**
El spec anterior lo dejaba para “si algún día hay base”. El contenido vive en Postgres, no en git. Copia externa y restore probado son parte del cierre de esta spec.

**Redis con contraseña, sin puerto publicado.**
La red interna sola no alcanza si otro contenedor del mismo compose queda comprometido. La contraseña va en `.env` y en `REDIS_URL`.

**HSTS preload espera a los subdominios.**
El `max-age` de un año ya está decidido. `preload` mete en la lista del navegador a todo `*.mikai.blog`. Se enciende cuando media y apex responden HTTPS, no antes.

## Qué NO hace esta spec
- No implementa posts, panel, comentarios ni newsletter. Les impone las condiciones de las fases 4 y 5
- No agrega formulario de contacto ni Turnstile
- No cambia el borde a Cloudflare ni a un sitio estático
- No mueve el contenido a archivos MDX del repo
- No crea el pipeline de CI. Cuando exista, el workflow usa `permissions` mínimos, acciones fijadas por SHA, y corre lint, build y `gitleaks`. El deploy de producción sigue siendo `docker compose pull`
- No comparte infraestructura con DescubreSul
- No reescribe el checklist de `.cursor/rules/security.mdc`; ese archivo se consulta antes de un cambio de backend o de infra

## Archivos afectados
- `docker-compose.prod.yml` — email ACME desde `.env`, logs, límites, Redis con contraseña
- `.env.example` — `LETSENCRYPT_EMAIL`, contraseña de Redis
- `backend/core/settings/prod.py` — `SECURE_HSTS_PRELOAD` condicionado al resto de los hosts
- `backend/core/throttles.py` — ámbitos `auth`, `comentario`, `newsletter` enganchados a sus rutas
- `docs/vps-setup.md` — usuario no-root, fail2ban, copia externa, restore probado
- `frontend/src/middleware.ts` — CSP; sumar el host de media cuando exista portada
- `specs/02-posts.md`, `specs/04-comentarios.md`, `specs/05-newsletter.md` — heredan las fases 4 y 5
