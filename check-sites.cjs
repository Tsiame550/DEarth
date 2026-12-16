const fs=require('node:fs'),assert=require('node:assert/strict')
const specs=eval(fs.readFileSync('dist/paris-art.js','utf8')+';GreaterMaseru')
const sites=eval(fs.readFileSync('dist/paris-art.js','utf8')+';ParisSites')
const group={b:[]}
sites.prepare((x,y)=>[x*10000,y*10000],group,23400,488600,.393,2000,2000)
assert.equal(group.sites.length,4)
for(const site of group.sites){
 let count=0
 const g={beginPath(){},lineTo(u,v){assert(Number.isFinite(u+v))},closePath(){},fill(){count++},stroke(){}}
 const [cx,cy]=sites.local(site,site.offset,site.d,.393)
 sites.draw(g,site,.393,(x,y,h)=>{
 const z=((cx-x)*-site.s+(cy-y)*site.c)*.393
 assert(z>0)
 return [((x-cx)*site.c+(y-cy)*site.s)*.393/z,(h-1.68)/z,z]
 },1)
 assert(count>150)
 console.log(site.id,count,'faces')
}
// Use the actual Maseru tile bounds to catch duplicate generic blocks.
const project=(lon,lat)=>[((lon+180)/360*16384-8295)*4096,((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*8192-5635)*4096]
for(const site of sites.sites.filter(s=>s.maseruName)){
 const [x,y]=project(site.lon,site.lat),M=.521
 const i=Math.floor(x/4096),j=Math.floor(y/4096)
 const [data]=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync('dist/maseru/'+(i+8295)+'_'+(j+5635)+'.gz')))
 const b=data.filter(a=>a[0]==='b').map(([,h,...rings])=>{
 rings=rings.map(r=>r.map((v,k)=>v+4096*(k%2?j:i)))
 const X=rings.flat().filter((_,n)=>n%2===0),Y=rings.flat().filter((_,n)=>n%2)
 return {rings,l:Math.min(...X),r:Math.max(...X),t:Math.min(...Y),b:Math.max(...Y)}
 })
 const scene={b}
 sites.prepare(project,scene,x,y,M,200,200)
 assert(scene.sites.includes(site))
 const expected=scene.sites.reduce((n,o)=>n+(specs[o.id]?.keys.length??(o.id==='limkokwing-mp'?7:o.id==='setsoto'?4:1)),0)
 assert.equal(b.length-scene.b.length,expected,site.id)
 let count=0
 const g={beginPath(){},lineTo(u,v){assert(Number.isFinite(u+v))},closePath(){},fill(){count++},stroke(){}}
 sites.draw(g,site,M,(u,v,h)=>[u,v-h,-v],1)
 assert(count>200)
 console.log(site.id,count,'faces')
}
