from django import forms


class MarkdownTextarea(forms.Textarea):
    def __init__(self, attrs=None):
        merged = {'class': 'markdown-editor', 'rows': 24}
        if attrs:
            merged.update(attrs)
        super().__init__(merged)

    class Media:
        css = {'all': ('posts/easymde.min.css', 'posts/markdown-editor.css')}
        js = ('posts/easymde.min.js', 'posts/markdown-editor.js')
