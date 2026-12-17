from pathlib import Path
import base64
import hashlib

src=Path(__file__).resolve().parent/'src'
def build():
    kerr=(src/'kerr.html').read_bytes()
    assert hashlib.sha256(kerr).hexdigest()=='fdf7c3a255215653cbf3513dfc93ebac90a2b6dc3cce1b4cc7cf268e0873ce4e'
    read=lambda p:(src/p).read_text(encoding='utf8')
    code='const KERR="'+base64.b64encode(kerr).decode()+'";\n'
    code+='\n'.join(read(p+'.js') for p in 'physics catalogue camera generate render lab assets markers main'.split())
    html=read('page.html').replace('/*CSS*/',read('style.css')).replace('MODELS',read('models.html')).replace('/*JS*/',code)
    (src.parent/'index.html').write_bytes(html.encode())
if __name__=='__main__':
    build()
