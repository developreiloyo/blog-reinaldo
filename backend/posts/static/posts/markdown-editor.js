document.addEventListener('DOMContentLoaded', function () {
  document.querySelectorAll('textarea.markdown-editor').forEach(function (element) {
    if (element.dataset.editorReady) {
      return
    }
    element.dataset.editorReady = '1'
    new EasyMDE({
      element: element,
      autofocus: false,
      autosave: { enabled: false },
      forceSync: true,
      indentWithTabs: false,
      minHeight: '320px',
      spellChecker: false,
      status: ['lines', 'words'],
      tabSize: 2,
      toolbar: [
        'bold',
        'italic',
        'heading',
        '|',
        'quote',
        'unordered-list',
        'ordered-list',
        '|',
        'link',
        '|',
        'preview',
        'side-by-side',
        'fullscreen',
      ],
      uploadImage: false,
    })
  })
})
