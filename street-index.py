import json,gzip,glob,collections
names={};counts=collections.Counter()
for file in sorted(glob.glob('dist/atlas/*.gz')):
 id=file.split('/')[-1][:-3]
 i,j=map(int,id.split('_') if '_' in id else id)
 if i>100:i-=8295;j-=5635
 for k,v,a,*rest in json.load(gzip.open(file)):
  counts[k]+=1
  if k=='n' and len(a)>names.get(v,[0])[0]:
   q=len(a)//4*2
   names[v]=[len(a),round((8295+i+a[q]/4096)/16384*360-180,6),round(1-(5635+j+a[q+1]/4096)/16384,9)]
print(counts,len(names))
import math
out=[[n,x,round(math.degrees(math.atan(math.sinh(math.pi*(2*y-1)))),6)] for n,(_,x,y) in names.items()]
open('dist/streets.json','w').write(json.dumps(sorted(out),ensure_ascii=False,separators=(',',':')))
