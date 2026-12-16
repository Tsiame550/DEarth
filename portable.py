"""Build the single-file globe. Central Paris is embedded for offline use."""
from pathlib import Path
import sys,base64,json,subprocess,re
root=Path('dist')
tiles={f.stem:base64.b64encode(f.read_bytes()).decode() for f in (root/'atlas').glob('??.gz')}
assert len(tiles)==15
earth=base64.b64encode((root/'earth.jpg').read_bytes()).decode()
page=(root/'index.html').read_text()
src='const localAtlas='+json.dumps(tiles)+';\n'
for script in re.findall('<script src="(.*?)"></script>',page):
 src+=(root/script).read_text()+'\n;'
src=src.replace("photo.src='earth.jpg'","photo.src='data:image/jpeg;base64,"+earth+"'")
src=src.replace("if(i>=-2&&i<=8&&j>=-2&&j<=4){","if(localAtlas[id]){").replace("await fetch('atlas/'+id+'.gz')","new Response(Uint8Array.from(atob(localAtlas[id]),c=>c.charCodeAt(0)))")
assert '</script' not in src.lower()
subprocess.run(['node','--check'],input=src,text=True,check=True)
page=re.sub(r'<script src=".*?"></script>','',page)
Path(sys.argv[1]).write_text(page.replace('</html>','<script>'+src+'</script></html>'))
