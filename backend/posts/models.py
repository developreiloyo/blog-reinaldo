from django.conf import settings
from django.db import models


def cover_upload_to(instance, filename):
    # prepare_cover always passes a uuid4.ext name derived from magic bytes.
    # For uploads that bypass prepare_cover, the original filename is temporary —
    # post.save() calls prepare_post() which overwrites it before committing.
    return f'covers/{filename}'


class TimeStampedModel(models.Model):
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        abstract = True


class Categoria(TimeStampedModel):
    name = models.CharField(max_length=80)
    slug = models.SlugField(max_length=80, unique=True, blank=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ['name']
        verbose_name = 'categoría'
        verbose_name_plural = 'categorías'

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        from posts.services import assign_unique_slug

        assign_unique_slug(self, self.name)
        super().save(*args, **kwargs)


class Tag(TimeStampedModel):
    name = models.CharField(max_length=40)
    slug = models.SlugField(max_length=40, unique=True, blank=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name

    def save(self, *args, **kwargs):
        from posts.services import assign_unique_slug

        assign_unique_slug(self, self.name)
        super().save(*args, **kwargs)


class Serie(TimeStampedModel):
    title = models.CharField(max_length=160)
    slug = models.SlugField(max_length=160, unique=True, blank=True)
    description = models.TextField(blank=True)

    class Meta:
        ordering = ['title']
        verbose_name = 'serie'
        verbose_name_plural = 'series'

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        from posts.services import assign_unique_slug

        assign_unique_slug(self, self.title)
        super().save(*args, **kwargs)


class Post(TimeStampedModel):
    class Language(models.TextChoices):
        ES = 'es', 'Español'
        PT = 'pt', 'Português'

    class Status(models.TextChoices):
        DRAFT = 'draft', 'Borrador'
        PUBLISHED = 'published', 'Publicado'

    title = models.CharField(max_length=200)
    slug = models.SlugField(max_length=200, unique=True, blank=True)
    excerpt = models.CharField(max_length=300)
    content = models.TextField(blank=True)
    content_html = models.TextField(blank=True, editable=False)
    language = models.CharField(max_length=2, choices=Language.choices, default=Language.ES)
    status = models.CharField(max_length=20, choices=Status.choices, default=Status.DRAFT)
    published_at = models.DateTimeField(null=True, blank=True)
    is_pinned = models.BooleanField(default=False)
    view_count = models.PositiveIntegerField(default=0, editable=False)
    seo_title = models.CharField(max_length=60)
    seo_description = models.CharField(max_length=160, unique=True)
    cover = models.ImageField(upload_to=cover_upload_to, blank=True)
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='posts',
    )
    categoria = models.ForeignKey(
        Categoria,
        on_delete=models.PROTECT,
        null=True,
        blank=True,
        related_name='posts',
    )
    tags = models.ManyToManyField(Tag, blank=True, related_name='posts')
    serie = models.ForeignKey(
        Serie,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='posts',
    )
    series_order = models.PositiveIntegerField(null=True, blank=True)

    class Meta:
        ordering = ['-published_at', '-created_at']
        indexes = [
            models.Index(fields=['status', 'published_at']),
        ]

    def __str__(self):
        return self.title

    def clean(self):
        from django.core.exceptions import ValidationError

        from posts.services import assign_unique_slug, validate_cover

        assign_unique_slug(self, self.title)
        errors = {}
        if self.serie_id and self.series_order is None:
            errors['series_order'] = 'Required when the post belongs to a series.'
        if not self.serie_id and self.series_order is not None:
            errors['series_order'] = 'Set a series before assigning an order.'
        try:
            validate_cover(self)
        except ValidationError as exc:
            errors.update(exc.error_dict)
        if errors:
            raise ValidationError(errors)

    def save(self, *args, **kwargs):
        from posts.services import prepare_post

        prepare_post(self)
        super().save(*args, **kwargs)
