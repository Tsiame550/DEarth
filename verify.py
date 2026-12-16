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
