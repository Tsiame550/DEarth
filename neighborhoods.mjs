// Run with @mapbox/vector-tile 2 and pbf 4 against the same raw tiles as extract.py.
import {VectorTile} from '@mapbox/vector-tile'
import Pbf from 'pbf'
import fs from 'node:fs'
const stats={},search=[],seen=new Set(),dir='dist/local'
fs.mkdirSync(dir,{recursive:true})
for(let x=8293;x<=8303;x++)for(let y=5633;y<=5639;y++){
 const raw=fs.readFileSync(process.argv[2]+'/paris_'+x+'_'+y+'.pbf')
 const layers=new VectorTile(new Pbf(raw)).layers
 const id=x>=8295&&x<=8299&&y>=5635&&y<=5637?''+(x-8295)+(y-5635):x+'_'+y
 const rows=[]
 for(const key of ['place','poi']){
 const layer=layers[key]
 if(!layer)continue
 for(let i=0;i<layer.length;i++){
 const f=layer.feature(i),p=f.properties,name=p.name||p.name_int||''
 let k=p.class
 if(key==='place'){
 if(!name||!['quarter','suburb','neighbourhood'].includes(k))continue
 k=/^\d+(er|e) Arrondissement$/i.test(name)?'district':'area'
 }else if(k==='entrance'&&p.subclass==='subway_entrance')k='metro'
 else if(k==='railway')k='station'
 else if(!['bus','hospital','school','park','university','shop','grocery','cafe','library','office','restaurant'].includes(k))continue
 if(!name&&!['metro','bus'].includes(k))continue
 const a=f.loadGeometry()[0][0]
 if(a.x<0||a.y<0||a.x>=4096||a.y>=4096)continue
 const X=a.x+4096*(x-8295),Y=a.y+4096*(y-5635)
 const uid=k+'|'+name+'|'+X+'|'+Y
 if(seen.has(uid))continue
 seen.add(uid);rows.push([k,name,X,Y]);stats[k]=(stats[k]||0)+1
 if(name&&!['shop','cafe','restaurant','grocery','office','metro','bus'].includes(k))search.push([k,name,X,Y])
 }}
 fs.writeFileSync(dir+'/'+id+'.json',JSON.stringify(rows))
}
search.sort((a,b)=>Number(b[0]==='district')-Number(a[0]==='district')||a[1].localeCompare(b[1],'fr',{numeric:true}))
fs.writeFileSync('dist/neighborhoods.json',JSON.stringify(search))
console.log(stats,search.length,search.filter(r=>r[0]==='district').map(r=>r[1]))
