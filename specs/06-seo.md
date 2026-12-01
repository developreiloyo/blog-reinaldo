# Spec 06 — SEO técnico

## Estado
PENDIENTE

## Por qué existe
`specs/04 — SEO y analytics mikai.blog.md` venía del spec de inteligencia comercial de DescubreSul y describía otro sitio: posts en inglés, frontmatter, URL `/blog/{slug}` y generación estática. Este blog ya tiene otro contrato: páginas en `/posts/{slug}`, campos `seo_title` y `seo_description` en Postgres, idioma `es` o `pt` por post, y HTML servido por Next desde Django (`force-dynamic` en el layout).

Esta spec hace que lo publicado se pueda rastrear sin inventar datos. El número 06 es el de la cola del proyecto. El 04 queda para comentarios.

## Criterio de entrada
- Spec 02 implementada: hay posts publicados, `seo_title`, `seo_description`, `language`, `published_at`, `updated_at` y portada opcional
- La home, `/posts/{slug}`, categorías, tags y series responden con el HTML del post en la primera respuesta
- Apex `mikai.blog` y redirección `www` → apex ya definidos en Traefik

## Criterio de salida
- Cada post publicado tiene `<title>`, meta description y canónica `https://mikai.blog/posts/{slug}`
- El HTML del post incluye JSON-LD `Article` solo con datos que también se ven en la página
- `https://mikai.blog/sitemap.xml` lista home, `/sobre`, posts publicados y taxonomías con al menos un post. No lista borradores, `/busca`, `/admin` ni `/django-admin`
- `https://mikai.blog/robots.txt` apunta a ese sitemap
- `https://mikai.blog/feed.xml` devuelve los últimos posts publicados y el `<head>` lo referencia
- Un slug viejo responde 308 al slug actual
- Una ruta que no existe responde 404
- Search Console tiene la propiedad de dominio y el sitemap enviado

---

## Reglas que no se cruzan

| Práctica | En este blog |
| --- | --- |
| Posts escritos para quien lee | Es el plan. Un tema por post |
| IA como apoyo, con revisión humana | Vale. El texto publicado tiene que aportar algo propio |
| Contenido masivo solo para captar búsquedas | No se hace |
| Keyword stuffing, texto oculto, cloaking | No se hace. La misma HTML para el lector y para el rastreador |
| Redirección con meta refresh | No se usa. Los cambios de URL son 308 en el servidor |
| Comprar enlaces o inflar comentarios | No se hace. Los comentarios salen publicados solo con moderación (spec 04) |
| Categorías o tags vacíos indexables | `noindex, follow`. Ya está en la spec 02 |
| Páginas ciudad + categoría, o variantes de relleno | No existen en este sitio |
| JSON-LD con rating, FAQ o datos que no están en la página | No se emite |
| Copiar un artículo ajeno | Se cita y se enlaza |

## Fase 1 — Metadatos, sitemap, robots y RSS

La página ya sale renderizada en el servidor. Esta fase no pasa el blog a SSG ni a archivos MDX.

### Metadatos
- [ ] `generateMetadata` en `/posts/[slug]`: `title` = `seo_title` (máx. 60), `description` = `seo_description` (máx. 160, única entre posts)
- [ ] Canónica absoluta `https://mikai.blog/posts/{slug}`, host tomado de `NEXT_PUBLIC_SITE_URL`
- [ ] Open Graph y Twitter Card con ese título, esa descripción, la URL canónica y `type: article`. Si hay portada, esa imagen. Si no hay, la card va sin imagen
- [ ] `article:published_time` y `article:modified_time` con `published_at` y `updated_at`
- [ ] `<article lang>` = `es` o `pt` según `Post.language`. El `<html lang="es">` del layout se queda: la cromática del sitio está en español
- [ ] Home y `/sobre` con título y descripción propios, distintos de los de cualquier post
- [ ] El layout declara el feed: `rel="alternate"` `type="application/rss+xml"` `href="/feed.xml"`

### URLs
- [ ] La URL pública es `/posts/{slug}`. Sin fecha ni id en la ruta
- [ ] El slug no cambia cuando cambia el título. Solo se genera si estaba vacío (spec 02)
- [ ] Slug inexistente o borrador: 404. La home deja de decir «Próximamente» como respuesta de una ficha

### Sitemap y robots
- [ ] `frontend/src/app/sitemap.ts` lee solo posts `published` y taxonomías con al menos un post publicado. `lastmod` = `updated_at`
- [ ] Entran: `/`, `/sobre`, `/posts/{slug}`, `/categorias/{slug}`, `/tags/{slug}`, `/series/{slug}` cuando tienen posts
- [ ] No entran: borradores, `/busca`, `/admin`, `/django-admin`, `/api`, `/newsletter` hasta que esa página exista y tenga contenido real
- [ ] `frontend/src/app/robots.ts`: `allow: /`, `disallow` de `/admin`, `/api`, `/django-admin` y `/busca`, y la URL del sitemap
- [ ] `/admin` lleva `robots: { index: false, follow: false }`
- [ ] Mientras `/django-admin/` siga enrutado (local, y producción hasta cerrar la spec 03), responde con `X-Robots-Tag: noindex, nofollow`

### RSS
- [ ] `frontend/src/app/feed.xml/route.ts` — `application/rss+xml`, últimos 20 publicados
- [ ] Cada ítem: título, enlace canónico, `seo_description`, `pubDate`, idioma. El cuerpo completo se lee en la página canónica

## Fase 2 — JSON-LD

Solo datos visibles. Validar un post real en el Rich Results Test.

- [ ] En `/posts/[slug]`, un bloque `Article`:
  - `headline`: el título visible, no el `seo_title` si difieren
  - `description`: el extracto visible
  - `datePublished`, `dateModified`
  - `inLanguage`: `es` o `pt`
  - `author` y `publisher`: `Person` con el nombre visible. Nunca el email
  - `image`: la portada, solo si se muestra
  - `mainEntityOfPage`: la canónica
- [ ] En `/`, `WebSite` con `name: mikai.blog` y `url`. Sin `SearchAction`: `/busca` es `noindex` y es la spec 07
- [ ] En `/sobre`, `Person` a nombre de Reinaldo Loyo. `sameAs` solo con las URLs de `AUTHOR_SAME_AS` en `.env`. Si está vacía, la propiedad no se emite
- [ ] No se emiten `FAQPage`, `HowTo`, `aggregateRating`, `LocalBusiness` ni `BreadcrumbList`. Las migas, el día que existan en pantalla, se marcan en ese momento
- [ ] La página de relacionados (spec 02) se renderiza en el post: enlaces internos a posts, categoría y serie cuando existan

## Fase 3 — Slug que cambia

- [ ] Modelo `SlugRedirect`: `old_slug` único, FK al post
- [ ] Al cambiar el slug a mano, el anterior se guarda ahí
- [ ] `GET /api/posts/{slug}/` con un slug histórico responde 308 al slug vigente
- [ ] Next sigue esa respuesta y redirige al navegador a `/posts/{slug-vigente}`
- [ ] El sitemap solo publica el slug vigente

## Fase 4 — Medición

Sin código de analytics de visitas. Search Console y Bing Webmaster son la fuente de las consultas. Sentry sigue siendo el monitor de errores, no un sustituto de esto.

- [ ] Propiedad de dominio `mikai.blog` en Google Search Console, verificada por TXT en el DNS
- [ ] Enviar `https://mikai.blog/sitemap.xml`
- [ ] Bing Webmaster Tools con el mismo sitemap
- [ ] IndexNow: clave en `INDEXNOW_KEY`. Al publicar o al cambiar título, slug, extracto o `content_html`, una task de Celery avisa a IndexNow. No reemplaza al sitemap
- [ ] Revisar LCP, INP y CLS en móvil con un post real. La portada pasa por `next/image`; el host de media se declara en `images.remotePatterns`. `next/font` ya carga Inter

## Rutina editorial

No es código. Queda escrita para no contradecir la técnica.

- Cada post responde algo concreto: tecnología, proyectos, reflexiones o emprendimiento. El idioma sale en `Post.language`
- Las categorías las define el modelo. No hay un enum `tech | personal`
- Un post publicado es indexable. Lo que no debe encontrarse queda en `draft` y responde 404. `noindex` no es privacidad: quien tiene el enlace lo lee
- Un post publicado que se retira pasa a borrador (404) o, si la URL debe desaparecer para siempre, se borra y el slug no se reutiliza enseguida
- Antes de publicar: título y descripción únicos, portada con `alt` y sin EXIF, y sin datos de terceros que no hayas decidido mostrar

---

## Decisiones de arquitectura

**Article, no otro tipo.**
El proyecto ya fijó JSON-LD `Article`. `BlogPosting` no se agrega al lado. Los campos salen de lo que el lector ve: título, extracto, fechas, autor y portada.

**OG con la portada que ya existe.**
Las imágenes OG generadas quedan diferidas, como dice el plan del proyecto, hasta que el stack esté estable. Compartir un post usa `seo_title`, `seo_description` y la portada.

**Un idioma por URL.**
No hay traducciones emparejadas, así que no hay `hreflang`. Un post en portugués marca `lang="pt"` en el artículo.

**El sitemap lo arma Next con datos de Django.**
Misma fuente que la página. Un borrador que no tiene HTML tampoco tiene línea en el sitemap.

**IndexNow corre en Celery.**
El guardado del post no espera al buscador. Si la task falla, el sitemap sigue siendo el mecanismo de descubrimiento.

## Qué NO hace esta spec
- No implementa la página `/busca` ni su `noindex` (spec 07). El `disallow` en `robots.txt` sí queda reservado aquí
- No genera imágenes OG
- No instala Plausible, Umami ni GA4
- No crea dashboards, eventos de conversión ni JSON-LD de negocio local
- No mueve los posts a MDX ni cambia `/posts/{slug}`
- No configura Sentry
- No publica comentarios: un comentario pendiente no entra en el HTML (spec 04)

## Verificación

```bash
curl -sI https://mikai.blog/posts/slug-de-prueba    # 200
curl -sI https://mikai.blog/ruta-inexistente       # 404
curl -sI https://www.mikai.blog/                   # 308 -> https://mikai.blog/
curl -s https://mikai.blog/robots.txt
curl -s https://mikai.blog/sitemap.xml
curl -sI https://mikai.blog/feed.xml               # content-type rss+xml
```

Rich Results Test sobre un post real. En Search Console, inspección de esa URL para ver el HTML completo.

## Archivos afectados
- `frontend/src/app/posts/[slug]/page.tsx` — metadata, `Article`, `lang`, enlaces internos
- `frontend/src/app/layout.tsx` — enlace al RSS
- `frontend/src/app/sobre/page.tsx` — página y `Person`
- `frontend/src/app/sitemap.ts`
- `frontend/src/app/robots.ts`
- `frontend/src/app/feed.xml/route.ts`
- `frontend/src/app/admin/(panel)/layout.tsx` — `noindex`
- `frontend/next.config.ts` — `images.remotePatterns`
- `backend/posts/models.py` — `SlugRedirect`
- `backend/posts/services.py` — historial de slug y task de IndexNow
- `backend/posts/views.py` — 308 del slug viejo
- `docker-compose.prod.yml` — `X-Robots-Tag` en `/django-admin/`
- `.env.example` — `AUTHOR_SAME_AS`, `INDEXNOW_KEY`
