const assert=require('node:assert/strict'),fs=require('node:fs'),zlib=require('node:zlib')
const {ray,height,project}=eval(fs.readFileSync('dist/city.js','utf8').replace('return {render,inMaseru,prefetch', 'return {ray:terrainRay,project,height:(grid,x,y)=>{dem=grid;return elevation(x,y)},render,inMaseru,prefetch')+';LivingCity')
const flat=[0,0,0]
for(const sample of [()=>1500,d=>1500-d*.03,()=>null,d=>d<900?1500:d<1200?null:2500,d=>d===507?2500:1500]){
 assert.deepEqual(ray(sample,1500),flat)
}
const rising=ray(d=>1500+.02*d,1500)
assert(rising.every(x=>x>0&&x<=.02))
const grid=new Uint16Array(zlib.gunzipSync(fs.readFileSync('dist/maseru/relief.gz')).buffer)
for(const [x,y] of [[27.4736631,-29.3331758],[27.5363088,-29.3690486]]){
 const z=height(grid,...project(x,y))
 assert(z>1200&&z<2000)
 console.log(x,y,Math.round(z),'m')
}
console.log('Flat ground, downhill, absent samples, coverage gaps, spikes and measured gradient passed')
