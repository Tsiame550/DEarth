const fs=require('node:fs'),assert=require('node:assert/strict'),zlib=require('node:zlib')
const src=fs.readFileSync('dist/eye.js','utf8')
const {through,indexRoads,plan,routine}=eval(src.replace('return {start,drag,move,render,flow,indexRoads,follow}','return {through,indexRoads,plan,routine}')+';Eye')
const points=require('./dist/neighborhoods.json'),lines=require('./dist/corridors.json')
const districts=points.filter(p=>p[0]==='district')
assert.deepEqual(districts.map(p=>parseInt(p[1])),Array.from({length:20},(_,i)=>i+1))
for(const [,name,x,y] of districts){
 const i=Math.floor(x/4096),j=Math.floor(y/4096)
 const id=i>=0&&i<5&&j>=0&&j<3?''+i+j:(8295+i)+'_'+(5635+j)
 assert(require('./dist/local/'+id+'.json').some(a=>a[1]===name))
 assert(fs.existsSync('dist/atlas/'+id+'.gz'))
}
const rows=JSON.parse(zlib.gunzipSync(fs.readFileSync('dist/atlas/10.gz')))
const tile=rows.filter(([k,v])=>k==='s'&&v>=6).map(([k,v,...rings])=>{
 const a=rings[0],xs=[],ys=[]
 for(let i=0;i<a.length;i+=2){a[i]+=4096;xs.push(a[i]);ys.push(a[i+1])}
 return {k,v,rings,l:Math.min(...xs),r:Math.max(...xs),t:Math.min(...ys),b:Math.max(...ys)}
})
indexRoads(tile)
const circle=tile.find(f=>f.circle)
assert(circle)
const route=plan(circle,.393)
assert(route.length>410&&route.length<470)
assert.equal(route.stops.length,0)
assert.equal(route.cars.length,15)
const scene={x:0,y:0,rx:50000,ry:50000,lines}
for(const [index,line] of lines.entries()){
 line.index=index
 assert(line[1].length>=4)
 if(line[0]==='bus'){
 assert(new Set(line[1].map(x=>Math.floor(x/4096))).size>2)
 assert(line[2].length>=10)
 }
}
const cars=through(scene,.393,75)
assert(cars.some(c=>c.kind==='train'))
assert(cars.some(c=>c.kind==='bus'))
assert(cars.every(c=>Math.abs(Math.hypot(c.dx,c.dz)-1)<.001))
const line=lines[0]
const paused=through({...scene,lines:[line]},.393,line.track.stops[0].t+1)
assert.equal(paused.find(c=>c.id===0).v,0)
const activities=h=>Array.from({length:100},(_,i)=>routine(h,i,'street'))
assert(activities(8).includes('commute')&&activities(12).includes('shop')&&activities(15).includes('work'))
assert(activities(1).filter(a=>a==='home').length>75)
console.log('20 districts, Arc loop, transit paths, bus dwell times and activity schedules passed')
const {localVisits}=eval(src.replace('return {start,drag,move,render,flow,indexRoads,follow}','return {localVisits}')+';Eye')
const shop={type:'shop',l:52,t:8},road={v:6,l:0,t:0,b:0,r:100,rings:[[0,0,100,0]]}
const visits=[]
for(let time=0;time<96;time++)localVisits({poi:[shop],s:[road]},1,time,13,(p,x,y,id,v,action)=>visits.push({p,x,y,v,action}))
assert(visits.some(o=>o.v===0&&o.action==='shop'&&Math.abs(o.p[0]-52)<.01))
assert(visits.some(o=>o.v>0&&o.p[0]>60))
assert(visits.every(o=>o.p[1]>=3))
console.log('Pavement approach, shop stop and departure passed')
