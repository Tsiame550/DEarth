import base64,json,pathlib,subprocess,tempfile,sys
d=pathlib.Path('dist')
with tempfile.TemporaryDirectory() as tmp:
 f=pathlib.Path(tmp)/'districts.html'
 subprocess.run([sys.executable,'standalone.py',str(f)],check=True)
 city=f.read_text().replace('<a href="tower.html#jets">Landmarks ↗</a>','').replace('href="index.html"','href="#" onclick="parent.closeCity();return false"')
h=(d/'index.html').read_text().replace('<script src="city.js"></script>','')
js=(d/'earth.js').read_text().replace("photo.src='earth.jpg'","photo.src='data:image/jpeg;base64,"+base64.b64encode((d/'earth.jpg').read_bytes()).decode()+"'")
js=js.replace("['Landmarks','tower.html#city']","").replace("'globe.html#place='+places.indexOf(p)","'https://www.openstreetmap.org/#map=15/'+p[3]+'/'+p[2]").replace('a.href=url;',"""a.href=url;if(url==='districts.html')a.onclick=openCity;""")
js+="""
function openCity(e){e.preventDefault();let frame=document.createElement('iframe');frame.id='district';frame.style='position:fixed;inset:0;width:100%;height:100%;border:0;z-index:10';frame.srcdoc=cityDoc;document.body.append(frame)}
function closeCity(){document.querySelector('#district').remove()}
const cityDoc="""+json.dumps(city,ensure_ascii=False).replace('<','\\u003c')
js=(d/'places.js').read_text()+js
assert '</script' not in js.lower()
subprocess.run(['node','--check'],input=js,text=True,check=True)
h=h.replace('<script src="places.js"></script><script src="earth.js"></script>','<script>'+js+'</script>')
pathlib.Path(sys.argv[1]).write_text(h)
