const fs=require('node:fs'),assert=require('node:assert/strict')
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
