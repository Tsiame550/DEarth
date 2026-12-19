"""Append estimated frontages near Maseru neighbourhood centres without altering mapped outlines."""
import json, gzip, math, sys
from pathlib import Path
from shapely import Polygon, LineString, Point, STRtree
import mapbox_vector_tile
root=Path('dist/maseru')
targets={'Lower Thetsane','Thetsane West','Ha Matala','Hillsview','Maseru East','Qoaling','Khubetsoana'}
centres=[((x+180)/360*16384,(1-math.asinh(math.tan(math.radians(y)))/math.pi)*8192) for kind,name,x,y in json.loads((root/'names.json').read_text()) if kind=='area' and name in targets]
total=stops=0
for path in sorted(root.glob('94*.gz')):
    X,Y=map(int,path.stem.split('_'))
    near=[((a-X)*4096,(b-Y)*4096) for a,b in centres if X-.61<a<X+1.61 and Y-.61<b<Y+1.61]
    if not near: continue
    obj=json.load(gzip.open(path))
    rows,poi=obj[:2]
    tags=obj[2] if len(obj)>2 else {}
    before=len(rows)+len(poi)
    roads=[]; obstacles=[]; houses=[]; used=set(); occupied=[]
    for idx,(kind,h,r,*_) in enumerate(rows):
        pts=list(zip(r[::2],r[1::2]))
        if kind=='yard':
            used.add(pts[2]); occupied.append(LineString(pts[:2]).buffer(1))
            occupied.append(LineString(pts[2:]).buffer(3))
        if kind=='s':
            line=LineString(pts)
            obstacles.append(line.buffer((h/2+.7)/.521))
            if 3<=h<=9: roads.append((line,h))
        if kind in ('b','w','brook'):
            shape=LineString(pts).buffer(4) if kind=='brook' else Polygon(pts).buffer(0)
            if kind=='b' and 180<shape.area<950 and h<=5 and str(idx) not in tags:
                houses.append((len(obstacles),shape.centroid))
            obstacles.append(shape)
    if not roads: continue
    tree=STRtree(obstacles+occupied)
    nearest=STRtree([a for a,w in roads])
    extra=[]
    for idx,c in houses:
        if (round(c.x,2),round(c.y,2)) in used or not 55<min(c.x,c.y,4096-c.x,4096-c.y): continue
        if min(math.hypot(c.x-x,c.y-y) for x,y in near)>2390: continue
        line,width=roads[nearest.nearest(c)]
        dst=line.interpolate(line.project(c))
        dist=c.distance(dst)
        reach=dist-(width/2+2)/.521
        if reach<16 or dist>50: continue
        dx=(dst.x-c.x)/dist;dy=(dst.y-c.y)/dist
        def pos(t,k): return [round(c.x+t*dx-k*dy,2),round(c.y+t*dy+k*dx,2)]
        a,b=pos(reach,-10),pos(reach,10)
        wall=LineString([a,b]).buffer(1)
        drive=LineString([pos(0,0),pos(reach,0)]).buffer(3,cap_style=2)
        if len(tree.query(wall,predicate='intersects')): continue
        if any(i!=idx for i in tree.query(drive,predicate='intersects')): continue
        if any(abs(x-c.x)<100 and abs(y-c.y)<100 and (wall.intersects(o) or drive.intersects(o)) for x,y,o in extra):continue
        extra.append((c.x,c.y,wall.union(drive)))
        rows.append(['yard',int(c.x+c.y),a+b+pos(0,0)+pos(dist-width/1.042,0)])
        total+=1
    source=Path(sys.argv[1])/(path.stem+'.pbf')
    if source.exists():
        raw=mapbox_vector_tile.decode(source.read_bytes(),default_options={'y_coord_down':True})
        for f in raw.get('poi',{}).get('features',[]):
            if f['properties'].get('subclass')!='bus_stop' or f['geometry']['type']!='Point':continue
            x,y=f['geometry']['coordinates']
            if not (0<=x<4096 and 0<=y<4096): continue
            if any(k=='bus' and math.hypot(x-a,y-b)<12 for k,n,a,b in poi):continue
            poi.append(['bus',f['properties'].get('name') or 'Bus stop',x,y]); stops+=1
    if len(rows)+len(poi)>before:
        path.write_bytes(gzip.compress(json.dumps(obj,separators=(',',':'),ensure_ascii=False).encode(),6,mtime=0))
print(len(centres),'centres',total,'new frontages',stops,'bus stops')
