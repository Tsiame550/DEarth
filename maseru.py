"""Build hosted Maseru data from OpenFreeMap z14 and Mapzen Terrarium z12."""
from pathlib import Path
from collections import Counter
import gzip,json,math,sys,struct
import mapbox_vector_tile
from shapely.geometry import box,shape
from PIL import Image
src=Path(sys.argv[1]);dest=Path('dist/maseru')
dest.mkdir(exist_ok=True)
bounds=box(0,0,4096,4096)
def parts(g):
    if g.is_empty:return
    if g.geom_type in ('LineString','Polygon'):yield g
    elif hasattr(g,'geoms'):
        for a in g.geoms:yield from parts(a)
def flat(r):
    return [round(z) for p in r.coords for z in p]
def encoded(data):
    return json.dumps(data,ensure_ascii=False,separators=(',',':')).encode()
def loc(x,y):
    return [round(360*x/67108864-180,7),round(math.degrees(math.atan(math.sinh(math.pi*(1-2*y/67108864)))),7)]
widths=dict(motorway=13,trunk=12,primary=10,secondary=9,tertiary=8,minor=6,service=4,path=2,track=3,bridge=12,rail=2)
labels={};lengths={};counts=Counter()
for X in range(9440,9445):
    for Y in range(9586,9591):
        id=f'{X}_{Y}'
        data=mapbox_vector_tile.decode((src/(id+'.pbf')).read_bytes(),default_options={'y_coord_down':True})
        rows=[];pois=[]
        for layer in ['building','landcover','water','transportation','transportation_name','boundary','poi','place']:
            if layer not in data:continue
            assert data[layer]['extent']==4096
            for f in data[layer]['features']:
                p=f['properties'];c=p.get('class');name=p.get('name','')
                if layer in ['place','poi']:
                    if not name or f['geometry']['type']!='Point':continue
                    a,b=f['geometry']['coordinates']
                    if not (0<=a<4096 and 0<=b<4096):continue
                    if layer=='place':
                        kind='district' if c=='city' else 'area'
                    elif c in ('school','hospital','park','library','shop','office','bus','grocery','cafe','restaurant','monument','town_hall','museum','university','bank','courthouse','railway'):
                        kind='landmark' if name in ['Basotho Hat','Pioneer Mall','Royal Palace of the Kingdom of Lesotho','Maseru Mall','Setsoto Stadium'] or c in ('monument','town_hall','museum','courthouse') else c
                    else:continue
                    pois.append([kind,name,a,b])
                    if kind not in ('office','shop','restaurant','grocery','bank','cafe','bus'):
                        labels[kind,name]=loc(X*4096+a,Y*4096+b)
                    continue
                if layer=='building':k,h='b',round(p.get('render_height',5))
                elif layer=='landcover':k,h='l',c
                elif layer=='water':k,h='w',0
                elif layer=='boundary':
                    if p.get('admin_level')!=2:continue
                    k,h='border',2
                else:
                    if p.get('brunnel')=='tunnel' or p.get('layer',0)<0 or c not in widths:continue
                    h=widths[c];k='j' if p.get('brunnel')=='bridge' else 'r' if c=='rail' else 's'
                    if layer=='transportation_name':
                        if not name:continue
                        k,h='n',name
                for g in parts(shape(f['geometry'])):
                    if not g.is_valid:g=g.buffer(0)
                    for q in parts(g if bounds.contains(g) else g.intersection(bounds)):
                        if q.geom_type=='Polygon':
                            if k in ['n','border'] or q.area<2:continue
                            coords=[flat(q.exterior)]+[flat(r) for r in q.interiors]
                        elif k in ['s','j','r','n','border']:
                            if q.length<1:continue
                            coords=[flat(q)]
                            if k=='n' and q.length>lengths.get(name,0):
                                lengths[name]=q.length
                                a=q.interpolate(.5,normalized=True)
                                labels['road',name]=loc(X*4096+a.x,Y*4096+a.y)
                        else:continue
                        rows.append([k,h,*coords]);counts[k]+=1
        (dest/(id+'.gz')).write_bytes(gzip.compress(encoded([rows,pois]),6,mtime=0))
        counts['poi']+=len(pois)
print(counts)
(dest/'names.json').write_bytes(encoded([[k,n,*xy] for (k,n),xy in sorted(labels.items())]))
# Pixel centres in the source DEM, rows from north to south, little endian metres.
dem=bytearray(512*512*2)
for x in range(2360,2362):
    for y in range(2396,2398):
        tile=Image.open(src/f'{x}_{y}.png').convert('RGB')
        for j in range(256):
            for i in range(256):
                r,g,b=tile.getpixel((i,j))
                z=round(r*256+g+b/256-32768)
                struct.pack_into('<H',dem,2*((j+(y-2396)*256)*512+i+(x-2360)*256),z)
(dest/'relief.gz').write_bytes(gzip.compress(dem,6,mtime=0))
