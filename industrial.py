"""Mark large outlines contained in mapped industrial land in the Thetsane area."""
import json,gzip,sys
from pathlib import Path
from shapely import Polygon,union_all
from shapely.geometry import shape
import mapbox_vector_tile
count=0
for name in ['9441_9589','9441_9590','9442_9589','9442_9590']:
    vector=Path(sys.argv[1])/(name+'.pbf')
    raw=mapbox_vector_tile.decode(vector.read_bytes(),default_options={'y_coord_down':True})
    land=union_all([shape(f['geometry']).buffer(0) for f in raw['landuse']['features'] if f['properties'].get('class')=='industrial'])
    path=Path('dist/maseru')/(name+'.gz')
    obj=json.load(gzip.open(path))
    if len(obj)==2: obj.append({})
    changed=False
    for i,(kind,h,a,*_) in enumerate(obj[0]):
        if kind!='b' or str(i) in obj[2]:continue
        p=Polygon(list(zip(a[::2],a[1::2]))).buffer(0)
        if p.area<2400 or not land.contains(p):continue
        obj[2][str(i)]=['industrial','']
        count+=1
        changed=True
    if changed:path.write_bytes(gzip.compress(json.dumps(obj,separators=(',',':'),ensure_ascii=False).encode(),6,mtime=0))
print(count)
