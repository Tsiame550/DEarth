const fs=require('node:fs'),assert=require('node:assert/strict')
const src=fs.readFileSync('dist/eye.js','utf8')
const {indexRoads,phase,plan,advance,flow}=eval(src.replace('return {start,drag,move,render,flow,indexRoads}','return {indexRoads,phase,plan,advance,flow}')+';Eye')
const a={k:'s',v:8,rings:[[0,50,50,50,100,50]],l:0,t:50}
const b={k:'s',v:8,rings:[[50,0,50,50,50,100]],l:50,t:0}
indexRoads([a,b])
const route=plan(a,1)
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
