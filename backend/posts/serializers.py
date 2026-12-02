from rest_framework import serializers

from posts.services import public_author_name, public_cover_url


class NameSlugSerializer(serializers.Serializer):
    name = serializers.CharField()
    slug = serializers.CharField()


class PublicPostSerializer(serializers.Serializer):
    title = serializers.CharField()
    slug = serializers.CharField()
    excerpt = serializers.CharField()
    language = serializers.CharField()
    published_at = serializers.DateTimeField()
    seo_title = serializers.CharField()
    seo_description = serializers.CharField()
    cover = serializers.SerializerMethodField()
    author = serializers.SerializerMethodField()
    categoria = NameSlugSerializer(allow_null=True)
    tags = NameSlugSerializer(many=True)
    serie = serializers.SerializerMethodField()

    def get_cover(self, post):
        return public_cover_url(post)

    def get_author(self, post):
        return public_author_name(post)

    def get_serie(self, post):
        if not post.serie_id:
            return None
        return {
            'title': post.serie.title,
            'slug': post.serie.slug,
            'series_order': post.series_order,
        }


class PublicPostDetailSerializer(PublicPostSerializer):
    content_html = serializers.CharField()
