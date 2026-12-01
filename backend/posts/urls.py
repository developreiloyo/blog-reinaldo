from django.urls import include, path
from rest_framework.routers import DefaultRouter

from posts.views import CategoriaViewSet, PublishedPostViewSet, SerieViewSet, TagViewSet

router = DefaultRouter()
router.register('posts', PublishedPostViewSet, basename='post')
router.register('categorias', CategoriaViewSet, basename='categoria')
router.register('tags', TagViewSet, basename='tag')
router.register('series', SerieViewSet, basename='serie')

urlpatterns = [
    path('', include(router.urls)),
]
