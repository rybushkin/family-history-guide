"""Build the portable museum using only explicitly listed local files."""
from pathlib import Path
import json

root = Path(__file__).resolve().parents[1]
src = root / 'museum'

def read(name):
    return (src / name).read_text(encoding='utf-8')

def build():
    engine = ['vendor/three.min.js', 'model.js', 'folds.js', 'room.js',
              'prints.js', 'surfaces.js', 'interiors.js', 'yarn.js', 'gallery.js',
              'studio.js', 'visit.js', 'earth.js', 'atlas.js',
              'central-russia.js', 'moscow.js', 'geography.js']
    engine_source = '/*\n' + read('vendor/three.LICENSE.txt') + '\n*/\n' + '\n'.join(map(read, engine))
    data = json.dumps(json.loads(read('demo.json')), ensure_ascii=False).replace('<', r'\u003c')
    page = read('template.html')
    for key, value in [('CSS', read('style.css') + '\n' + read('geography.css')), ('DATA', data),
                       ('ENGINE', engine_source), ('BUILDER', read('editor.js')),
                       ('START', read('app.js'))]:
        assert '</script' not in value.lower()
        page = page.replace('/*' + key + '*/', value)
    return page

if __name__ == '__main__':
    out = root / 'site/museum/index.html'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(build(), encoding='utf-8')
