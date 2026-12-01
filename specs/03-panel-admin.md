# Spec 03 — Panel admin

## Estado
PENDIENTE

## Por qué existe
El panel en `/admin` es un placeholder y la única forma de escribir posts es el Django admin público. Esta spec deja el login del editor, el CRUD de posts y el de categorías, tags y series en el panel de Next. Al cerrarla, `/django-admin/` sale del router de producción.

Comentarios y newsletter se moderan en las specs 04 y 05. Aquí el panel solo opera el contenido.

## Criterio de entrada
- Spec 02 implementada: modelos, `save_post` y API pública de lectura
- Existen `POST /api/auth/token/`, refresh y blacklist
- El middleware de Next ya manda a `/admin/login` si `/admin/*` no trae cookie `access_token`
- El proxy BFF reenvía `Authorization` desde esa cookie

## Criterio de salida
- Un editor entra por `/admin/login` y la cookie no es legible desde JavaScript
- Crea un borrador, lo previsualiza, lo publica y el post aparece en la home
- Lo despublica y `/posts/{slug}` responde 404
- Un visitante recibe 401 en `/api/admin/posts/`
- Tras cinco logins fallidos en quince minutos, el sexto recibe 429
- En producción, `https://mikai.blog/django-admin/` no enruta al backend

---

## Fase 1 — Auth

### Throttle
El rate `auth: 5/15min` ya está en settings. DRF no entiende el periodo `15min`. Hace falta una clase en `backend/core/throttles.py` que traduzca ese valor a 5 requests por 900 segundos.

- [ ] Aplicarla a `POST /api/auth/token/` y `POST /api/auth/token/refresh/`
- [ ] Respuesta 401 genérica, sin decir si el email existe
- [ ] Un usuario con `is_active=False` no obtiene token
- [ ] No hay alta pública

### Cookies
Rutas nuevas de Next, mismas origen que el panel:

| Ruta | Hace |
|------|------|
| `POST /api/auth/login` | Llama a `/api/auth/token/` con email y contraseña. Si responde 200, guarda las cookies y devuelve `{name, role}` |
| `POST /api/auth/logout` | Envía el refresh a `/api/auth/token/blacklist/` y borra las cookies |
| `GET /api/auth/me` | Devuelve `id`, `name`, `email`, `role` del usuario de la cookie |

Cookies `access_token` y `refresh_token`:

- `HttpOnly`, `SameSite=Lax`, `Path=/`
- `Secure` cuando `NEXT_PUBLIC_SITE_URL` es `https`
- Vida: 30 minutos el access, 7 días el refresh
- El browser no recibe el JWT en el JSON de login

El proxy, cuando refresca en un 401, escribe en la respuesta la cookie nueva de access y, si Django devolvió otro refresh, también esa. Con rotación y blacklist, un refresh que no se guarda invalida el siguiente request.

### Permiso
`IsEditorOrSuperadmin` en `backend/usuarios/permissions.py`: autenticado, activo y `role` en `editor` o `superadmin`. Todas las rutas `/api/admin/` lo exigen. El permiso por defecto del proyecto deja lectura anónima; estas rutas no heredan eso.

## Fase 2 — API de escritura

La view parsea y responde. Guardar, publicar y despublicar llaman a `posts/services.py`. El Markdown pasa por `render_markdown` dentro de `save_post`. No hay otro camino.

Throttle `user` (200/min).

### Posts

| Método | Ruta | Regla |
|--------|------|--------|
| GET | `/api/admin/posts/` | Paginado, 20. Filtros: `status`, `busqueda` por título |
| POST | `/api/admin/posts/` | Crea borrador. `author` = usuario actual |
| GET | `/api/admin/posts/{id}/` | Detalle con `content` crudo, para el editor |
| PATCH | `/api/admin/posts/{id}/` | Actualiza y vuelve a sanitizar |
| DELETE | `/api/admin/posts/{id}/` | Solo si nunca se publicó (`published_at` vacío) |
| POST | `/api/admin/posts/{id}/publicar/` | `status=published`. Rellena `published_at` solo si estaba vacío |
| POST | `/api/admin/posts/{id}/despublicar/` | `status=draft`. Conserva `published_at` y el slug |
| POST | `/api/admin/posts/preview/` | Body `{content}`. Devuelve `{content_html}` y no guarda |

El editor ve y toca solo los posts cuyo `author` es él. El superadmin ve todos. Nadie cambia el `author` por la API. `view_count` y `content_html` no se aceptan en el body.

El slug se muestra y no se edita. Se genera en el primer guardado si viene vacío. Cambiarlo, con 308 del slug viejo, es la spec 06.

Validación en el serializer, antes de guardar:

- `seo_title` máx. 60, `seo_description` máx. 160 y única
- `excerpt` máx. 300
- `content` máx. 100 000 caracteres
- `language` en `es` o `pt`
- Con `serie`, `series_order` es obligatorio
- Portada: el mismo criterio de `save_post` (uuid, magic bytes, sin EXIF). `clear_cover=true` la quita

Borrar un post que ya tuvo `published_at` responde 409. Despublicar lo saca de la web y reserva el slug. Borrar un borrador que nunca se publicó libera el slug.

Cada publicar, despublicar y borrar deja un log con id de usuario, id de post y acción. Sin el cuerpo del post.

### Taxonomías
Hacen falta para armar el post cuando el Django admin ya no sea público. Mismo permiso.

| Recurso | Rutas |
|---------|--------|
| Categorías | `GET/POST /api/admin/categorias/`, `PATCH/DELETE /api/admin/categorias/{id}/` |
| Tags | igual, bajo `/api/admin/tags/` |
| Series | igual, bajo `/api/admin/series/` |

El slug de cada una se genera del nombre si viene vacío. `DELETE` de una categoría con posts responde 409 (`PROTECT`). Borrar una serie deja los posts con `serie` en nulo. Borrar un tag lo quita de los posts.

## Fase 3 — Pantallas

Route group `(panel)` con `AdminNavbar`. `/admin/login` sigue fuera del grupo. Textos de la interfaz en español. Misma paleta que la home (`#0b1120`, `#94a3b8`) y contenedor `max-w-[1280px]`.

| Ruta | Contenido |
|------|-----------|
| `/admin/login` | Email y contraseña. Error genérico. Si ya hay sesión, redirige a `/admin` |
| `/admin` | Nombre, conteo de borradores y de publicados. Atajos a la lista y a un post nuevo |
| `/admin/posts` | Tabla: título, estado, idioma, fecha. Filtro por estado |
| `/admin/posts/nuevo` | Formulario de post |
| `/admin/posts/{id}/editar` | El mismo formulario con el Markdown crudo |
| `/admin/categorias` | Lista y alta |
| `/admin/tags` | Lista y alta |
| `/admin/series` | Lista y alta |

El formulario de post tiene título, extracto, Markdown, idioma, SEO con contador 60/160, categoría, tags, serie y orden, fijado y portada. Un botón guarda borrador. Otro publica. En un post publicado, otro despublica. La vista previa llama a `preview` y muestra el HTML sanitizado; no se interpreta Markdown en el cliente.

Cualquier 401 del proxy manda a `/admin/login`. El layout del panel exporta `robots: { index: false, follow: false }`.

Las llamadas del browser van a `/api/proxy/api/admin/...`. El servidor de Next, en login y en `me`, habla con `BACKEND_URL`.

## Fase 4 — Cerrar el Django admin público

- [ ] Quitar `PathPrefix(/django-admin)` del router de `docker-compose.prod.yml`
- [ ] `https://mikai.blog/django-admin/` deja de llegar a Django
- [ ] En local el Django admin sigue en el puerto del backend, para desarrollo
- [ ] Los modelos siguen registrados ahí. Guardar por esa vía local usa `save_post`, igual que el panel

---

## Decisiones de arquitectura

**Un solo `save_post`.**
El panel, la vista previa y el Django admin local sanitizan con la misma función. El HTML que ve la vista previa es el que se publica.

**El editor no reescribe el slug.**
La spec 02 lo fija en el primer guardado. La spec 06 es la que guarda el slug viejo y responde 308. Este panel no abre un tercer mecanismo.

**No se borra lo que ya se publicó.**
Despublicar devuelve 404 y conserva la fila, así el slug no vuelve a usarse. El borrado físico queda para borradores que nunca tuvieron `published_at`.

**El refresh tiene que persistir la cookie.**
SimpleJWT rota el refresh y pone el anterior en la blacklist. Si el proxy usa el token nuevo solo en memoria, la siguiente petición llega con el refresh viejo y la sesión se cae.

**El Django admin sale del dominio.**
La spec 00 lo dejaba público mientras fuera la herramienta de carga. Con este panel, en producción se entra por `/admin`. Quien necesite el Django admin usa el entorno local o un túnel SSH, no una URL abierta.

## Qué NO hace esta spec
- No modera comentarios ni muestra su bandeja (spec 04)
- No lista suscriptores ni dispara envíos (spec 05)
- No emite JSON-LD, sitemap ni RSS (spec 06)
- No cambia slugs ni crea `SlugRedirect`
- No agrega registro público, 2FA ni recuperación de contraseña
- No indexa `/admin`

## Archivos afectados
- `backend/core/throttles.py`
- `backend/usuarios/permissions.py`
- `backend/usuarios/views.py` — envolver obtain, refresh y blacklist
- `backend/posts/services.py` — publicar, despublicar, borrar borrador
- `backend/posts/serializers.py` — serializer de escritura
- `backend/posts/views.py` — viewset admin, preview, taxonomías
- `backend/core/urls.py`
- `frontend/src/app/api/auth/login/route.ts`
- `frontend/src/app/api/auth/logout/route.ts`
- `frontend/src/app/api/auth/me/route.ts`
- `frontend/src/app/api/proxy/[...path]/route.ts` — guardar cookies al refrescar
- `frontend/src/app/admin/login/page.tsx`
- `frontend/src/app/admin/(panel)/layout.tsx` — navbar y `noindex`
- `frontend/src/app/admin/(panel)/page.tsx`
- `frontend/src/app/admin/(panel)/posts/page.tsx`
- `frontend/src/app/admin/(panel)/posts/nuevo/page.tsx`
- `frontend/src/app/admin/(panel)/posts/[id]/editar/page.tsx`
- `frontend/src/app/admin/(panel)/categorias/page.tsx`
- `frontend/src/app/admin/(panel)/tags/page.tsx`
- `frontend/src/app/admin/(panel)/series/page.tsx`
- `docker-compose.prod.yml` — quitar `/django-admin` del router público
