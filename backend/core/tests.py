from pathlib import Path
from unittest.mock import patch

from django.contrib.auth import get_user_model
from django.test import TestCase, override_settings
from django.urls import reverse

from core.throttles import AuthRateThrottle

LOC_MEM = {'default': {'BACKEND': 'django.core.cache.backends.locmem.LocMemCache'}}


def service_block(compose: str, name: str) -> str:
    marker = f'\n  {name}:\n'
    start = compose.find(marker)
    if start < 0:
        raise AssertionError(f'{name} is missing from the compose file')
    rest = compose[start + len(marker):]
    lines = []
    for line in rest.splitlines():
        if line.startswith('  ') and not line.startswith('   ') and line.endswith(':'):
            break
        lines.append(line)
    return '\n'.join(lines)


class AuthThrottleTests(TestCase):
    def test_allows_five_attempts_every_fifteen_minutes(self):
        throttle = AuthRateThrottle()
        self.assertEqual((throttle.num_requests, throttle.duration), (5, 15 * 60))


@override_settings(CACHES=LOC_MEM)
class TokenEndpointTests(TestCase):
    def test_bad_credentials_are_rejected(self):
        response = self.client.post(
            '/api/auth/token/',
            {'email': 'nobody@example.com', 'password': 'wrong-password'},
            content_type='application/json',
        )
        self.assertEqual(response.status_code, 401)


class HealthTests(TestCase):
    @override_settings(DEBUG=False)
    def test_readiness_hides_the_database_error(self):
        with patch('django.db.connection.ensure_connection', side_effect=RuntimeError('password=secret host=db')):
            response = self.client.get('/health/ready/')
        self.assertEqual(response.status_code, 503)
        self.assertEqual(response.json(), {'status': 'error', 'db': 'unavailable'})

    @override_settings(DEBUG=True)
    def test_readiness_shows_the_database_error_while_debugging(self):
        with patch('django.db.connection.ensure_connection', side_effect=RuntimeError('password=secret host=db')):
            response = self.client.get('/health/ready/')
        self.assertEqual(response.status_code, 503)
        self.assertIn('password=secret', response.json()['db'])

    def test_liveness_stays_ok(self):
        response = self.client.get('/health/')
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json()['status'], 'ok')


class AdminPathTests(TestCase):
    def test_cms_login_is_the_admin_entry(self):
        response = self.client.get('/cms/login/')
        self.assertEqual(response.status_code, 200)

    def test_old_django_admin_path_is_gone(self):
        response = self.client.get('/django-admin/login/')
        self.assertEqual(response.status_code, 404)


@override_settings(CACHES=LOC_MEM, AXES_COOLOFF_TIME=1)
class AdminLockoutTests(TestCase):
    def test_fifth_bad_password_locks_the_account(self):
        get_user_model().objects.create_superuser('editor@example.com', 'correct-password')
        for _ in range(5):
            response = self.client.post(
                reverse('admin:login'),
                {'username': 'editor@example.com', 'password': 'wrong-password'},
            )
        self.assertIn(response.status_code, {403, 429})
        locked = self.client.post(
            reverse('admin:login'),
            {'username': 'editor@example.com', 'password': 'correct-password'},
        )
        self.assertIn(locked.status_code, {403, 429})
        self.assertNotEqual(locked.status_code, 302)


class ProductionNetworkTests(TestCase):
    def test_database_and_redis_stay_on_the_internal_network(self):
        compose = Path(__file__).resolve().parents[2].joinpath('docker-compose.prod.yml').read_text()
        self.assertIn('\n    internal: true', compose)
        for name in ('db', 'redis'):
            block = service_block(compose, name)
            self.assertIn('- internal', block)
            self.assertNotIn('- web', block)
            self.assertNotIn('ports:', block)
        self.assertIn('\n    internal: true', compose)
