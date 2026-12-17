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
southern = [(i,j) for i in (9445,9446,9453,9454) for j in (9595,9596) if (i,j)!=(9454,9596)]
tiles = [(i,j) for i in range(9440,9445) for j in range(9586,9591)]
# Keep the footprint reproducible even when the input folder holds extra tiles.
coverage=json.loads(Path('lesotho-coverage.json').read_text())
tiles=[tuple(map(int,k.split('_'))) for k in coverage]
for X,Y in tiles:
    id=f'{X}_{Y}'
    data=mapbox_vector_tile.decode((src/(id+'.pbf')).read_bytes(),default_options={'y_coord_down':True})
    rows=[];pois=[]
    for layer in ['building','aeroway','landcover','water','waterway','transportation','transportation_name','boundary','poi','place']:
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
                if (X,Y) in tiles and kind not in ('office','shop','restaurant','grocery','bank','cafe','bus'):
                    labels[kind,name]=loc(X*4096+a,Y*4096+b)
                continue
            if layer=='aeroway':
                if (X,Y) not in southern or c not in ('runway','taxiway','apron'):continue
                k,h='air',c
            elif layer=='building':k,h='b',round(p.get('render_height',5))
            elif layer=='landcover':k,h='l',c
            elif layer=='water':k,h='w',0
            elif layer=='waterway':
                if c not in ('stream','river') or p.get('brunnel')=='tunnel':continue
                k,h='brook',5 if c=='river' else 1.35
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
                    elif k in ['s','j','r','n','border','air','brook']:
                        if q.length<1:continue
                        coords=[flat(q)]
                        if (X,Y) in tiles and k=='n' and q.length>lengths.get(name,0):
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

for x,y in sorted({(x//4,y//4) for x,y in tiles}):
        if x in (2360,2361) and y in (2396,2397):continue
        im=Image.open(src/f'{x}_{y}.png').convert('RGB')
        dem=b''.join(struct.pack('<H',round(r*256+g+b/256-32768)) for r,g,b in (im.get_flattened_data() if hasattr(im,'get_flattened_data') else im.getdata()))
        (dest/f'dem{x}_{y}.gz').write_bytes(gzip.compress(dem,mtime=0))

# Fit illustrative frontages to small footprints within 800 m of each area.
# A spatial index rejects walls or drives obstructed by nearby roads or buildings.
from shapely import STRtree,LineString,Polygon
import glob

areas=[(27.4777669,-29.3271522),(27.4736631,-29.3331758),(27.5075287,-29.3084616),(27.5063753,-29.3391524),(27.459619,-29.2997559),(27.4468625,-29.337843)]
areas.extend([(27.5237292,-29.2829225),(27.5428963,-29.35261),(27.5363088,-29.3690486),
              (27.531395,-29.3787721),(27.5740528,-29.2695914),(27.4940479,-29.3083259)])
areas.extend([(27.23883032798767, -29.82244837051125), (27.477010488510132, -30.151630725730808), (27.897956371307373, -28.886870267429817), (28.043219447135925, -28.870988659769356), (28.05110514163971, -29.840011067483548), (28.250248432159424, -28.76710893123999)])
centers=[((x+180)/360*16384,(1-math.asinh(math.tan(math.radians(y)))/math.pi)*8192)for x,y in areas]
counts=[0]*len(areas)
for path in glob.glob('dist/maseru/9*_*.gz'):
 id=path.split('/')[-1][:-3];x,y=map(int,id.split('_'))
 if (x,y) not in tiles:continue
 data,poi=json.load(gzip.open(path));data=[row for row in data if row[0]!='yard']
 roads=[(LineString(list(zip(a[::2],a[1::2]))),w)for k,w,a,*_ in data if k=='s' and 4<=w<=10]
 if not roads:continue
 roadTree=STRtree([p for p,w in roads])
 houses=[(i,Polygon(list(zip(r[::2],r[1::2]))).buffer(0)) for i,(k,h,r,*_) in enumerate(data) if k=='b']
 obstacles=STRtree([p for i,p in houses]+[p.buffer((w/2+1)/.521)for p,w in roads])
 for j,(i,p) in enumerate(houses):
  if not 170<p.area<1060 or data[i][1]>6:continue
  c=p.centroid;d,k=min((math.hypot((x-u)*4096+c.x,(y-v)*4096+c.y),k)for k,(u,v)in enumerate(centers))
  if d>1540:continue
  road,w=roads[roadTree.nearest(c)];t=road.interpolate(road.project(c));L=t.distance(c)
  if L>50 or L<15:continue
  dx=(t.x-c.x)/L;dy=(t.y-c.y)/L
  def pos(r,s):return [round(c.x+r*dx-s*dy,2),round(c.y+r*dy+s*dx,2)]
  a=L-(w/2+2)/.521
  if a<10:continue
  wall=LineString([pos(a,-10),pos(a,10)])
  if len(obstacles.query(wall.buffer(1),predicate='intersects')):continue
  drive=LineString([pos(0,0),pos(a,0)])
  if any(m!=j for m in obstacles.query(drive.buffer(2.9,cap_style=2),predicate='intersects')):continue
  data.append(['yard',int(c.x+c.y),pos(a,-10)+pos(a,10)+pos(0,0)+pos(L-w/1.042,0)])
  counts[k]+=1
 # Restrict thatch to small, round, mapped rural footprints.
 if x>9446 or y<9585 or y>9592:
  for i,p in houses:
   if 50<p.area<200 and len(p.exterior.coords)>=8 and 4*math.pi*p.area/p.length**2>.89:
    data[i][0]='hut'
  for kind,use,r,*_ in list(data):
   if kind!='l' or use not in ('farmland','grass'):continue
   field=Polygon(list(zip(r[::2],r[1::2]))).buffer(0)
   if field.area<4500:continue
   pasture=field.buffer(-14)
   if pasture.is_empty:continue
   point=pasture.representative_point()
   if len(obstacles.query(point.buffer(14),predicate='intersects')):continue
   data.append(['herd',int(point.x+point.y),[round(point.x),round(point.y)]])
 if any(row[0] in ('yard','herd','hut') for row in data):(dest/(id+'.gz')).write_bytes(gzip.compress(encoded([data,poi]),6,mtime=0))
print(counts)

# Only assign a use where the mapped point falls inside the building.
# Run after frontages are complete so the indices refer to the final tile.
from shapely.geometry import Point
uses=Counter()
for X,Y in tiles:
    path=dest/f'{X}_{Y}.gz'
    rows,pois=json.load(gzip.open(path))[:2]
    sites=[p for p in pois if p[0] in ('school','grocery','shop')]
    source=mapbox_vector_tile.decode((src/f'{X}_{Y}.pbf').read_bytes(),default_options={'y_coord_down':True})
    for f in source.get('poi',{}).get('features',[]):
        p=f['properties']
        if p.get('class')!='place_of_worship' or p.get('subclass')!='christian' or f['geometry']['type']!='Point':continue
        u,v=f['geometry']['coordinates']
        if 0<=u<4096 and 0<=v<4096:sites.append(['church',p.get('name',''),u,v])
    if not sites:continue
    tree=STRtree([Point(a,b) for _,_,a,b in sites])
    tags={}
    for i,(kind,_,r,*holes) in enumerate(rows):
        if kind!='b':continue
        footprint=Polygon(list(zip(r[::2],r[1::2])),[list(zip(h[::2],h[1::2])) for h in holes])
        matches=tree.query(footprint,predicate='contains')
        if not len(matches):continue
        tag=sites[min(matches)]
        tags[i]=tag[:2]
        uses[tag[0]]+=1
        if tag[0]=='church' and tag[1]:pois.append(tag)
    if tags:path.write_bytes(gzip.compress(encoded([rows,pois,tags]),6,mtime=0))
print(uses)
