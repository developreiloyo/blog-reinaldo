# Spec 02 — Posts

## Estado
EN CURSO — modelos, migración y servicio de guardado listos. Faltan la API pública, las páginas que leen Django y el storage S3/R2.

## Por qué existe
El blog todavía no publica desde la base. La home sigue leyendo el catálogo estático.
Los modelos ya existen. Esta spec deja el contenido editorial leíble de punta a punta:
modelos, API pública de solo lectura y páginas del sitio. Sin esto no hay
blog, solo infraestructura.

## Criterio de entrada
- Spec 01 en marcha: Django, Next.js, Docker Compose y el `User` por email existen
- Apps `posts`, `comentarios`, `newsletter` y `usuarios` creadas
- `GET /health/ready/` responde 200 en local

## Criterio de salida
- Un post publicado se crea desde el Django admin (`/django-admin/`) y aparece en la home
- `GET /api/posts/{slug}/` devuelve el post publicado; un slug inexistente o en borrador responde 404
- `http://localhost:3010/posts/{slug}` renderiza el HTML sanitizado
- Categoría, tag o serie con slug inexistente responden 404
- Categoría o tag que existe y no tiene posts publicados responden 200 con `noindex, follow`
- La API pública no devuelve email del autor ni el Markdown crudo

---

## Fase 1 — Modelos

Apps y archivos: `backend/posts/models.py`, migración inicial, registro en Django admin.

### `Categoria`
- `name` (máx. 80), `slug` único, `description` opcional
- `created_at`, `updated_at`

### `Tag`
- `name` (máx. 40), `slug` único
- `created_at`, `updated_at`

### `Serie`
- `title` (máx. 160), `slug` único, `description` opcional
- `created_at`, `updated_at`

### `Post`
- `title` (máx. 200)
- `slug` único, generado en `save()` desde el título si viene vacío. Colisión: sufijo `-2`, `-3`, …
- `excerpt` (máx. 300) — texto plano, obligatorio
- `content` — Markdown crudo
- `content_html` — HTML sanitizado. No se edita a mano; lo escribe el servicio al guardar
- `language`: `es` | `pt`, default `es`
- `status`: `draft` | `published`, default `draft`
- `published_at` — se rellena al pasar a `published` si está vacío; se conserva si ya tenía valor
- `is_pinned` — default `False`. Entra en destacados
- `view_count` — `PositiveIntegerField`, default 0. No es editable en admin
- `seo_title` — máx. 60, obligatorio
- `seo_description` — máx. 160, obligatorio, único entre posts
- `cover` — `ImageField` opcional, `upload_to` con `uuid4()`. Nunca el nombre original
- `author` — FK a `User`, `PROTECT`
- `categoria` — FK opcional, `PROTECT`
- `tags` — M2M a `Tag`, en blanco
- `serie` — FK opcional, `SET_NULL`
- `series_order` — entero positivo opcional. Obligatorio si hay `serie`
- `created_at`, `updated_at`

Índices: `slug`, `status` + `published_at`, `categoria`, `serie`.

Django admin: los cuatro modelos registrados para cargar contenido antes del panel propio (Spec 03). `content_html` y `view_count` solo lectura. El admin llama al mismo servicio de guardado que la API usará después; no hay un segundo camino que salte la sanitización.

## Fase 2 — Servicio de contenido

`backend/posts/services.py`. Sin importar `request`.

- `build_unique_slug(title, instance=None)` — `slugify` y desempate
- `render_markdown(content) -> str` — Markdown a HTML y después `bleach`
- `save_post(post)` — slug, `published_at`, `content_html`, validación de portada, `save()`
- `increment_view_count(post_id)` — `F('view_count') + 1`
- `published_posts()` — `status=published` y `published_at <= now`
- `related_posts(post, limit=3)` — publicados que comparten tags, excluye el actual, orden por cantidad de tags en común y luego `published_at` desc

Markdown permitido: párrafos, saltos, `h2`–`h4`, listas, cita, código con fence, tablas, enlace, negrita, cursiva, imagen, regla horizontal. Enlaces solo `http`, `https` y `mailto`, con `rel="noopener noreferrer"`. Cualquier otra etiqueta o atributo se elimina, incluido `script`, `iframe`, `style` y handlers `on*`.

Portada, solo si viene archivo:
- renombrar con `uuid4()` antes de guardar
- validar magic bytes (`python-magic`): JPEG, PNG o WebP
- rechazar el resto
- eliminar metadatos EXIF (incluida la geolocalización) antes de escribir el archivo
- almacenamiento: filesystem local si `AWS_STORAGE_BUCKET_NAME` está vacío; S3/R2 con las variables ya definidas en `.env` cuando el bucket está configurado

## Fase 3 — API pública de solo lectura

Capa HTTP en `backend/posts/views.py` y serializers. La view parsea, llama al servicio y responde. Throttle `anon` (60/min).

| Método | Ruta | Respuesta |
|--------|------|-----------|
| GET | `/api/posts/` | Paginado, 10 por página. Filtros: `categoria`, `tag` (slugs), `busqueda` (icontains en título, extracto y contenido) |
| GET | `/api/posts/destacados/` | Hasta 5: primero `is_pinned`, después `view_count` desc. Solo publicados |
| GET | `/api/posts/{slug}/` | Detalle. 404 si no está publicado. Incrementa `view_count` |
| GET | `/api/posts/{slug}/relacionados/` | Hasta 3. 404 si el post no está publicado |
| GET | `/api/categorias/` | Lista |
| GET | `/api/categorias/{slug}/` | Categoría + posts publicados. 404 si la categoría no existe |
| GET | `/api/tags/` | Lista |
| GET | `/api/tags/{slug}/` | Tag + posts publicados. 404 si el tag no existe |
| GET | `/api/series/` | Lista |
| GET | `/api/series/{slug}/` | Serie + posts publicados ordenados por `series_order`. 404 si la serie no existe |

Serializer público del post:
- título, slug, extracto, `content_html`, idioma, `published_at`, `seo_title`, `seo_description`, URL de portada, nombre del autor, categoría `{name, slug}`, tags `[{name, slug}]`, serie `{title, slug, series_order}` si aplica
- en el listado no viaja `content_html`
- nunca: `content` crudo, email del autor, `status`, `view_count`

Registrar las rutas en `backend/core/urls.py`.

## Fase 4 — Frontend de lectura

Server Components. Leen Django con `BACKEND_URL` (default `http://backend:8000`). El proxy BFF queda para el navegador; estas páginas no pasan por él.

| Ruta | Comportamiento |
|------|----------------|
| `/` | Sustituye el placeholder. Posts recientes publicados. Bloque corto de destacados si hay |
| `/posts/[slug]` | Artículo con HTML sanitizado. `generateMetadata` usa `seo_title` y `seo_description`. Canónica `/posts/{slug}`. Slug ausente o no publicado: `notFound()` |
| `/categorias/[slug]` | Listado. Slug inexistente: `notFound()`. Sin posts: 200 y `robots: { index: false, follow: true }` |
| `/tags/[slug]` | Igual que categoría |
| `/series/[slug]` | Posts de la serie en orden. Slug inexistente: `notFound()` |

Presentación: columna `max-w-[960px]`, gutter `px-4 md:px-8`, fondo blanco. Dirección visual: editorial y casi sin color. Tinta `#1C1C1C`, gris `#6F6F6F`, acento terracota `#9A5B4A` solo en el nombre de la línea, salvia `#8E9B86` para el hueco de la foto, beige `#E7E2D8` para huecos de imagen. Montserrat en la interfaz, Lora en títulos y cuerpo. Sin tarjetas de color ni iconos. Navegación: Inicio, Artículos, Quién soy (`/sobre`), Portafolio (`/portafolio`). La portada es opcional; sin archivo queda el rectángulo beige.

JSON-LD `Article`, sitemap, RSS y las meta Open Graph quedan para la spec 06. Aquí solo se guardan `seo_title`, `seo_description`, el idioma y la portada. Las imágenes OG generadas siguen diferidas.

---

## Decisiones de arquitectura

**Lectura pública ahora, escritura en el panel después.**
El Django admin alcanza para cargar posts y verificar la API y las páginas. El CRUD del panel, el editor Markdown y el JWT de editor son la Spec 03. Un solo servicio de guardado evita que el admin y el futuro panel saniticen distinto.

**HTML sanitizado en la base, Markdown crudo aparte.**
La página no interpreta Markdown. Sirve `content_html`, que ya pasó por `bleach` al guardar. El crudo queda para el editor de la Spec 03.

**`view_count` en el detalle, no en el listado.**
Destacados necesita un orden además del pin. Incrementar en el GET de detalle es suficiente para un blog de un autor. No hay deduplicación por IP en esta spec.

**Búsqueda mínima en el listado.**
`?busqueda=` es un `icontains` para no dejar el filtro huérfano. La página `/busca`, el `noindex` de esa ruta y cualquier ranking mejor son la Spec 07.

**Portada con el storage que ya está en `.env`.**
Sin bucket, el archivo vive en el volumen local del backend. Con `AWS_STORAGE_BUCKET_NAME`, se usa R2. La validación (uuid + magic bytes) es la misma en los dos casos.

## Qué NO hace esta spec
- No crea el panel `/admin/posts` ni el editor Markdown (Spec 03)
- No implementa comentarios (Spec 04)
- No implementa newsletter (Spec 05)
- No emite JSON-LD, sitemap, RSS ni meta Open Graph (spec 06). Las imágenes OG generadas siguen fuera de alcance
- No crea la página `/busca` (Spec 07)
- No genera embeddings ni usa pgvector (Spec 08)
- No hay reacciones, borradores visibles al público, ni programación de publicación distinta de `published_at`
- No hay auth pública ni registro de lectores

## Archivos afectados
- `backend/posts/models.py`
- `backend/posts/services.py`
- `backend/posts/serializers.py`
- `backend/posts/views.py`
- `backend/posts/admin.py`
- `backend/posts/migrations/0001_initial.py`
- `backend/core/urls.py`
- `backend/core/settings/base.py` — media y storage S3 condicional
- `frontend/src/app/page.tsx`
- `frontend/src/app/posts/[slug]/page.tsx`
- `frontend/src/app/categorias/[slug]/page.tsx`
- `frontend/src/app/tags/[slug]/page.tsx`
- `frontend/src/app/series/[slug]/page.tsx`
- `frontend/src/lib/posts.ts` — fetch server-side al backend
- `docs/ARCHITECTURE.md` — modelos y endpoints, cuando existan
