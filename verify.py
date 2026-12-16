import gzip,json,pathlib
root=pathlib.Path('dist')
for item in ['index.html','tower.html','paris-live.js','quick.html','districts.html']:
 assert (root/item).stat().st_size>0
for i in range(5):
 for j in range(3):
  assert json.load(gzip.open(root/f'atlas/{i}{j}.gz'))
print('Verified 15 tiles and viewer files')
