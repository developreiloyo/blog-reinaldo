from django.http import FileResponse, Http404
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.viewsets import ReadOnlyModelViewSet
from rest_framework.pagination import PageNumberPagination

from posts.models import Categoria, Serie, Tag
from posts.serializers import PublicPostDetailSerializer, PublicPostSerializer
from posts.services import (
    featured_posts,
    filter_public_posts,
    increment_view_count,
    published_media_file,
    related_posts,
)


class PostPagination(PageNumberPagination):
    page_size = 10


class PublishedPostViewSet(ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]
    pagination_class = PostPagination
    lookup_field = 'slug'

    def get_queryset(self):
        return filter_public_posts(
            categoria=self.request.query_params.get('categoria', ''),
            tag=self.request.query_params.get('tag', ''),
            busqueda=self.request.query_params.get('busqueda', ''),
        )

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return PublicPostDetailSerializer
        return PublicPostSerializer

    def retrieve(self, request, *args, **kwargs):
        post = self.get_object()
        increment_view_count(post.pk)
        return Response(self.get_serializer(post).data)

    @action(detail=False, methods=['get'])
    def destacados(self, request):
        return Response(self.get_serializer(featured_posts(), many=True).data)

    @action(detail=True, methods=['get'])
    def relacionados(self, request, slug=None):
        post = self.get_object()
        serializer = PublicPostSerializer(related_posts(post), many=True, context=self.get_serializer_context())
        return Response(serializer.data)


class CategoriaViewSet(ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]
    pagination_class = None
    queryset = Categoria.objects.all()
    lookup_field = 'slug'

    def list(self, request):
        categories = Categoria.objects.order_by('name')
        return Response(
            [
                {'name': item.name, 'slug': item.slug, 'description': item.description}
                for item in categories
            ]
        )

    def retrieve(self, request, *args, **kwargs):
        category = self.get_object()
        posts = filter_public_posts(categoria=category.slug)
        return Response(
            {
                'name': category.name,
                'slug': category.slug,
                'description': category.description,
                'posts': PublicPostSerializer(posts, many=True, context={'request': request}).data,
            }
        )


class TagViewSet(ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]
    pagination_class = None
    queryset = Tag.objects.all()
    lookup_field = 'slug'

    def list(self, request):
        return Response([{'name': item.name, 'slug': item.slug} for item in self.get_queryset()])

    def retrieve(self, request, *args, **kwargs):
        tag = self.get_object()
        posts = filter_public_posts(tag=tag.slug)
        return Response(
            {
                'name': tag.name,
                'slug': tag.slug,
                'posts': PublicPostSerializer(posts, many=True, context={'request': request}).data,
            }
        )


class SerieViewSet(ReadOnlyModelViewSet):
    permission_classes = [AllowAny]
    throttle_classes = [AnonRateThrottle]
    pagination_class = None
    queryset = Serie.objects.all()
    lookup_field = 'slug'

    def list(self, request):
        return Response(
            [
                {'title': item.title, 'slug': item.slug, 'description': item.description}
                for item in self.get_queryset()
            ]
        )

    def retrieve(self, request, *args, **kwargs):
        serie = self.get_object()
        posts = filter_public_posts().filter(serie=serie).order_by('series_order', 'published_at')
        return Response(
            {
                'title': serie.title,
                'slug': serie.slug,
                'description': serie.description,
                'posts': PublicPostSerializer(posts, many=True, context={'request': request}).data,
            }
        )


def serve_published_media(request, path):
    target = published_media_file(path)
    if target is None:
        raise Http404
    return FileResponse(target.open('rb'))
