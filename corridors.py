"""Illustrative cross-district alignments on the baked surface network."""
import gzip, json, math, heapq
from collections import defaultdict
from pathlib import Path
roads,rails=defaultdict(dict),defaultdict(dict)
stops=[]
for file in sorted(Path('dist/atlas').glob('*.gz')):
    key=file.stem
    i,j=map(int,key.split('_') if '_' in key else key)
    if '_' in key:i-=8295;j-=5635
    stops.extend((x,y) for k,name,x,y in json.load(open('dist/local/'+key+'.json')) if k=='bus')
    for k,width,*rings in json.load(gzip.open(file)):
        if len(rings)!=1 or not(k=='r' or k in ('s','j') and 6<=width<=10): continue
        a=rings[0];graph=rails if k=='r' else roads
        prev=None
        for x,y in zip(a[::2],a[1::2]):
            pt=x+i*4096,y+j*4096
            if prev and prev!=pt:
                cost=math.dist(prev,pt)*(1 if width>=9 or k=='r' else 1.16 if width>=8 else 2.4)
                graph[prev][pt]=graph[pt][prev]=cost
            prev=pt
def coord(lon,lat):
    return (((lon+180)/360*16384-8295)*4096,((1-math.asinh(math.tan(math.radians(lat)))/math.pi)*8192-5635)*4096)
def route(graph,src,dest):
    dist={src:0};prev={};queue=[(0,src)]
    while queue:
        d,u=heapq.heappop(queue)
        if dist[u]!=d:continue
        if u==dest:break
        for v,c in graph[u].items():
            if d+c<dist.get(v,math.inf):
                dist[v]=d+c;prev[v]=u;heapq.heappush(queue,(d+c,v))
    if dest not in dist:return []
    path=[dest]
    while path[-1]!=src:path.append(prev[path[-1]])
    return path[::-1]
def component(g,src):
    q=[src];seen={src}
    for p in q:
        for b in g[p]:
            if b not in seen:seen.add(b);q.append(b)
    return seen
def largest(g):
    available=set(g);big=set()
    while available:
        part=component(g,next(iter(available)));available-=part
        if len(part)>len(big):big=part
    return sorted(big)
major=largest(roads)
print(len(major),len(roads),len(rails))
lines=[]
def save(path,mode):
    ds=[0]
    for a,b in zip(path,path[1:]):ds.append(ds[-1]+math.dist(a,b))
    if ds[-1]<400:return
    wait=[]
    if mode=='bus':
        cells=defaultdict(list)
        for x,y in stops:cells[(x//256,y//256)].append((x,y))
        for i,((x,y),(u,v)) in enumerate(zip(path,path[1:])):
            dx,dy=u-x,v-y
            candidates=[]
            for a in range((min(x,u)-36)//256,(max(x,u)+36)//256+1):
                for b in range((min(y,v)-36)//256,(max(y,v)+36)//256+1):
                    for X,Y in cells[a,b]:
                        t=max(0,min(1,((X-x)*dx+(Y-y)*dy)/(dx*dx+dy*dy)))
                        if math.hypot(X-x-t*dx,Y-y-t*dy)<36:candidates.append(round(ds[i]+t*math.hypot(dx,dy)))
            for d in sorted(candidates):
                if d-(wait or [0])[-1]>530 and ds[-1]-d>120:wait.append(d)
    lines.append([mode,[x for p in path for x in p],wait])
    print(mode,round(ds[-1]*.393),len(wait))
arc=(2.29503,48.87378)
bastille=(2.369,48.853)
for coords in [
 [(2.284,48.878),arc,(2.32,48.865),(2.345,48.859),bastille,(2.396,48.848)],
 [(2.286,48.831),(2.316,48.844),(2.344,48.854),(2.355,48.878),(2.349,48.895)],
 [(2.27,48.863),(2.295,48.859),(2.321,48.859),(2.35,48.853),(2.363,48.844),(2.388,48.829)],
 [(2.301,48.886),(2.332,48.871),(2.363,48.867),(2.4,48.863)],
 [(2.283,48.867),arc,(2.308,48.881),(2.34,48.883),(2.375,48.883),(2.393,48.874)],
 [(2.317,48.826),(2.342,48.835),bastille,(2.363,48.867),(2.381,48.89)],
 [(2.257,48.844),(2.286,48.844),(2.31,48.84),(2.34,48.833),(2.38,48.832)]]:
    path=[]
    for lon,lat in coords:
        target=coord(lon,lat);pt=min(major,key=lambda a:math.dist(a,target))
        if path:path+=route(roads,path[-1],pt)[1:]
        else:path=[pt]
    save(path,'bus')
available=set(rails)
while available:
    part=component(rails,min(available));available-=part
    if len(part)<30:continue
    a=min(part);b=max(sorted(part),key=lambda p:math.dist(a,p))
    c=max(sorted(part),key=lambda p:math.dist(b,p))
    if math.dist(b,c)>1300:save(route(rails,b,c),'train')
Path('dist/corridors.json').write_text(json.dumps(lines,separators=(',',':')))
