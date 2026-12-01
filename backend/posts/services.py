import re
import uuid
from io import BytesIO
from urllib.parse import urlparse

import bleach
import magic
import markdown
from django.core.exceptions import ValidationError
from django.core.files.base import ContentFile
from django.db.models import Count, F, Q
from django.utils import timezone
from django.utils.text import slugify
from PIL import Image

from posts.models import Post

ALLOWED_TAGS = [
    'p', 'br', 'h2', 'h3', 'h4', 'ul', 'ol', 'li', 'blockquote',
    'pre', 'code', 'table', 'thead', 'tbody', 'tr', 'th', 'td',
    'a', 'strong', 'em', 'img', 'hr',
]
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


def _allow_attribute(tag, name, value):
    if tag == 'a' and name == 'href':
        return urlparse(value).scheme in ALLOWED_PROTOCOLS
    if tag == 'img' and name == 'src':
        scheme = urlparse(value).scheme
        return scheme in {'http', 'https'}
    if tag == 'img' and name == 'alt':
        return True
    if tag == 'code' and name == 'class':
        return LANGUAGE_CLASS.fullmatch(value) is not None
    if tag in {'th', 'td'} and name == 'align':
        return value in {'left', 'center', 'right'}
    return False


def render_markdown(content):
    raw_html = markdown.markdown(
        content or '',
        extensions=['extra', 'nl2br', 'sane_lists'],
        output_format='html',
    )
    clean = bleach.clean(
        raw_html,
        tags=ALLOWED_TAGS,
        attributes=_allow_attribute,
        protocols=list(ALLOWED_PROTOCOLS),
        strip=True,
    )
    return re.sub(r'<a\b', '<a rel="noopener noreferrer"', clean, flags=re.IGNORECASE)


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


def save_post(post):
    post.full_clean()
    post.save()
    return post


def increment_view_count(post_id):
    Post.objects.filter(pk=post_id).update(view_count=F('view_count') + 1)


def published_posts():
    return Post.objects.filter(
        status=Post.Status.PUBLISHED,
        published_at__lte=timezone.now(),
    )


def related_posts(post, limit=3):
    tag_ids = list(post.tags.values_list('id', flat=True))
    if not tag_ids:
        return Post.objects.none()
    return (
        published_posts()
        .exclude(pk=post.pk)
        .filter(tags__in=tag_ids)
        .annotate(shared=Count('tags', filter=Q(tags__in=tag_ids), distinct=True))
        .order_by('-shared', '-published_at')
        .distinct()[:limit]
    )
