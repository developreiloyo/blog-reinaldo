import tempfile
from io import BytesIO

from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase, override_settings
from PIL import Image

from posts.models import Categoria, Post
from posts.services import save_post
from usuarios.models import User

LOC_MEM = {'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}}


def jpeg_bytes():
    image = Image.new('RGB', (16, 16), 'red')
    payload = BytesIO()
    image.save(payload, format='JPEG')
    return payload.getvalue()


@override_settings(
    CACHES=LOC_MEM,
    MEDIA_ROOT=tempfile.mkdtemp(),
    ALLOWED_HOSTS=['testserver'],
)
class PublicPostApiTests(TestCase):
    def setUp(self):
        self.author = User.objects.create_user('editor@example.com', 'password', name='Reinaldo')
        self.category = Categoria.objects.create(name='Technology', description='Networks and code.')

    def make_post(self, **overrides):
        values = {
            'title': 'A published note',
            'excerpt': 'Short excerpt.',
            'content': 'Visible **text**.',
            'seo_title': 'A note',
            'seo_description': f'Unique description {overrides.get("title", "A published note")}',
            'author': self.author,
            'categoria': self.category,
            'status': Post.Status.PUBLISHED,
        }
        values.update(overrides)
        post = Post(**values)
        save_post(post)
        return post

    def test_list_hides_drafts_and_private_fields(self):
        published = self.make_post()
        self.make_post(title='Hidden draft', status=Post.Status.DRAFT, seo_description='Draft description only')
        response = self.client.get('/api/posts/')
        self.assertEqual(response.status_code, 200)
        slugs = [item['slug'] for item in response.json()['results']]
        self.assertEqual(slugs, [published.slug])
        payload = response.json()['results'][0]
        self.assertNotIn('content_html', payload)
        self.assertNotIn('content', payload)
        self.assertNotIn('editor@example.com', response.content.decode())
        self.assertEqual(payload['author'], 'Reinaldo')
        self.assertEqual(payload['categoria']['slug'], 'technology')

    def test_detail_returns_sanitized_html_and_missing_slug_is_404(self):
        post = self.make_post()
        response = self.client.get(f'/api/posts/{post.slug}/')
        self.assertEqual(response.status_code, 200)
        self.assertIn('<strong>text</strong>', response.json()['content_html'])
        self.assertEqual(self.client.get('/api/posts/does-not-exist/').status_code, 404)
        draft = self.make_post(title='Still a draft', status=Post.Status.DRAFT, seo_description='Another draft')
        self.assertEqual(self.client.get(f'/api/posts/{draft.slug}/').status_code, 404)

    def test_search_matches_title(self):
        self.make_post(title='The port that fails', seo_description='Port description')
        response = self.client.get('/api/posts/', {'busqueda': 'port'})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(len(response.json()['results']), 1)

    def test_published_cover_is_served_and_a_draft_cover_is_not(self):
        cover = SimpleUploadedFile('cover.jpg', jpeg_bytes(), content_type='image/jpeg')
        published = self.make_post(cover=cover)
        response = self.client.get(published.cover.url)
        self.assertEqual(response.status_code, 200)
        draft = self.make_post(
            title='Draft with a picture',
            status=Post.Status.DRAFT,
            seo_description='Draft picture',
            cover=SimpleUploadedFile('other.jpg', jpeg_bytes(), content_type='image/jpeg'),
        )
        self.assertEqual(self.client.get(draft.cover.url).status_code, 404)
        self.assertEqual(self.client.get('/media/covers/missing.jpg').status_code, 404)
