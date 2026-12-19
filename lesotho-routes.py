"""Trace illustrative road centerlines from the hosted map. Ignores direction and access restrictions."""
import math,json,gzip,heapq
from collections import defaultdict,Counter
def xy(lon,lat):return ((lon+180)/360*67108864,(1-math.asinh(math.tan(math.radians(lat)))/math.pi)*33554432)
def ll(x,y):return [round(x/67108864*360-180,7),round(math.degrees(math.atan(math.sinh(math.pi*(1-2*y/67108864)))),7)]
G=defaultdict(dict);count=Counter()
for name in json.load(open('lesotho-coverage.json')):
 x,y=[int(i)*4096 for i in name.split('_')]
 rows,poi,*_=json.load(gzip.open('dist/maseru/'+name+'.gz'))
 for k,w,r,*_ in rows:
  count[k]+=1
  if k not in ('s','j') or w<4:continue
  a=None
  for b in zip(r[::2],r[1::2]):
   b=x+b[0],y+b[1]
   if a is not None and a!=b:G[a][b]=G[b][a]=math.dist(a,b)*(1 if w>=9 else 1.32 if w>=6 else 2)
   a=b
# Join only a single unit of edge clipping error (about 52 cm).
for x,y in G:
 for q in [(x+1,y),(x,y+1)]:
  if q in G and (x%4096==q[0]%4096==0 or y%4096==q[1]%4096==0):G[x,y][q]=G[q][x,y]=1
print(count)
def nearest(ll,graph=G):
 p=xy(*ll);return min(graph,key=lambda a:math.dist(a,p))
start=nearest((27.483,-29.314));dist={start:0};queue=[(0,start)];prev={}
while queue:
 d,u=heapq.heappop(queue)
 if d!=dist[u]:continue
 for v,w in G[u].items():
  if d+w<dist.get(v,1e20):dist[v]=d+w;prev[v]=u;heapq.heappush(queue,(d+w,v))
print(len(dist),len(G))
routes={}
for name,point in [('roma',(27.72056,-29.45125)),('airport',(27.559,-29.455)),('morija',(27.51425,-29.625)),('teyateyaneng',(27.74275,-29.15197))]:
 p=nearest(point,dist);route=[p]
 while p!=start:
  p=prev[p];route.append(p)
 length=sum(math.dist(a,b)for a,b in zip(route,route[1:]))*.521
 print(name,round(math.dist(route[0],xy(*point))*.521),ll(*route[0]),round(length),len(route))
 assert math.dist(route[0],xy(*point))*.521<100, name
 routes[name]=route[::-1]
json.dump(routes,open('dist/maseru/routes.json','w'))

# Preserve the four legacy overviews. Fetch each drive independently.
from pathlib import Path
out=Path('dist/maseru/routes')
out.mkdir(exist_ok=True)
dest={'maputsoe': (27.897956, -28.88687), 'hlotse': (28.04322, -28.87099), 'butha-buthe': (28.25025, -28.76711), 'mafeteng': (27.23883, -29.82245), 'mohales-hoek': (27.47701, -30.15163), 'mokhotlong': (29.065568, -29.288495), 'qachas-nek': (28.683, -30.117), 'katse': (28.50611, -29.33694), 'thaba': (27.6713, -29.3503), 'kome': (27.86672, -29.24394), 'afriski': (28.72806, -28.82278), 'sani': (29.292722, -29.588139)}
for name,point in dest.items():
 v=nearest(point,dist)
 assert math.dist(v,xy(*point))*.521<(500 if name=='thaba' else 100),name
 path=[v]
 while v!=start:v=prev[v];path.append(v)
 routes[name]=path[::-1]
for name,path in routes.items():
 assert all(b in G[a] for a,b in zip(path,path[1:]))
 (out/(name+'.json')).write_text(json.dumps(path,separators=(',',':')))
