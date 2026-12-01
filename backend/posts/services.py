import logging
import os
import re
import uuid
from io import BytesIO
from pathlib import Path

import magic
import markdown
import nh3
from django.conf import settings
from django.core.exceptions import ValidationError
from django.core.files.base import ContentFile
from django.db.models import Count, F, Q
from django.utils import timezone
from django.utils.text import slugify
from PIL import Image

from posts.models import Post

audit_log = logging.getLogger('posts.audit')

ALLOWED_TAGS = {
    'p', 'br', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote',
    'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
    'a', 'strong', 'em', 'img', 'hr',
}
ALLOWED_ATTRS: dict[str, set[str]] = {
    'a': {'href'},
    'img': {'src', 'alt'},
    'code': {'class'},
    'th': {'align'},
    'td': {'align'},
}
ALLOWED_PROTOCOLS = {'http', 'https', 'mailto'}
IMAGE_FORMATS = {
    'image/jpeg': ('JPEG', 'jpg'),
    'image/png': ('PNG', 'png'),
    'image/webp': ('WEBP', 'webp'),
}
LANGUAGE_CLASS = re.compile(r'language-[\w-]+')


def assign_unique_slug(instance, source):
    if instance.slug:
        return
    max_length = instance._meta.get_field('slug').max_length
    base = (slugify(source) or 'item')[:max_length]
    slug = base
    number = 2
    queryset = instance.__class__.objects.all()
    if instance.pk:
        queryset = queryset.exclude(pk=instance.pk)
    while queryset.filter(slug=slug).exists():
        suffix = f'-{number}'
        slug = f'{base[:max_length - len(suffix)]}{suffix}'
        number += 1
    instance.slug = slug


def build_unique_slug(title, instance=None):
    post = instance or Post(title=title)
    assign_unique_slug(post, title)
    return post.slug


def _attribute_filter(tag: str, name: str, value: str) -> str | None:
    if tag == 'code' and name == 'class':
        return value if LANGUAGE_CLASS.fullmatch(value) else None
    if tag in {'th', 'td'} and name == 'align':
        return value if value in {'left', 'center', 'right'} else None
    return value


def render_markdown(content: str) -> str:
    raw_html = markdown.markdown(
        content or '',
        extensions=['extra', 'nl2br', 'sane_lists'],
        output_format='html',
    )
    return nh3.clean(
        raw_html,
        tags=ALLOWED_TAGS,
        attributes=ALLOWED_ATTRS,
        url_schemes=ALLOWED_PROTOCOLS,
        attribute_filter=_attribute_filter,
        link_rel='noopener noreferrer',
    )


def validate_cover(post):
    cover = post.cover
    if not cover or getattr(cover, '_committed', True):
        return
    data = cover.read()
    cover.seek(0)
    mime = magic.from_buffer(data, mime=True)
    if mime not in IMAGE_FORMATS:
        raise ValidationError({'cover': 'Cover must be JPEG, PNG, or WebP.'})


def prepare_cover(post):
    cover = post.cover
    if not cover or getattr(cover, '_committed', True):
        return
    data = cover.read()
    cover.seek(0)
    mime = magic.from_buffer(data, mime=True)
    image_format, extension = IMAGE_FORMATS[mime]
    image = Image.open(BytesIO(data))
    image.load()
    if image_format == 'JPEG' and image.mode != 'RGB':
        image = image.convert('RGB')
    output = BytesIO()
    if image_format == 'JPEG':
        image.save(output, format=image_format, quality=90)
    else:
        image.save(output, format=image_format)
    post.cover.save(
        f'{uuid.uuid4().hex}.{extension}',
        ContentFile(output.getvalue()),
        save=False,
    )


def prepare_post(post):
    assign_unique_slug(post, post.title)
    if post.status == Post.Status.PUBLISHED and post.published_at is None:
        post.published_at = timezone.now()
    post.content_html = render_markdown(post.content)
    validate_cover(post)
    prepare_cover(post)


def save_post(post, actor_id=None):
    is_new = post._state.adding
    post.full_clean()
    post.save()
    audit_log.info(
        'event=post_%s id=%s slug=%s status=%s author_id=%s actor_id=%s',
        'created' if is_new else 'updated',
        post.pk, post.slug, post.status, post.author_id, actor_id,
    )
    return post


def increment_view_count(post_id):
    Post.objects.filter(pk=post_id).update(view_count=F('view_count') + 1)


def published_posts():
    return Post.objects.filter(
        status=Post.Status.PUBLISHED,
        published_at__lte=timezone.now(),
    )


def public_posts():
    return published_posts().select_related('author', 'categoria', 'serie').prefetch_related('tags')


def filter_public_posts(*, categoria='', tag='', busqueda=''):
    queryset = public_posts()
    if categoria:
        queryset = queryset.filter(categoria__slug=categoria)
    if tag:
        queryset = queryset.filter(tags__slug=tag)
    if busqueda:
        queryset = queryset.filter(
            Q(title__icontains=busqueda) | Q(excerpt__icontains=busqueda) | Q(content__icontains=busqueda)
        ).distinct()
    return queryset


def featured_posts(limit=5):
    return public_posts().order_by('-is_pinned', '-view_count', '-published_at')[:limit]


def related_posts(post, limit=3):
    tag_ids = list(post.tags.values_list('id', flat=True))
    if not tag_ids:
        return Post.objects.none()
    return (
        public_posts()
        .exclude(pk=post.pk)
        .filter(tags__in=tag_ids)
        .annotate(shared=Count('tags', filter=Q(tags__in=tag_ids), distinct=True))
        .order_by('-shared', '-published_at')
        .distinct()[:limit]
    )


def public_author_name(post):
    return (post.author.name or '').strip()


def public_cover_url(post):
    if not post.cover:
        return ''
    base = os.environ.get('PUBLIC_BASE_URL', '').rstrip('/')
    if not base:
        hosts = getattr(settings, 'ALLOWED_HOSTS', [])
        host = next((item for item in hosts if item and item != '*'), '')
        base = f'https://{host}' if host else ''
    return f'{base}{post.cover.url}' if base else post.cover.url


def published_media_file(relative_path):
    if not relative_path:
        return None
    parts = Path(relative_path).parts
    if not parts or any(part in {'..', ''} or part.startswith(('/', '\\')) for part in parts):
        return None
    root = Path(settings.MEDIA_ROOT).resolve()
    target = (root / relative_path).resolve()
    if not target.is_relative_to(root) or not target.is_file():
        return None
    stored = target.relative_to(root).as_posix()
    if not published_posts().filter(cover=stored).exists():
        return None
    return target
