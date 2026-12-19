"""Pack mapped cover and bilinear Terrarium samples for interactive Lesotho overlooks."""
import math,json,struct,gzip,functools
from pathlib import Path
from PIL import Image,ImageDraw
base=Path('dist/maseru')
dest=base/'views'
dest.mkdir(exist_ok=True)
@functools.cache
def dem(i,j):
 path=base/f'dem{i}_{j}.gz'
 if path.exists():return struct.unpack('<65536H',gzip.open(path).read())
def sample(x,y):
 i,j=x//256,y//256
 if i in (2360,2361) and j in (2396,2397):
  return core[(y-2396*256)*512+x-2360*256]
 grid=dem(i,j)
 if grid:return grid[y%256*256+x%256]
def height(x,y):
 a,b=x/64-.5,y/64-.5;i,j=int(a),int(b);u,v=a-i,b-j
 pts=[sample(i,j),sample(i+1,j),sample(i,j+1),sample(i+1,j+1)]
 if not all(pts):return 0
 A,B,C,D=pts
 return round(4*((A*(1-u)+B*u)*(1-v)+(C*(1-u)+D*u)*v))
core=struct.unpack('<262144H',gzip.open(base/'relief.gz').read())
for id,X,Y,u,v,r in [('katse',9489,9589,1450,2593,1080),('mohale',9470,9595,2910,3897,1250),('sani',9525,9602,591,3147,1130),('thaba',9451,9590,736,720,1150),('afriski',9499,9562,1776,3514,565)]:
 n=384
 x=X*4096+u;y=Y*4096+v
 M=.597164/math.cosh(math.pi*(1-y/33554432))
 scale=r*2/n/M
 mask=Image.new('L',(n,n));draw=ImageDraw.Draw(mask)
 rows=[]
 for i in range(X-1,X+2):
  for j in range(Y-1,Y+2):
   path=base/f'{i}_{j}.gz'
   if not path.exists():continue
   for k,h,a,*_ in json.load(gzip.open(path))[0]:
    if k not in ['l','s','j','brook','w','b','hut']:continue
    points=[(round((i*4096+A-x)/scale+n/2),round((j*4096+B-y)/scale+n/2))for A,B in zip(a[::2],a[1::2])]
    rows.append((['l','brook','w','s','j','b','hut'].index(k),k,h,points))
 for _,k,h,points in sorted(rows,key=lambda a:a[0]):
  if k in ('s','j','brook'):draw.line(points,2 if k=='brook' else 3,max(1,round(h/(scale*M))))
  elif k=='w':draw.polygon(points,1)
  elif k=='l':
   if h in ('wood','farmland'):draw.polygon(points,4 if h=='wood' else 5)
  elif len(points)>=3:draw.polygon(points,6+min(32,h))
 elevations=[height(x+(i-96)*scale*2,y+(j-96)*scale*2) for j in range(193)for i in range(193)]
 print(id,elevations.count(0),elevations[len(elevations)//2]/4)
 (dest/(id+'.gz')).write_bytes(gzip.compress(struct.pack('<37249H',*elevations)+mask.tobytes(),mtime=0))
