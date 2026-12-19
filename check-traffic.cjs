const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync('dist/eye.js','utf8')
const {indexRoads,phase,plan,advance,flow,position}=eval(src.replace('return {start,drag,move,render,flow,indexRoads,follow}','return {indexRoads,phase,plan,advance,flow,position}')+';Eye')
const a={k:'s',v:8,rings:[[0,50,50,50,100,50]],l:0,t:50}
const b={k:'s',v:8,rings:[[50,0,50,50,50,100]],l:50,t:0}
indexRoads([a,b])
const route=plan(a,1)
assert(plan({...a,left:true},1).lane.samples[0].y < 50)
assert.equal(route.stops.length,1)
assert.equal(plan(b,1).stops[0].stamp,route.stops[0].stamp)
for(let t=0;t<44;t+=.1){
 const x=phase(t,0),y=phase(t,1)
 assert(!(x.go&&y.go))
 if(x.walk)assert(!x.go&&!y.go)
}
route.stops[0].stamp=0
const car={d:20,id:0,v:3}
route.cars=[car]
for(let i=160;i<440;i++)advance(route,i/10,new Map())
assert.equal(car.d,40)
assert.equal(car.v,0)
for(let i=440;i<490;i++)advance(route,i/10,new Map())
assert(car.d>50)
const groups={s:[a],j:[]}
a.plan=route
const at=t=>flow(groups,1,t).people[0].p
assert.deepEqual(at(43.99),at(44))
assert.deepEqual(at(87.99),at(88))
const pos=flow(groups,1,88).cars[0].p
advance(route,88.2,new Map([[Math.floor(pos[0]/12)+','+Math.floor(pos[1]/12),[{p:[pos[0]+3,pos[1]]}]]]))
assert.equal(car.v,0)
console.log('Crossing, stopping, yielding and restart passed')
const east={k:'s',v:10,l:0,t:0,rings:[[0,0,100,0]]}
const south={k:'s',v:10,l:100,t:0,rings:[[100,0,100,110]]}
indexRoads([east,south])
const turn=plan(east,1)
assert(turn.length>190)
assert(position(turn,{d:50,id:1}).p[1]>3.4)
assert(position(turn,{d:3,id:1}).p[1]<1.7)
let prior
for(let d=1;d<turn.length-1;d+=.1){
 const at=position(turn,{d,id:1})
 if(prior){
 const dx=at.p[0]-prior.p[0],dy=at.p[1]-prior.p[1]
 assert(dx*at.dx+dy*at.dz>0,'Forward heading through connected roads')
 assert(Math.hypot(dx,dy)<.14,'No jump while turning')
 }
 prior=at
}
assert(prior.dz>.99)
console.log('Connected turn and gradual lane change passed')

const ringRoad={k:'s',left:true,v:8,l:0,t:0,r:60,b:60,rings:[[0,30,9,51,30,60,51,51,60,30,51,9,30,0,9,9,0,30]]}
indexRoads([ringRoad])
assert(ringRoad.circle)
assert.equal(ringRoad.rings[0][3],9)
const maseruPlan=plan({k:'s',left:true,v:10,l:0,t:0,rings:[[0,0,450,0]]},.521)
assert(maseruPlan.cars.some(car=>car.kind==='minibus'))

// A passing car stays on the inner side of a left-hand road while
// a minibus pulls up at the curb, waits and then rejoins the flow.
const road=plan({k:'s',left:true,v:10,l:0,t:0,rings:[[0,0,300,0]]},1)
const taxi={d:142,v:4,id:4,kind:'minibus'},driver={d:125,v:6,id:2,kind:'car'}
road.cars=[taxi,driver]
let stopped=0,passed=false
for(let i=0;i<=100;i++){
 const obstacles=new Map()
 for(const car of road.cars){
 const {p}=position(road,car),key=Math.floor(p[0]/12)+','+Math.floor(p[1]/12)
 if(!obstacles.has(key))obstacles.set(key,[])
 obstacles.get(key).push({p,car})
 }
 advance(road,i/10,obstacles)
 if(taxi.v===0&&Math.abs(taxi.d-150)<.1)stopped++
 if(Math.abs(driver.d-taxi.d)<4.6)assert(Math.abs(position(road,driver).p[1]-position(road,taxi).p[1])>2)
 if(driver.d>taxi.d)passed=true
}
assert(stopped>=37&&taxi.d>152&&passed)
console.log('Minibus stop, passing clearance and departure passed')
// Left-hand minibus pickup along the correct side of a mapped road.
{
 const road={k:'s',v:8,left:true,rings:[[0,0,200,0]],l:0,r:200,t:0,b:0}
 indexRoads([road,{k:'poi',type:'bus',l:74,t:-5}])
 const local=plan(road,1)
 assert.equal(local.pickup,74)
 assert(local.cars.some(c=>c.kind==='minibus'))
 assert.equal(plan({...road,pickups:[{l:74,t:5}]},1).pickup,null)
}
