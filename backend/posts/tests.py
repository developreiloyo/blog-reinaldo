import tempfile
from io import BytesIO

from django.core.exceptions import ValidationError
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from django.urls import reverse
from PIL import Image

from posts.models import Post, Serie
from posts.services import render_markdown, save_post
from usuarios.models import User


def jpeg_bytes(description=''):
    image = Image.new('RGB', (16, 16), 'red')
    payload = BytesIO()
    if description:
        exif = image.getexif()
        exif[270] = description
        image.save(payload, format='JPEG', exif=exif)
    else:
        image.save(payload, format='JPEG')
    return payload.getvalue()


class MarkdownEditorTests(TestCase):
    def test_post_admin_keeps_markdown_and_shows_the_editor(self):
        User.objects.create_superuser('editor@example.com', 'password')
        self.client.force_login(User.objects.get(email='editor@example.com'))
        response = self.client.get(reverse('admin:posts_post_add'))
        self.assertContains(response, 'markdown-editor')
        self.assertContains(response, 'posts/easymde.min.js')
        self.assertContains(response, 'La vista previa es una guía')


class MarkdownTests(TestCase):
    def test_strips_script_and_sets_link_rel(self):
        html = render_markdown(
            'Hola\n\n<script>alert(1)</script>\n\n[sitio](https://mikai.blog)\n\n[malo](javascript:alert(1))'
        )
        self.assertNotIn('<script', html)
        self.assertNotIn('javascript:', html)
        self.assertIn('rel="noopener noreferrer"', html)
        self.assertIn('href="https://mikai.blog"', html)


@override_settings(MEDIA_ROOT=tempfile.mkdtemp())
class PostSaveTests(TestCase):
    def setUp(self):
        self.author = User.objects.create_user('editor@example.com', 'password')

    def make_post(self, **overrides):
        values = {
            'title': 'Hábitos para una vida mejor',
            'excerpt': 'Una nota corta.',
            'content': 'Texto **fuerte**.',
            'seo_title': 'Hábitos',
            'seo_description': 'Descripción única de hábitos.',
            'author': self.author,
        }
        values.update(overrides)
        return Post(**values)

    def test_slug_collision_and_sanitized_html(self):
        first = self.make_post()
        save_post(first)
        second = self.make_post(seo_description='Otra descripción única.')
        save_post(second)
        self.assertEqual(first.slug, 'habitos-para-una-vida-mejor')
        self.assertEqual(second.slug, 'habitos-para-una-vida-mejor-2')
        self.assertIn('<strong>fuerte</strong>', first.content_html)
        self.assertNotIn('**fuerte**', first.content_html)

    def test_published_at_is_kept(self):
        post = self.make_post(status=Post.Status.PUBLISHED)
        save_post(post)
        first_published = post.published_at
        self.assertIsNotNone(first_published)
        post.title = 'Hábitos para una vida mejor'
        save_post(post)
        self.assertEqual(post.published_at, first_published)

    def test_series_order_is_required(self):
        series = Serie.objects.create(title='Idiomas')
        post = self.make_post(serie=series)
        with self.assertRaises(ValidationError):
            save_post(post)

    def test_cover_rejects_non_image_and_strips_exif(self):
        post = self.make_post(
            cover=SimpleUploadedFile('notes.gif', b'GIF89a', content_type='image/gif'),
        )
        with self.assertRaises(ValidationError):
            save_post(post)

        post.cover = SimpleUploadedFile(
            'camera.jpg',
            jpeg_bytes('SECRET-GPS-LOCATION'),
            content_type='image/jpeg',
        )
        save_post(post)
        stored = post.cover.read()
        self.assertNotIn(b'SECRET-GPS-LOCATION', stored)
        self.assertRegex(post.cover.name, r'covers/[0-9a-f]{32}\.jpg')
