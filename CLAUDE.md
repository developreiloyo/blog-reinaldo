# Blog Reinaldo — CLAUDE.md

Blog personal de Reinaldo Loyo en `mikai.blog`. Contenido: tecnología, proyectos, reflexiones y emprendimiento.
Foco: plataforma de publicación propia con comentarios moderados, newsletter y panel de administración.

Este sitio no es un marketplace, una vitrina de empresas ni un panel de comerciantes. Esas piezas pertenecen a DescubraSul y no se traen acá. El stack de abajo ya está decidido: no se reemplaza por Markdown en el repo ni por un CMS headless.

Las categorías las define el modelo. No hay un enum fijo de pilares. Cada post declara `language` `es` o `pt`. La interfaz del sitio está en español. No hay `hreflang`: no existen dos URLs del mismo artículo. Una traducción se publica solo después de revisión humana.

No se inventan cargos, clientes, métricas, citas ni experiencias. Un dato biográfico se publica cuando Reinaldo lo confirma.

## Identidad visual

Lenguaje editorial brutalista y monocromo, con un solo acento. Los tokens viven en `frontend/src/app/globals.css`. No hay kit de componentes.

- Lienzo `#FBF9F9`, tinta `#141414`, plano `#F5F5F5`, línea `#E6E6E6`. El tema oscuro invierte las mismas variables. El acento es terracota: `#9A5B4A` en claro y `#C98474` en oscuro. Va en el hover del título, la cita y el botón sólido. La navegación queda en tinta.
- Alternativas guardadas, no usadas: verde señal `#0F6E56` y cobalto `#1E4D8C`.
- Interfaz y texto largo en DM Sans. Títulos en Playfair Display. Código en JetBrains Mono.
- Metadatos en mayúsculas, tracking amplio, color muted, unidos por « — ». Esquinas rectas. Sin sombra ni desenfoque.
- `.btn-line`: borde de 1px, fondo transparente, mayúsculas, hover invertido. `.btn-solid`: fondo tinta, hover terracota. `.chip`: filtro con borde; el activo es tinta sobre blanco.
- `--content-width: 1200px`. Header sticky de 80px. El tema se guarda en `localStorage` con la clave `mikai-theme`.
- Los iconos de GitHub, LinkedIn, X y RSS entran cuando existan las URLs reales. No se inventan.

---

## Stack

| Capa          | Tecnología                                      |
|---------------|-------------------------------------------------|
| Backend       | Django 5 + DRF                                  |
| Tareas        | Celery + Redis                                  |
| Base de datos | PostgreSQL 16 + pgvector (imagen `pgvector/pgvector:pg16`) |
| Frontend      | Next.js 16 (App Router) + TypeScript            |
| Estilos       | Tailwind CSS                                    |
| Estado        | Zustand + TanStack Query                        |
| Auth          | SimpleJWT (solo panel admin — no auth pública)  |
| Email         | Resend SMTP (newsletter + notificaciones)       |
| Contenido     | Markdown / MDX renderizado en backend           |
| Imágenes      | S3-compatible (Cloudflare R2 o MinIO)           |
| Monitoreo     | Sentry — `sentry-sdk[django]` + `@sentry/nextjs`|
| Deploy        | Docker Compose + Traefik — VPS `189.24.30.80` — `mikai.blog` |

---

## Estructura de Apps Django

```
backend/
├── core/          # Settings, middleware, validators, utils compartidos
├── posts/         # Post, Tag, Categoria, Serie (contenido editorial)
├── comentarios/   # Comentario, moderación, anti-spam
├── newsletter/    # Suscriptor, Envio, Celery tasks de envío
└── usuarios/      # User customizado (email auth) — solo superadmin/editor
```

---

## Qué está implementado

> Detalles de modelos, fields, signals, migraciones, tasks, componentes:
> ver [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

### Backend — Endpoints de la API

```
# Auth (solo admin/editor — no hay auth pública)
POST   /api/auth/token/
POST   /api/auth/token/refresh/
POST   /api/auth/token/blacklist/

# Posts — público
GET    /api/posts/                        # Lista (filtros: categoria, tag, busqueda)
GET    /api/posts/{slug}/                 # Detalle del post
GET    /api/posts/destacados/             # Posts fijados o más leídos
GET    /api/posts/{slug}/relacionados/    # Posts relacionados por tags

# Categorías y Tags — público
GET    /api/categorias/
GET    /api/tags/

# Series — público
GET    /api/series/
GET    /api/series/{slug}/

# Comentarios
GET    /api/posts/{slug}/comentarios/     # Lista comentarios aprobados (público)
POST   /api/posts/{slug}/comentarios/     # Crear comentario (público, requiere nombre + email)

# Panel admin (requiere JWT editor/superadmin)
GET/POST            /api/admin/posts/
GET/PUT/PATCH/DELETE /api/admin/posts/{id}/
POST                /api/admin/posts/{id}/publicar/
POST                /api/admin/posts/{id}/despublicar/
GET                 /api/admin/comentarios/              # Lista todos (incluye pendientes)
POST                /api/admin/comentarios/{id}/aprobar/
POST                /api/admin/comentarios/{id}/rechazar/

# Newsletter
POST   /api/newsletter/suscribir/         # Alta (requiere confirmación por email)
GET    /api/newsletter/confirmar/{token}/ # Confirmar suscripción
POST   /api/newsletter/desuscribir/       # Baja con token
GET    /api/admin/newsletter/suscriptores/ # Lista (JWT admin)
POST   /api/admin/newsletter/enviar/       # Disparar envío de campaña (JWT admin)

# Health checks
GET    /health/        # Liveness
GET    /health/ready/  # Readiness — DB OK (retorna 503 si falla)
```

### Frontend — Rutas implementadas

```
/                          # Home: posts recientes + presentación
/posts/{slug}              # Post individual (SSR + JSON-LD Article)
/categorias/{slug}         # Posts por categoría (noindex si vacía)
/tags/{slug}               # Posts por tag (noindex si vacía)
/series/{slug}             # Serie de posts
/sobre                     # Sobre mí
/newsletter                # Landing de suscripción
/busca                     # Búsqueda — noindex

# API Routes (Next.js proxy/BFF)
/api/auth/login
/api/auth/logout
/api/auth/me
/api/proxy/[...path]       # Proxy BFF al Django (con JWT automático)

# Panel admin (JWT requerido — route group)
/admin/                    # Dashboard
/admin/posts               # Gestión de posts
/admin/posts/nuevo         # Editor de post
/admin/posts/{id}/editar   # Editar post
/admin/comentarios         # Moderación de comentarios
/admin/newsletter          # Suscriptores + envíos
/admin/login               # Auth (fuera del route group)
```

> **Proxy BFF (`/api/proxy/[...path]/route.ts`)**: inyecta `Authorization: Bearer`
> automáticamente desde cookies httpOnly. Token expirado → intenta refresh silencioso
> antes de retornar 401.

> **Route group `admin/(panel)/`**: páginas autenticadas del panel dentro del grupo
> `(panel)` que inyecta `AdminNavbar` vía `layout.tsx`. La página `/admin/login`
> queda **fuera** del grupo y no recibe ese layout.

---

## Qué NO está implementado aún

| Feature                        | Módulo          | Observación                                      |
|--------------------------------|-----------------|--------------------------------------------------|
| Búsqueda semántica (pgvector)  | `core/`         | MiniLM en VPS — activar después del lanzamiento  |
| Reactions en posts (👍❤️)      | `posts/`        | DIFERIDO — criterio: 10+ posts publicados        |
| RSS/Atom feed                  | `posts/`        | Alta prioridad para SEO — Fase 2                 |
| Sitemap dinámico               | frontend        | Fase 2                                           |
| OG images dinámicas            | frontend        | DIFERIDO — criterio: stack estable               |

### Orden de trabajo ({{fecha de inicio}})

Un ítem a la vez. No abrir spec nueva sin cerrar la anterior.

1. Spec 01 — Setup base: Docker Compose, Django, Next.js, Traefik, dominio
2. Spec 02 — Posts: modelo, API pública, renderizado frontend
3. Spec 03 — Panel admin: auth editor, CRUD posts, editor Markdown
4. Spec 04 — Comentarios: modelo, moderación, widget frontend
5. Spec 05 — Newsletter: suscripción con double opt-in, Celery, envíos
6. Spec 06 — SEO técnico: JSON-LD Article, sitemap, RSS, OG tags
7. Spec 07 — Búsqueda interna (noindex)
8. Spec 08 — pgvector búsqueda semántica (meses después del lanzamiento)

---

## Convenciones obligatorias

- Scripts de base de datos: SIEMPRE vía `management/commands/` — nunca `/scripts/`
- Variables de entorno: SIEMPRE `.env` — nunca hardcoded en el código
- Idioma del código: **inglés** (variables, funciones, modelos, comentarios)
- Idioma del contenido para el usuario: **español / portugués según post**
- Slugs: siempre generados automáticamente desde el título del post
- Nunca usar queries `raw()` con input del usuario — siempre ORM
- `DEBUG=False` en producción — obligatorio, sin excepción
- Uploads: nunca usar nombre original — siempre renombrar con `uuid4()`
- Imágenes: validar con `magic bytes` (python-magic), no solo extensión
- Contenido Markdown: sanitizar con `bleach` antes de guardar (prevenir XSS)
- Emails de suscriptores: nunca exponer en respuestas públicas de la API

---

## Voz editorial y publicación

Tono: humano, concreto y cercano. Profesional sin sonar a portal corporativo ni a frase motivacional. Cada post tiene un lector prioritario y responde algo concreto. Se distinguen opinión, experiencia personal y dato verificable. El dato externo lleva fuente. El contenido patrocinado se identifica.

Antes de publicar:

1. El texto está en borrador.
2. Se revisan claridad, ortografía y precisión.
3. Título, extracto, `seo_title` y `seo_description` son propios de ese post.
4. Se mira en escritorio y en móvil.
5. Publica una persona. Un borrador escrito con ayuda de IA no se publica solo.

La IA puede ayudar a estructurar o a revisar. La versión publicada conserva la voz del autor y aporta algo propio.

---

## Patrones de seguridad obligatorios

### Arquitectura por capas

| Capa       | Dónde                | Regla                                                   |
|------------|----------------------|---------------------------------------------------------|
| Controller | ViewSet / APIView    | Solo HTTP: parsear request, delegar, retornar Response  |
| Service    | `app/services.py`    | Lógica de negocio pura; no importar `request`           |
| Repository | ORM                  | Acceso a base; siempre filtrar por dueño del recurso    |
| Middleware | `core/middleware.py` | Auth, logging, headers de seguridad                     |
| Utils      | `core/utils.py`      | Funciones auxiliares sin efecto colateral               |

> Lógica de negocio NUNCA en `views.py`. Si la función hace más que
> validar/serializar/responder, moverla a `services.py`.

### Rate limiting — Ámbitos

| Ámbito           | Límite   | Aplicado en                              |
|------------------|----------|------------------------------------------|
| `anon`           | 60/min   | Todos los endpoints públicos             |
| `user`           | 200/min  | Endpoints autenticados (admin/editor)    |
| `auth`           | 5/15min  | Login, refresh de token                  |
| `comentario`     | 3/min    | Creación de comentarios (anónimos)       |
| `newsletter`     | 3/hour   | Suscripción por IP (evitar spam)         |

Implementación vía `core/throttles.py` + `DEFAULT_THROTTLE_CLASSES` en settings DRF. Usa Redis como backend.

### Anti-spam en comentarios

Los comentarios de visitantes pasan por:
1. Rate limit 3/min por IP
2. Honeypot field en el formulario (campo oculto que bots llenan)
3. Estado inicial `pendiente` — solo se publican tras aprobación manual
4. Email de notificación al admin para cada comentario nuevo

Nunca aprobar automáticamente comentarios sin revisión.

### Checklist antes de crear cualquier endpoint nuevo

- [ ] Separación de capas respetada (sin lógica de negocio en la view)
- [ ] Throttle class configurada si es necesario
- [ ] Queryset filtra por `request.user` en endpoints de admin
- [ ] Validación de input en el serializer (`validate_*`)
- [ ] Contenido Markdown sanitizado antes de guardar
- [ ] Emails de suscriptores no expuestos en respuestas públicas
- [ ] Schema JSON-LD si es página pública nueva

---

## Compliance ISO 27001:2022 e ISO 22301:2019 — Framework obligatorio

> **Regla de oro:** Estas normas no son una revisión posterior. Son un filtro aplicado ANTES
> de escribir código o proponer cambios de infraestructura. Todo agente consulta esta sección
> al iniciar cualquier tarea. El detalle operativo vive en [specs/00-seguridad.md](specs/00-seguridad.md).

### Checklist ISO 27001:2022 — antes de cualquier cambio de backend o infra

- [ ] ¿El dato configurado está en `.env`? ¿Ningún secreto hardcoded?
- [ ] ¿El cambio introduce presión de memoria o CPU desproporcionada?
- [ ] ¿Algún campo nuevo expone PII (email de autor, comentarista o suscriptor) en respuesta pública?
- [ ] ¿Todo input del usuario pasa por `validate_*` antes de tocar la base?
- [ ] ¿El Markdown del post y de los comentarios se sanitiza con `bleach` antes de guardar?
- [ ] ¿La operación genera log rastreable (quién hizo, cuándo, qué)?
- [ ] ¿Los permisos son explícitos y mínimos (least privilege)?
- [ ] ¿El queryset aísla por dueño cuando el recurso tiene dueño?

### Checklist ISO 22301:2019 — antes de cualquier cambio de infraestructura

- [ ] ¿El cambio introduce o agrava un SPOF?
- [ ] Si el componente nuevo falla, ¿el blog sigue sirviendo posts publicados?
- [ ] ¿El último backup fue probado (restore funcionó)?
- [ ] ¿`restart: unless-stopped` está en todos los servicios críticos?
- [ ] ¿Los health checks `/health/` y `/health/ready/` siguen respondiendo 200 después del cambio?

### Aislamiento de datos (RLS a nivel de aplicación)

PostgreSQL no aplica row-level security. El aislamiento lo impone la aplicación, en el permiso y en el queryset, antes de serializar. No se propone `raw()` con input del usuario ni un listado completo que se filtra en el serializer.

| Dato | Quién lo ve | Cómo se aísla |
|------|-------------|---------------|
| Post publicado | visitante | La API pública solo devuelve publicados. Borrador y slug inexistente responden **404**, el mismo código |
| Post con dueño | ese editor | `get_queryset()` filtra por `request.user`. Otro editor no lo lee ni lo muta |
| Email del autor | nadie en la API pública | No sale en el serializer público |
| Comentario aprobado | visitante | El GET público solo incluye `aprobado` |
| Email del comentarista | editor, superadmin | Ausente en el GET público |
| Suscriptor | editor (lectura), superadmin (envío) | Ningún endpoint público devuelve email ni lista |
| Configuración y envío masivo | superadmin | El editor no dispara campañas ni toca settings |

Si el recurso tiene dueño, el queryset filtra por `request.user`. El `superadmin` es la única excepción, y el permiso la declara.

### Flujo de aprobación para cambios críticos

Aplica a backend, infraestructura, auth, PII y a la superficie pública indexable.

```
Propuesta de cambio
       │
       ▼
Checklist ISO 27001:2022 ──── falló? ──► Corregir antes de seguir
       │ pasó
       ▼
Checklist ISO 22301:2019 ──── SPOF nuevo? ──► Documentar la mitigación
       │ pasó
       ▼
qa-verifier: aislamiento de datos + edge cases
       │ pasó
       ▼
security: superficies de ataque nuevas
       │ pasó
       ▼
Commit + deploy
```

---

## Roles del sistema

Las cuentas `editor` y `superadmin` se crean solo con `createsuperuser` o desde el Django admin. No hay registro público.

| Role | Qué puede hacer |
|------|-----------------|
| visitante | Leer posts publicados. Dejar un comentario en estado `pendiente`. Suscribirse (queda `pendiente` hasta confirmar). Sin JWT |
| editor | CRUD de sus propios posts. Aprobar o rechazar comentarios. Ver suscriptores. No envía campañas ni cambia la configuración |
| superadmin | Acceso total, configuración del sistema y envíos masivos |

---

## ⚠️ Piedra angular — Protección SEO del dominio

El blog es un activo de autoridad personal. Reglas inviolables:

1. Cada post debe tener `seo_title` (máx 60 chars) y `seo_description` (máx 160 chars).
2. Schema JSON-LD `Article` obligatorio en cada post — solo con datos reales.
3. Catch-all: **404** si el slug no existe. Nunca devolver 200 con "En breve".
4. Categorías y tags sin posts: `noindex, follow` (no doorway pages).
5. `/busca` siempre `noindex`.
6. URL canónica explícita en cada post (`/posts/{slug}`).
7. Nunca duplicar `seo_description` entre posts distintos.
8. RSS feed en `/feed.xml` — referenciado en el `<head>` para descubrimiento.

El SEO ayuda a encontrar lo publicado. No elige el tema ni justifica texto de relleno.

- JSON-LD solo con datos que también se ven: `Article` en el post, `WebSite` en la home, `Person` en `/sobre`. El autor es el nombre visible, nunca el email. `sameAs` sale de `AUTHOR_SAME_AS` en `.env`; si está vacía, no se emite.
- No se emiten `BlogPosting` junto a `Article`, ni `FAQPage`, `HowTo`, `aggregateRating`, `LocalBusiness` ni `BreadcrumbList`.
- El sitemap lista solo URLs públicas e indexables. `robots.txt` no bloquea CSS ni JS necesarios para renderizar.
- Un enlace con `target="_blank"` lleva `rel="noopener noreferrer"`.
- 60 y 160 caracteres son la meta editorial. No garantizan el recorte del buscador.
- No se prometen posiciones ni tráfico.

---

## Lectura y accesibilidad

La página se lee bien en el móvil antes de decorarse.

- HTML semántico, un solo `h1`, foco visible, contraste suficiente y labels en los campos.
- La portada informativa lleva texto alternativo. Una imagen decorativa usa `alt=""`.
- No se usan fotos de banco para simular una experiencia que no ocurrió. No se publica una imagen de terceros sin permiso. El texto que importa va en HTML, no dentro de la imagen.
- Las animaciones respetan `prefers-reduced-motion` y no estorban la lectura.
- Con un post real en producción se miran LCP, INP y CLS en móvil. Una puntuación no justifica perder accesibilidad.
- Sin script de analytics de visitas. Search Console es la fuente de las consultas. Sentry mira errores.

---

## Newsletter — Reglas de negocio

- Double opt-in obligatorio: el suscriptor debe confirmar por email antes de quedar activo.
- Token de confirmación: UUID4, expira en 48 horas.
- Cada email de envío masivo incluye link de baja con token único.
- Nunca enviar a suscriptores en estado `pendiente` o `dado_de_baja`.
- Los emails de suscriptores son PII — nunca exponer en la API pública.
- `Suscriptor.email` debe ser único en la base de datos.

---

## Comandos frecuentes

```bash
# Backend (desarrollo local)
docker compose up -d
docker compose logs -f backend
python manage.py migrate
python manage.py createsuperuser
python manage.py shell_plus

# Deploy en producción — SIEMPRE pull, NUNCA --build
docker compose pull && docker compose up -d

# Celery
celery -A core worker -l info
celery -A core beat -l info

# Frontend
npm run dev
npm run build
npm run lint
```

---

## Archivos de configuración relevantes

- `docker-compose.yml` — stack de desarrollo local
- `docker-compose.prod.yml` — stack de producción con Traefik
- `.env` — todas las variables (nunca commitar)
- `backend/core/settings/` — base, dev, prod
- `frontend/next.config.ts` — config Next.js + withSentryConfig
- `frontend/src/middleware.ts` — CSP nonce-based + auth guard del panel admin

---

## Lo que NO hacer

- Nunca exponer PostgreSQL (5432) o Redis (6379) externamente en el firewall
- Nunca commitar `.env` en git
- Nunca usar `CORS_ALLOW_ALL_ORIGINS = True` en producción
- Nunca aprobar comentarios automáticamente sin revisión manual
- Nunca exponer emails de autores, comentaristas o suscriptores en la API pública
- Nunca usar el nombre original de un upload — siempre `uuid4()`
- Nunca renderizar Markdown sin sanitizarlo antes con `bleach`
- Nunca devolver HTTP 200 para un slug de post, categoría o tag que no existe
- Nunca compartir infraestructura (DB, Redis, red Docker) con DescubraSul
- Nunca dejar que el visitante o el editor escriban el prompt de la IA. El backend lo construye; el texto del usuario entra como dato
- Nunca inventar biografía, clientes, métricas, citas o proyectos
- Nunca publicar un texto de IA sin revisión humana
- Nunca crear categorías, tags, páginas o posts de relleno
- Nunca traer marketplace, pagos, CRM, comerciantes ni Google Merchant desde DescubreSul
- Nunca instalar una dependencia solo porque otro proyecto la usaba
- Nunca hacer deploy, cambiar DNS o tocar datos de producción sin pedido explícito

---

## Herramientas activas y roadmap

**Ya activas:** OpenSpec (skills `opsx:*`) y Engram (tools `mem_*`).

El roadmap de producto es el orden de specs (01 → 08) y la tabla «Qué NO está implementado aún». Una herramienta nueva entra con spec propia, después de cerrar la anterior.

---

## Memory Protocol

Tienes acceso a memoria persistente de Engram vía MCP tools
(`mem_save`, `mem_search`, `mem_context`, `mem_session_summary`, etc.).

- Guarda proactivamente con `mem_save` después de trabajo significativo:
  bugs resueltos, decisiones de arquitectura, cambios de infraestructura,
  pendientes identificados. No esperes a que se te pida.
- Después de cualquier compactación o reinicio de contexto, llama a
  `mem_context` primero para recuperar el estado antes de continuar.
- Al iniciar una sesión nueva, busca en memoria contexto relevante al
  pedido del usuario antes de asumir que no existe historial.

---

## Al trabajar

Reinaldo decide contenido, identidad y prioridad. Una spec a la vez.

Si una decisión cambia arquitectura, costo o la experiencia de lectura, se explican el beneficio y la complejidad, y se separa lo de ahora de lo que puede esperar.

Al cerrar una tarea: qué cambió, qué archivos, cómo verlo, qué se ejecutó y qué quedó sin verificar.

---

## Workflow de Specs

Cada feature vive en `specs/NN-nombre-feature.md` **antes** de escribir código.

### Estructura de una spec

```markdown
# Spec NN — Nombre de la feature

## Estado
PENDIENTE | EN CURSO | IMPLEMENTADO | DIFERIDO

## Por qué existe
{{problema que resuelve, contexto}}

## Criterio de entrada
{{qué debe ser cierto para empezar}}

## Fases de implementación

### Fase 1 — {{nombre}}
- [ ] {{tarea técnica concreta}}

### Fase 2 — {{nombre}}
- [ ] {{diferido hasta Fase 1 completa}}

## Decisiones de arquitectura
{{Por qué se eligió X sobre Y}}

## Qué NO hace esta spec
{{scope negativo explícito}}

## Archivos afectados
- `backend/posts/models.py`
- `frontend/src/app/posts/[slug]/page.tsx`
```

**Regla de oro:** un ítem a la vez. No abrir spec nueva sin cerrar la anterior.

---

## Workflow de Agentes

| Agente           | Cuándo usar                                              |
|------------------|----------------------------------------------------------|
| `backend-django` | Models, serializers, viewsets, Celery, services          |
| `frontend-nextjs`| Componentes, páginas, metadata, SEO técnico              |
| `devops`         | Docker, Traefik, VPS, variables de entorno               |
| `database`       | Migraciones, queries lentas, índices, Redis              |
| `security`       | Auth, permisos, rate limiting, sanitización Markdown     |
| `seo-analytics`  | JSON-LD Article, sitemap, RSS, OG tags, Core Web Vitals  |
| `qa-verifier`    | Tests de spam, moderación, double opt-in, edge cases     |
| `code-reviewer`  | Revisión post-implementación antes de deploy             |

---

## Convención de commits

```
feat(posts): descripción corta en presente
feat(newsletter): ...
feat(comentarios): ...
feat(admin): ...
fix({{area}}): qué se corrige
chore({{area}}): mantenimiento, dependencias, config
docs({{area}}): solo documentación
```

Commits separados por área. No mezclar frontend + backend en un solo commit.

---

## Checklist de arranque

- [ ] Repo creado con este `CLAUDE.md` en la raíz
- [ ] `.env.example` con todas las variables necesarias (sin valores reales)
- [ ] `specs/01-setup-base.md` creada (Docker, Django, Next.js, Traefik, dominio)
- [ ] `docs/ARCHITECTURE.md` vacío listo para ir completando
- [ ] VPS nuevo configurado en Hostinger — aislado de DescubraSul
- [ ] Dominio apuntando al nuevo VPS
- [ ] Engram inicializado con `mem_save` de visión y decisiones iniciales
- [ ] `createsuperuser` corrido — no hay registro público
