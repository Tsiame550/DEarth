import base64,json,pathlib,sys
p=pathlib.Path('dist')
h=(p/'districts.html').read_text()
tiles={f.stem:base64.b64encode(f.read_bytes()).decode() for f in (p/'atlas').glob('*.gz')}
tiles={k:v for k,v in tiles.items() if len(k)==2}
assert len(tiles)==15
h=h.replace('<a href="index.html#jets">Landmarks ↗</a>','').replace('let res=await fetch(\'atlas/\'+id+\'.gz\')','let res=new Response(Uint8Array.from(atob(embedded[id]),s=>s.charCodeAt(0)))').replace('\nstart()','\nconst embedded='+json.dumps(tiles)+'\nstart()')
assert 'fetch(' not in h
if len(sys.argv)>2:
 import re
 img=base64.b64encode(pathlib.Path(sys.argv[2]).read_bytes()).decode()
 h=re.sub(r'<noscript>.*?</noscript>', '<noscript><style>header,aside,footer,canvas{display:none}body{background:#172f34;color:white;text-align:center}p{padding:12px}</style><p>Île de la Cité · Preview<br>Download and open in Chrome to move around Paris.</p><img style="width:100%;max-width:440px" src="data:image/png;base64,'+img+'"></noscript>',h)
pathlib.Path(sys.argv[1]).write_text(h)
