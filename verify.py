import gzip,json,pathlib
root=pathlib.Path('dist')
for item in ['index.html','tower.html','paris-live.js','quick.html','districts.html','eye.js','paris-art.js','walk.js','earth.js','vendor/world-tiles.js']:
 assert (root/item).stat().st_size>0
tiles=list((root/'atlas').glob('*.gz'))
assert len(tiles)==77
for tile in tiles:assert json.load(gzip.open(tile))
assert len(json.load(open(root/'streets.json')))>10000
assert (root/'city.js').is_file()
print('Verified 77 map tiles, street index and viewer files')

assert sum(len(json.load(open(root/'canopy'/(p.stem+'.json')))) for p in tiles)==207461
print('Verified matching Paris tree data')
local=list((root/'local').glob('*.json'))
assert {p.stem for p in local}=={p.stem for p in tiles}
total=0
for file in local:
    key=file.stem
    i,j=map(int,key.split('_') if '_' in key else key)
    if '_' in key:i-=8295;j-=5635
    for k,name,x,y in json.load(file.open()):
        assert x//4096==i and y//4096==j
        total+=1
routes=json.load((root/'corridors.json').open())
assert len(json.load((root/'neighborhoods.json').open()))>5000
assert sum(line[0]=='bus' for line in routes)==7
print('Verified',total,'local records and',len(routes),'surface corridors')
