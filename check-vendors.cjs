const fs=require('fs'),assert=require('node:assert/strict')
const market=eval(fs.readFileSync('dist/paris-art.js','utf8')+';StreetMarkets')
const [tile]=JSON.parse(require('node:zlib').gunzipSync(fs.readFileSync('dist/maseru/9443_9588.gz')))
assert.equal(market.stalls.length,69)
assert.equal(market.places.length,3)
assert.equal(market.near(0,0,2000,2000).length,0)
for(const f of market.stalls){
 const x=f.x-(9443-8295)*4096,y=f.y-(9588-5635)*4096
 assert(market.near(f.x,f.y,3,3).includes(f))
 for(const other of market.stalls)if(f!==other)assert(Math.hypot(f.x-other.x,f.y-other.y)*.521>2.5)
 for(const [k,w,r] of tile){
 if(!['s','j','b','w'].includes(k))continue
 let inside=false
 for(let i=2;i<r.length;i+=2){
 const u=r[i-2],v=r[i-1],dx=r[i]-u,dy=r[i+1]-v
 if((v>y)!==(r[i+1]>y)&&x<u+dx*(y-v)/dy)inside=!inside
 const t=Math.min(1,Math.max(0,((x-u)*dx+(y-v)*dy)/(dx*dx+dy*dy||1)))
 const gap=Math.hypot(x-u-t*dx,y-v-t*dy)*.521
 assert(gap>1.25+(['s','j'].includes(k)?w/2:0))
 }
 if(k==='b'||k==='w')assert(!inside)
 }
}
console.log('69 stalls clear of each other, mapped buildings, water and modelled road widths')
