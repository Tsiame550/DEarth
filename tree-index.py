"""Generate tree tiles from the Les arbres JSON export. Source and licence in dist/sources.txt."""
import math,json,sys,collections,pathlib
tiles=collections.defaultdict(list)
for a in json.load(open(sys.argv[1])):
 p=a.get('geo_point_2d')
 if not p:continue
 x=(p['lon']+180)/360*16384;y=(1-math.asinh(math.tan(math.radians(p['lat'])))/math.pi)*8192
 i,j=int(x)-8295,int(y)-5635
 if not(-2<=i<=8 and -2<=j<=4):continue
 key=f'{i}{j}' if 0<=i<5 and 0<=j<3 else f'{i+8295}_{j+5635}'
 tiles[key].append([round((x%1)*4096),round((y%1)*4096),a['hauteurenm'] or 0,a['circonferenceencm'] or 0,int(a['genre'] in ['Pinus','Cedrus','Picea','Abies'])])
d=pathlib.Path('dist/canopy');d.mkdir(exist_ok=True)
for key in pathlib.Path('dist/atlas').glob('*.gz'):
 (d/(key.stem+'.json')).write_text(json.dumps(tiles[key.stem],separators=(',',':')))
print(sum(map(len,tiles.values())))
