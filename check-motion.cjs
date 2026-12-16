// Exercise the same lane and drawing functions used by the street camera.
const fs=require('node:fs'),assert=require('node:assert/strict')
const src=['walk','paris-art','eye'].map(n=>fs.readFileSync('dist/'+n+'.js','utf8')).join('\n;')
const {laneFor,pose,vehicle,walk}=eval(src.replace('return {start,drag,move,render,flow,indexRoads}','return {laneFor,pose,vehicle,walk:walker}')+';Eye')
for(const path of [[0,0,0,25,25,25,25,50],[0,0,10,0,10,0,20,3,35,15],[0,25,0,0,-25,0]]){
 for(const offset of [0,1.6,-4.2])for(const angle of [0,Math.PI/2,Math.PI,1.13]){
 const lane=laneFor(path,offset,1),s=Math.sin(angle),c=Math.cos(angle)
 const view=(x,y)=>[x*c+y*s,x*s-y*c]
 let prev=pose(lane,0,view)
 for(let d=.04;d<lane.length;d+=.04){
 const next=pose(lane,d,view)
 const u=next.p[0]-prev.p[0],v=next.p[1]-prev.p[1],step=Math.hypot(u,v)
 assert(step<=.040001)
 assert((next.dx*u+next.dz*v)/step>.97,'Heading must follow motion through turns')
 prev=next
 }
 }}
const colors=(dx,dz)=>{
 let out=[]
 vehicle(null,([x,z],height)=>[x/z,height/z],(points,col)=>out.push(col),[0,10],dx,dz,0,0,false)
 return out
}
assert(colors(0,1).includes('#bf171b'))
assert(colors(0,-1).includes('#f6ffff'))
for(const dir of [1,-1])assert(colors(dir,0).includes('#9aa2a6'))
// Record draw order for a dark-haired pedestrian and compare hair against skin.
function layers(dz){
 let fills=[]
 const g=new Proxy({createLinearGradient(){return {addColorStop(t,c){if(t===0)this.base=c}}},fill(){fills.push(this.fillStyle.base||this.fillStyle)}},{get:(o,k)=>o[k]??(()=>{})})
 walk(g,0,0,80,0,.5,0,dz)
 return fills
}
const away=layers(1),toward=layers(-1)
assert(away.indexOf('#251b16')>away.indexOf('#b87550'))
assert(toward.indexOf('#251b16')<toward.lastIndexOf('#b87550'))
console.log('Passed lane continuity, travel direction, vehicle faces, and pedestrian depth ordering')
