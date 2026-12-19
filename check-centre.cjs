// Test the production detail cache through real landmark switches and camera changes.
const fs=require('node:fs'),assert=require('node:assert/strict')
const {ParisSites,GreaterMaseru}=eval(fs.readFileSync('dist/paris-art.js','utf8')+';({ParisSites,GreaterMaseru})')
const sites=ParisSites.sites.filter(site=>GreaterMaseru[site.id]&&site.id!=='sekhametsi')
const g={beginPath(){},lineTo(x,y){assert(Number.isFinite(x+y))},closePath(){},fill(){},stroke(){},save(){},restore(){},transform(){},fillRect(){},fillText(){}}
let calls=0
function paint(site,key){
 site.x=site.y=0
 const before=calls
 ParisSites.draw(g,site,1,(x,y,z)=>{calls++;return [195+x*3,400-z*3,y+140]},1,(x,y)=>140+y,false,{key,w:390,h:760})
 return calls-before
}
const bank=sites.find(s=>s.id==='central-bank')
const first=paint(bank,'street'),second=paint(bank,'street')
assert(first>1000&&second<first/10)
assert.equal(paint(bank,'turn'),first)
for(const s of sites)paint(s,s.id)
assert(sites.filter(s=>s.mesh).length<=10)
assert.equal(paint(bank,'street'),first)
console.log('Central Bank projection calls',first,'then',second,'for unchanged camera. Eviction and rotation passed.')
