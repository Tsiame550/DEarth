// Construct the full scene and exercise the controls with no GPU or browser.
import fs from 'node:fs'
import assert from 'node:assert/strict'
import * as T from './dist/vendor/three.js'
import {localTrees} from './dist/garden-trees.js'
import {pondRings,plinthRings,pavilionRings} from './dist/grounds.js'
import {avenueTrees,skyline,lawn} from './dist/square-data.js'
import buildings from './dist/kleber-data.js'
import {routes} from './dist/routes.js'
assert.equal(avenueTrees.length,274)
assert.equal(skyline.length,151)
assert.equal(buildings.length,25)
assert.equal(buildings.reduce((n,row)=>n+row[2].length,0),10)
assert.deepEqual(lawn.at(-1),lawn[0])
const [a,b]=routes[2201][1]
assert.equal(Math.round(Math.hypot(b[0]-a[0],b[1]-a[1])),188)
const page=fs.readFileSync('dist/index.html','utf8')
const buttons=[...page.matchAll(/data-(view|zoom)="([^"]+)"/g)].map(([,k,name])=>({dataset:{[k]:name},setAttribute(){}}))
const fn=()=>{}
const ctx=new Proxy({createRadialGradient:()=>({addColorStop:fn})},{get:(o,k)=>o[k]||fn})
const el=()=>({style:{},addEventListener:fn,getContext:()=>ctx})
let scene,cam
class Probe {
 domElement=el()
 shadowMap={}
 setSize(){}
 setPixelRatio(){}
 getContext(){return {isContextLost:()=>false}}
 render(s,c){scene=s;cam=c;scene.updateMatrixWorld();cam.updateMatrixWorld()}
}
const selectors={}
Object.assign(globalThis,{location:{hash:""},Probe,window:{addEventListener:fn},innerWidth:+process.env.WIDTH||390,innerHeight:+process.env.HEIGHT||740,devicePixelRatio:1,matchMedia:()=>({matches:false}),document:{body:{append:fn,classList:{remove:fn,add:fn}},createElement:el,querySelector:s=>selectors[s]??={setAttribute:fn},querySelectorAll:s=>buttons.filter(btn=>s.includes(Object.keys(btn.dataset)[0]))},requestAnimationFrame:fn,galleryOnly:fn})
const src=fs.readFileSync('dist/tower.js','utf8').replace('new T.WebGLRenderer','new Probe').replaceAll(/from ['"]\.\//g,match=>match.slice(0,-2)+'file://'+process.cwd()+'/dist/')
await import('data:text/javascript;base64,'+Buffer.from(src).toString('base64'))
assert(cam.isPerspectiveCamera)
assert.equal(selectors.h1.textContent,'Eiffel Tower')
for(const p of [[2.65,1.4,-142.6],[4.54,1.4,-143.15],[3,.85,-127],[0,57,0]]){
 const ndc=new T.Vector3(...p).project(cam)
 assert(Math.abs(ndc.x)<.92&&Math.abs(ndc.y)<.88&&Math.abs(ndc.z)<1)
}
buttons.find(b=>b.dataset.view==='arc').onclick()
assert.equal(selectors.h1.textContent,'Arc de Triomphe')
for(const point of [[1291.8,50,-1144.6],[1291.8,0,-1144.6],[1263,0,-1150],[1320,0,-1139]]){
 const pos=new T.Vector3(...point).project(cam)
 assert(Math.abs(pos.x)<1&&Math.abs(pos.y)<1&&Math.abs(pos.z)<1)
}
buttons.find(b=>b.dataset.view==='square').onclick()
for(const [x,z] of [[17.5,-735.7],[-16,-729],[50,-727],[15,-789]]){
 const pos=new T.Vector3(x,0,z).project(cam)
 assert(Math.abs(pos.x)<1&&Math.abs(pos.y)<1&&Math.abs(pos.z)<1)
}
buttons.find(b=>b.dataset.view==='grounds').onclick()
assert(cam.isOrthographicCamera)
for(const p of pondRings.flat()){
 const ndc=new T.Vector3(p[0],.16,p[1]).project(cam)
 assert(Math.abs(ndc.x)<.97&&Math.abs(ndc.y)<.9)
}
const north=new T.Vector3(.733,0,-.68).project(cam)
assert(north.y>0&&Math.abs(north.x)<.00001)
for(const btn of buttons){
 btn.onclick()
 assert(cam.projectionMatrix.elements.every(Number.isFinite))
 assert(cam.position.toArray().every(Number.isFinite))
}
assert.equal(buttons.length,26)
assert.equal(plinthRings.length,4)
assert.equal(localTrees.length,576)
console.log(pondRings.length,'ponds',pavilionRings.length,'pavilion parts',scene.children.length,'objects')
for(const mesh of scene.children){
 if(!mesh.geometry)continue
 for(const a of Object.values(mesh.geometry.attributes))assert(a.array.every(Number.isFinite))
 if(mesh.isInstancedMesh)assert(mesh.instanceMatrix.array.every(Number.isFinite))
}
if(process.argv[2])await import(process.argv[2]).then(m=>m.renderData(scene))
buttons.find(b=>b.dataset.view==='kleber').onclick()
selectors['#gallery'].onclick()
assert(selectors['#v8'].checked)
selectors['#resume'].onclick()
for(const [,file] of page.matchAll(/(?:src|href)="([^"]+)"/g)){
 if(!file.includes('://'))assert(fs.existsSync('dist/'+file.split('#')[0]),file)
}
const {distance,position}=await import('./dist/avenue.js')
const {rays,planting,islet,cityBlocks}=await import('./dist/etoile-data.js')
assert.equal(rays.length,12)
assert.equal(planting.length,677)
assert.equal(cityBlocks.filter(b=>b[3]).length,131)
assert(Math.abs(distance-1210)<2)
for(let m=0;m<distance;m+=1){
 const [pos,target]=position(m)
 assert(pos.every(Number.isFinite)&&target.every(Number.isFinite))
 assert(target[0]>pos[0])
 assert(Math.hypot(...position(m+1)[0].map((x,i)=>x-pos[i]))<1.01)
}
const {arch,angle,centre}=await import('./dist/arch.js')
const study=new T.Scene()
const vector=(...a)=>new T.Vector3(...a)
arch({scene:study,v:vector,box:(p,w,h,d,c,q)=>{
 const mesh=new T.Mesh(new T.BoxGeometry(w,h,d))
 mesh.position.copy(p)
 mesh.quaternion.copy(q)
 study.add(mesh)
}})
study.updateMatrixWorld()
function blocked(x,y,z,dir){
 const local=vector(x,y,z).applyAxisAngle(vector(0,1,0),angle)
 const start=local.add(vector(centre[0],0,centre[1]))
 const ray=new T.Raycaster(start,dir.applyAxisAngle(vector(0,1,0),angle),0,100)
 return ray.intersectObjects(study.children).length>0
}
assert(!blocked(0,20,40,vector(0,0,-1)))
assert(!blocked(-40,14,0,vector(1,0,0)))
assert(blocked(-40,18,8,vector(1,0,0)))
assert(blocked(0,32,40,vector(0,0,-1)))
console.log('Tested both arch axes, 12 avenues and',distance.toFixed(1),'m along Kléber')
globalThis.requestAnimationFrame=cb=>cb()
buttons.find(b=>b.dataset.view==='approach').onclick()
assert.equal(selectors['#travel'].hidden,false)
for(const m of [0,188,450,751,1019,1210]){
 selectors['#distance'].value=m
 selectors['#distance'].oninput()
 assert(cam.position.distanceTo(vector(...position(m)[0]))<.0001)
 assert.equal(selectors['#metres'].textContent,m+' m')
}
buttons.find(b=>b.dataset.view==='arc').onclick()
assert.equal(selectors['#travel'].hidden,true)
assert.equal(selectors['#map'].href,'globe.html#arc')
assert.equal(page,fs.readFileSync('dist/tower.html','utf8'))

// Test full occlusion pass ordering without a graphics driver and check that
// each animation family actually changes geometry as the clock advances.
const {cityLife,streetView}=await import('./dist/life-view.js')
buttons.find(b=>b.dataset.view==='life').onclick()
assert.equal(selectors.h1.textContent,'Street life')
assert(cam.position.distanceTo(vector(...streetView[1]))<.001)
selectors['#motion'].onclick()
assert.equal(selectors['#motion'].textContent,'▶')
selectors['#motion'].onclick()
assert.equal(selectors['#motion'].textContent,'Ⅱ')
selectors['#gallery'].onclick()
assert(selectors['#v11'].checked)
selectors['#resume'].onclick()
let passes=[],actors
const testRenderer={
 capabilities:{isWebGL2:true},autoClear:true,
 getDrawingBufferSize:p=>p.set(innerWidth,innerHeight),setRenderTarget(t){this.target=t},
 render(s,c){
  if(s===scene){
   assert(this.target.depthTexture)
   passes.push('city')
  }else if(c===cam){
   assert(!this.target&&!this.autoClear)
   actors=s
   passes.push('actors')
  }else{
   assert(!this.target&&this.autoClear)
   passes.push('copy')
  }
 }
}
const city=cityLife(testRenderer,scene,innerWidth<760)
city.render(cam,0,true)
function snapshot(){
 return ['hull','oval','rod','face'].map(name=>{
  const mesh=actors.getObjectByName(name)
  assert(mesh.count>0)
  return mesh.instanceMatrix.array.slice(0,mesh.count*16)
 })
}
const start=snapshot()
city.render(cam,1,false)
assert.deepEqual(passes,['city','copy','actors','copy','actors'])
snapshot().forEach((array,i)=>assert.notDeepEqual(array,start[i]))
for(const btn of buttons.filter(b=>b.dataset.view)){
 btn.onclick()
 for(const time of [0,1.25,14.2,155.6]){
  city.render(cam,time,true)
  for(const mesh of actors.children.filter(m=>m.isInstancedMesh)){
   assert(mesh.count<mesh.instanceMatrix.count,mesh.name)
   assert(mesh.instanceMatrix.array.subarray(0,mesh.count*16).every(Number.isFinite))
  }
 }
}
console.log('Checked animation controls, instance buffers and render passes at',innerWidth,innerHeight)

// Verify that the main district views share moving people and cars.
for(const id of ['city','arc','square','approach','champs']){
 buttons.find(b=>b.dataset.view===id).onclick()
 city.render(cam,0,true)
 const transforms=(key)=>{
  const mesh=actors.getObjectByName(key)
  assert(mesh.count>0,id+' needs '+key)
  return mesh.instanceMatrix.array.slice(0,mesh.count*16)
 }
 const people=transforms('coat'),cars=transforms('hull')
 city.render(cam,2,false)
 assert.notDeepEqual(transforms('coat'),people)
 assert.notDeepEqual(transforms('hull'),cars)
}
const {traffic}=await import('./dist/traffic.js')
function quayPositions(time){
 const positions=[]
 traffic({base:(x,y,z)=>positions.push([x,z]),part:fn,limb:fn},time,(x,y,z)=>x<300&&z> -135&&z< -108?150:0)
 assert.equal(positions.length,32)
 return positions
}
assert.notDeepEqual(quayPositions(20),quayPositions(21))
const stopped=quayPositions(33)
for(const [x,z] of stopped){
 assert(Math.abs(x-26)>5&&Math.abs(x+20.4)>5)
}
for(const t of [34,43,54,56.8])assert.deepEqual(quayPositions(t),stopped)
assert.notDeepEqual(quayPositions(60),stopped)
const {localToMap}=await import('./dist/map-life.js')
const origin={x:.50637,y:.344},unit=1/(40030173*Math.cos(48.85826*Math.PI/180))
const transform=localToMap({...origin,z:0,meterInMercatorCoordinateUnits:()=>unit})
const arcCoord=vector(centre[0],0,centre[1]).applyMatrix4(transform)
assert(Math.abs((arcCoord.x-origin.x)/unit-37)<5)
assert(Math.abs((arcCoord.y-origin.y)/unit+1724)<5)
console.log('Checked animated districts, both crossings and geographic alignment')

const {prospect,end}=await import('./dist/champs.js')
buttons.find(b=>b.dataset.view==='champs').onclick()
for(const n of [0,120,230,365,470,end]){
 selectors['#distance'].value=n
 selectors['#distance'].oninput()
 assert(cam.position.distanceTo(vector(...prospect(n)[0]))<.001)
 assert.equal(selectors['#map'].href,'globe.html#champs')
 city.render(cam,3,true)
 assert(actors.getObjectByName('hull').count>0)
}
buttons.find(b=>b.dataset.view==='approach').onclick()
assert.equal(+selectors['#distance'].value,1210)
console.log('Verified Champs-Élysées travel and switching back to Kléber')

const {finish,tour}=await import('./dist/champs.js')
buttons.find(b=>b.dataset.view==='tour').onclick()
for(let m=0;m<=finish;m++){
 const [eye,target]=tour(m)
 assert([...eye,...target].every(Number.isFinite))
 assert(eye[1]>15&&vector(...eye).distanceTo(vector(...target))>75)
 if(m%400===0||m===finish){
  selectors['#distance'].value=m
  selectors['#distance'].oninput()
  assert(cam.position.distanceTo(vector(...eye))<.001)
 }
}
assert.equal(selectors['#map'].href,'globe.html#louvre')
console.log('Checked',finish,'metres from the Arc to the Louvre')
selectors['#glide'].onclick()
assert.equal(+selectors['#distance'].value,0)
assert.equal(selectors['#glide'].textContent,'Stop')
buttons.find(b=>b.dataset.view==='louvre').onclick()
assert.equal(selectors['#glide'].textContent,'Fly')
assert(selectors['#travel'].hidden)
const {fountains}=await import('./dist/fountains.js')
const water=fountains(new T.Scene(),innerWidth<760)
for(const [view,indices] of [['jets',[0]],['concorde',[1,2]]]){
 buttons.find(b=>b.dataset.view===view).onclick()
 cam.updateMatrixWorld()
 for(const i of indices){
  const {mesh}=water.groups[i]
  function drops(t){
   water.update(t,cam,innerHeight)
   assert(mesh.visible)
   const {attributes,drawRange}=mesh.geometry
   assert(drawRange.count>1000&&drawRange.count<=attributes.position.count)
   const data=attributes.position.array.slice(0,drawRange.count*3)
   assert(data.every(Number.isFinite))
   return data
  }
  const first=drops(0)
  assert.notDeepEqual(drops(.1),first)
  assert.deepEqual(drops(0),first)
 }
}
console.log('Verified moving and paused spray in all three basins')
