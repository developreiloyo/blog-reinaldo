from django.contrib import admin

from posts.models import Categoria, Post, Serie, Tag
from posts.services import save_post


@admin.register(Categoria)
class CategoriaAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'updated_at')
    search_fields = ('name',)
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ('name', 'slug', 'updated_at')
    search_fields = ('name',)
    prepopulated_fields = {'slug': ('name',)}


@admin.register(Serie)
class SerieAdmin(admin.ModelAdmin):
    list_display = ('title', 'slug', 'updated_at')
    search_fields = ('title',)
    prepopulated_fields = {'slug': ('title',)}


@admin.register(Post)
class PostAdmin(admin.ModelAdmin):
    list_display = ('title', 'status', 'language', 'categoria', 'published_at', 'is_pinned')
    list_filter = ('status', 'language', 'is_pinned', 'categoria')
    search_fields = ('title', 'excerpt')
    readonly_fields = ('content_html', 'view_count', 'created_at', 'updated_at')
    filter_horizontal = ('tags',)
    raw_id_fields = ('author',)

    def save_model(self, request, obj, form, change):
        if not obj.author_id:
            obj.author = request.user
        save_post(obj, actor_id=request.user.pk)
