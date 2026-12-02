from django.contrib import admin
from django.http import JsonResponse
from django.urls import include, path

from posts.views import serve_published_media


def health_liveness(request):
    return JsonResponse({'status': 'ok'})


def health_readiness(request):
    from django.conf import settings
    from django.db import connection
    try:
        connection.ensure_connection()
        return JsonResponse({'status': 'ok', 'db': 'ok'})
    except Exception as exc:
        detail = str(exc) if settings.DEBUG else 'unavailable'
        return JsonResponse({'status': 'error', 'db': detail}, status=503)


urlpatterns = [
    path('cms/', admin.site.urls),
    path('health/', health_liveness),
    path('health/ready/', health_readiness),
    path('api/auth/', include('usuarios.urls')),
    path('api/', include('posts.urls')),
    path('media/<path:path>', serve_published_media),
]
