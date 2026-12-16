# pip install mapbox-vector-tile shapely
import json,gzip,math,sys,pathlib,collections,urllib.request
import mapbox_vector_tile as m
from shapely.geometry import shape,box
cache=pathlib.Path(sys.argv[1])
def fragments(g):
 if g.geom_type in ('LineString','Polygon'):
  if not g.is_empty:yield g
 elif hasattr(g,'geoms'):
  for item in g.geoms:yield from fragments(item)
for x in range(8295,8300):
 for y in range(5635,5638):
  f=cache/f'paris_{x}_{y}.pbf'
  if not f.exists():urllib.request.urlretrieve(f'https://tiles.openfreemap.org/planet/20261122_124456_pt/14/{x}/{y}.pbf',f)
  b=f.read_bytes()
  data=m.decode(gzip.decompress(b) if b.startswith(b'\x1f\x8b') else b)
  rows=[]
  for layer in ('landcover','water','transportation','building','transportation_name'):
   d=data[layer];n=d['extent'];bounds=box(0,0,n,n)
   def flat(r):return [v for a,b in r.coords for v in (round(a*4096/n),4096-round(b*4096/n))]
   for rec in d['features']:
    p=rec['properties'];c=p.get('class');k=layer[0];h=0
    if k=='t':
     h=dict(motorway=13,trunk=12,primary=10,secondary=9,tertiary=8,minor=6,service=4,path=2,track=3,bridge=12,rail=2).get(c)
     if not h or p.get('brunnel')=='tunnel' or p.get('layer',0)<0:continue
     k='n' if layer.endswith('name') else 'j' if p.get('brunnel')=='bridge' else 'r' if c=='rail' else 's'
     if k=='n':
      h=p.get('name')
      if not h:continue
    if k=='b':h=round(p.get('render_height',5))
    for g in fragments(shape(rec['geometry'])):
     if not g.is_valid:g=g.buffer(0)
     for q in fragments(g if bounds.contains(g) else g.intersection(bounds)):
      if q.geom_type=='Polygon':
       if k=='n' or q.area<2:continue
       coords=[flat(q.exterior)]+[flat(r) for r in q.interiors]
      elif k in 'sjrn':coords=[flat(q)]
      else:continue
      rows.append([k,h,*coords])
  dest=pathlib.Path(f'dist/atlas/{x-8295}{y-5635}.gz')
  dest.write_bytes(gzip.compress(json.dumps(rows,separators=(',',':'),ensure_ascii=False).encode(),5,mtime=0))
  print(dest,collections.Counter(a[0] for a in rows),flush=True)
