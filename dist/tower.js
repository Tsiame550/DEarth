import {landmarks} from './axis.js'
import {walls as wallsEast} from './axis-data.js'
import {champsBuildings} from './champs-data.js'
import {prospect,end,tour,finish} from './champs.js'
import * as T from './vendor/three.js'
import {OrbitControls} from './vendor/OrbitControls.js'
const scene=new T.Scene()
const perspective=new T.PerspectiveCamera(40,1,.7,4500)
const plan=new T.OrthographicCamera(-1,1,1,-1,.5,4500)
let camera=plan
const mobile=innerWidth<760 || matchMedia("(pointer:coarse)").matches
import {software} from './software.js'
function startRenderer(){
 if(location.search?.includes('lite=1'))return software()
 try{return new T.WebGLRenderer({antialias:!mobile})}
 catch{return software()}
}
const renderer=startRenderer()
document.body.append(renderer.domElement)
renderer.setPixelRatio(Math.min(devicePixelRatio,mobile?1:2))
renderer.shadowMap.enabled=!mobile
renderer.shadowMap.type=T.PCFShadowMap
const v=(...p)=>new T.Vector3(...p)
const sun=new T.DirectionalLight(0xffeed5,2.65)
sun.position.set(220,510,180)
sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-215,right:215,top:235,bottom:-210,far:1060})
const resolution=mobile?1024:2048
sun.shadow.mapSize.set(resolution,resolution)
sun.shadow.bias=-.00013
sun.shadow.normalBias=.1
scene.add(sun,new T.HemisphereLight(0xeff6ff,0xe7c7a7,1.53))
scene.fog=new T.FogExp2(0xffedd5,.00039)
const sky=new T.Mesh(new T.SphereGeometry(3500,48,32),new T.ShaderMaterial({
 side:T.BackSide,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 d;void main(){gl_FragColor=vec4(mix(vec3(1.,.916,.802),vec3(.265,.57,.83),smoothstep(-.05,.52,normalize(d).y)),1.);}' }))
scene.add(sky)
const dummy=new T.Object3D(),groups=new Map(),up=v(0,1,0)
function box(p,w,h,d,color=0x77503b,q){
 dummy.position.copy(p)
 dummy.scale.set(w,h,d)
 dummy.quaternion.identity()
 if(q)dummy.quaternion.copy(q)
 dummy.updateMatrix()
 if(!groups.has(color))groups.set(color,[])
 groups.get(color).push(dummy.matrix.clone())
}
function beam(a,b,w,c){
 const delta=b.clone().sub(a)
 box(a.clone().lerp(b,.5),w,delta.length()+w*.25,w,c,new T.Quaternion().setFromUnitVectors(up,delta.normalize()))
}
const signs=[-1,1],dark=0x493126
// Height, leg centre offset, leg width and number of lattice bays
const profile=[[0,50,25,5],[57.63,28,15,6],[115.73,14,10,6],[170,7,6.8,7],[228,4,4,7],[276,3.2,4,0]]
for(const x of signs)for(const z of signs){

 for(let i=0;i<profile.length-1;i++){
  const [y,r,w,n]=profile[i], [Y,R,W]=profile[i+1]
  function ring(t){
   const a=r+(R-r)*t,b=(w+(W-w)*t)/2
   return [[-1,-1],[1,-1],[1,1],[-1,1]].map(([u,s])=>v(x*a+u*b,y+(Y-y)*t,z*a+s*b).applyAxisAngle(up,-.023))
  }
  for(let j=0;j<n;j++){
   const a=ring(j/n),b=ring((j+1)/n),k=w/22
   for(let m=0;m<4;m++){
    const l=(m+1)%4
    beam(a[m],b[m],k+.26)
    beam(a[m],a[l],k*.55+.12,dark)
    beam(a[m],b[l],k*.37+.1)
    beam(a[l],b[m],k*.37+.1)
    if(i<2){
     const mid=a[m].clone().lerp(b[m],.5)
     beam(mid,a[l].clone().lerp(b[l],.5),.24)
     beam(a[m].clone().lerp(a[l],.5),b[m].clone().lerp(b[l],.5),.29)
    }
   }
  }
 }
}
for(const s of signs)for(const swap of [true,false]){
 const point=(x,y)=>swap?v(x,y,s*(52-.32*y)):v(s*(52-.32*y),y,x)
 for(let i=-18;i<18;i++){
  const arch=j=>point(j*2,49-27*(j/18)**2)
  beam(arch(i),arch(i+1),1.25)
  const inner=j=>arch(j).add(v(0,-1.55,0))
  beam(inner(i),inner(i+1),.55,dark)
  beam(inner(i),arch(i+1),.2)
  beam(inner(i+1),arch(i),.2)
  beam(arch(i),point(i*2,55),.38)
  beam(arch(i),point((i+1)*2,55),.25)
 }
}
for(const [y,w] of [[57.63,71],[115.73,40],[276,18]]){
 // Ring decks leave the lower observation platform open through its centre.
 const gap=y<60?30:0
 const span=(w-gap)/2
 for(const side of signs){
  const c=(gap+span)*side/2
  box(v(0,y-2,c),w,4,span,dark)
  box(v(0,y,c),w+1,.8,span+.45,0xb5885c)
  if(gap){
   box(v(c,y-2,0),span,4,gap,dark)
   box(v(c,y,0),span+.45,.8,gap,0xb5885c)
   for(const axis of [0,1]){
    const at=(d,Y)=>axis?v(d,Y,side*gap/2):v(side*gap/2,Y,d)
    beam(at(-15,y+1.6),at(15,y+1.6),.13,0xc2b391)
    for(let j=-15;j<=15;j++)beam(at(j,y+.35),at(j,y+1.6),.08)
   }
  }
 }
 if(gap){
  for(const [x,z,w,d] of [[25,0,14,26],[-25,0,14,26],[0,-25,26,14]]){
   box(v(x,y+3.3,z),w,5.8,d,0x354449)
   box(v(x,y+6.25,z),w+.35,.55,d+.35,0x924533)
   for(let i=-6;i<=6;i++)box(v(x+(w>d?i*1.85:0),y+6.56,z+(w>d?0:i*1.85)),w>d?.09:w,.1,w>d?d:.09,0xcda582)
  }
 }else{
  box(v(0,y+1.8,0),w-3,3,w-3,0x37424a)
  box(v(0,y+3.5,0),w-2,.6,w-2)
 }
 for(const side of signs){
  for(const Y of [y-3.5,y-.3,y+1.6]){
   box(v(0,Y,side*w/2),w,.2,.25,0xbc9166)
   box(v(side*w/2,Y,0),.25,.2,w,0xbc9166)
  }
 }
 for(const s of signs)for(let i=-w/2+2;i<w/2;i+=2){
  box(v(i,y,s*(w/2-1)),.32,5,1)
  box(v(s*(w/2-1),y,i),1,5,.32)
 }
}
for(const [a,b,w] of [[280,288,12],[288,300,6],[300,316,2],[316,330,.85]])box(v(0,(a+b)/2,0),w,b-a,w)

let seed=42
const random=()=> (seed=seed*16807%2147483647)/2147483647
import {plant} from './garden-trees.js'
import {grounds} from './grounds.js'
import {forecourt} from './forecourt.js'
forecourt({scene,grain})
grounds({scene,box,v,random})
plant({scene,random,grain,mobile})
import blocks from './blocks.js'
import {arch} from './arch.js'
import {district} from './etoile.js'
import {cityBlocks} from './etoile-data.js'
arch({scene,box,v})
landmarks({scene,box,v,beam,grain})
district({scene,box,v,grain})
import {skyline} from './square-data.js'
import {trocadero} from './trocadero.js'
import {kleber} from './kleber.js'
trocadero({scene,box,v,grain})
const replaced=kleber({scene,box,v,mobile})
// Local metres, +Z toward the Champ de Mars.
const stone=0xc1b19e, gravel=0xc9b799,iron=0x303332
for(const s of signs){
 for(let z=115;z<710;z+=22){
  const x=s*60
  box(v(x,.55,z),1.1,1.1,21,0x365129)
  box(v(s*67,2.55,z),.16,5,.16,iron)
  box(v(s*67,5.2,z),.55,.8,.55,0xf6e3b2)
  box(v(s*67,5.65,z),.74,.12,.74,iron)
  for(let i=-1;i<=1;i++)box(v(s*68+i*.17,.55,z+5),.14,.09,2,0x875335)
  for(const k of signs)box(v(s*68,.3,z+5+k*.8),.48,.5,.09,iron)
 }
 for(let z=-327;z<-180;z+=4)box(v(s*17,1,z),.3,2,.3,stone)
 box(v(s*17,1.9,-255),.65,.4,150,stone)
}

box(v(0,-.85,-255),35,2.6,160,stone)
box(v(0,.46,-255),32,.1,161,0x91887d)
for(let j=0;j<5;j++){
 const z=-307+26*j
 for(let i=-12;i<=12;i++){
  const d=1+4*(i/12)**2
  box(v(0,-2-d/2,z+i),34.8,d,1.04,stone)
 }
 box(v(0,-5,z+13),37,8,2.6,stone)
}
import {streets} from "./streets.js"
streets(scene,grain)
for(const x of [-183,112,295]){
 const z=x===112?-225:-289
 box(v(x,-7.3,z),42,2,9,0x243546)
 box(v(x,-6,z),41,.9,9.2,0xf0ece1)
 box(v(x,-4.8,z),35,2,7,0x324d55)
 box(v(x,-3.7,z),36,.4,8,0xf4efe1)
 for(let i=-16;i<=16;i+=2)box(v(x+i,-4.8,z),.18,2,7.1,0xece6d8)
}
import {chaillot} from './chaillot.js'
const palace=chaillot({scene,box,v,grain,random})
// Batch wall and roof triangles. A repeating window texture keeps draw calls low.
const walls=[],uv=[],roofs=[]
for(const [h,ring] of blocks.concat(skyline,wallsEast,cityBlocks.filter(b=>!b[3]),champsBuildings.filter(b=>!b[3]))){
 if(ring[0][1]<-600&&replaced(h,ring))continue
 if(palace(h,ring))continue
 const pts=ring.slice(0,-1).map(([x,z])=>new T.Vector2(x,z))
 for(const face of T.ShapeUtils.triangulateShape(pts,[])){
  for(const i of face)roofs.push(pts[i].x,h,pts[i].y)
 }
 for(let i=1;i<ring.length;i++){
  const [x,z]=ring[i-1],[X,Z]=ring[i]
  const u=Math.max(1,Math.round(Math.hypot(X-x,Z-z)/3)),f=Math.round(h/3.3)
  walls.push(x,0,z,X,0,Z,X,h,Z,x,0,z,X,h,Z,x,h,z)
  uv.push(0,0,u,0,u,f,0,0,u,f,0,f)
 }
}
const facade=document.createElement('canvas')
facade.width=facade.height=64
const pen=facade.getContext('2d')
for(const [c,x,y,w,h] of [['#e3d4bb',0,0,64,64],['#978977',0,60,64,4],['#34404b',16,11,32,42],['#ddd5c1',31,11,2,42],['#ddd5c1',16,23,32,2],['#4b4743',11,42,42,3],['#786f64',10,53,44,3]]){
 pen.fillStyle=c;pen.fillRect(x,y,w,h)
}
const tex=new T.CanvasTexture(facade)
tex.wrapS=tex.wrapT=T.RepeatWrapping
tex.colorSpace=T.SRGBColorSpace
for(const data of [walls,roofs]){
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(data,3))
 if(data===walls)geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 geo.computeVertexNormals()
 const buildings=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,...(data===walls?{map:tex}:{color:0x68717b})}))
 buildings.receiveShadow=buildings.castShadow=true
 scene.add(buildings)
}
import {batches} from './batches.js'
const cubes=new T.BoxGeometry(),transforms=[],tints=[]
for(const [color,matrices] of groups){
 if(color===0x81905b||color===0xc9b799){
  const material=new T.MeshStandardMaterial({color,map:color===0x81905b?grain(320,320,1):grain(2,220,1)})
  batches(scene,cubes,material,matrices)
 }else{
  const tint=new T.Color(color)
  for(const m of matrices){transforms.push(m);tints.push(tint)}
 }
}
batches(scene,cubes,new T.MeshStandardMaterial(),transforms,tints)
groups.clear()
transforms.length=tints.length=0
function grain(x,y,stretch){
 const maps=grain.tiles??=new Map()
 if(maps.has(stretch)){
  const map=maps.get(stretch).clone()
  map.repeat.set(x,y)
  map.needsUpdate=true
  return map
 }
 const tile=document.createElement('canvas')
 tile.width=tile.height=512
 const brush=tile.getContext('2d')
 brush.fillStyle='#eee'
 brush.fillRect(0,0,512,512)
 for(let size=32;size>=2;size/=2){
  for(let i=0;i<330000/(size*size);i++){
   brush.fillStyle=random()>.5?'#fff6':'#281c1144'
   brush.fillRect(random()*512,random()*512,size,size*stretch)
  }
 }
 const tex=new T.CanvasTexture(tile)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.repeat.set(x,y)
 tex.colorSpace=T.SRGBColorSpace
 maps.set(stretch,tex)
 return tex
}

// The overhead camera preserves scale even at the top of the tower.
const cams=[plan,perspective].map(cam=>{
 const ctrl=new OrbitControls(cam,renderer.domElement)
 ctrl.enabled=false
 ctrl.maxPolarAngle=Math.PI/2-.025
 ctrl.minDistance=5
 ctrl.maxDistance=1450
 ctrl.minZoom=.38
 ctrl.maxZoom=12
 ctrl.addEventListener('change',()=>{if(ctrl.enabled)draw()})
 return ctrl
})
import {cityLife,streetView} from './life-view.js'
const animation=cityLife(renderer,scene,mobile)
let elapsed=0,lastTime=null,paused=matchMedia('(prefers-reduced-motion: reduce)').matches
const motion=document.querySelector('#motion')
function motionLabel(){
 motion.textContent=paused?'▶':'Ⅱ'
 motion.setAttribute('aria-label',paused?'Play city animation':'Pause city animation')
}
motion.onclick=()=>{
 paused=!paused
 lastTime=null
 motionLabel()
}
motionLabel()
const glide=document.querySelector('#glide')
let flying=false,previous=null
function setFlight(on){
 flying=on
 previous=null
 glide.textContent=on?'Stop':'Fly'
 glide.setAttribute('aria-label',on?'Stop camera flight':'Fly toward the Louvre')
}
glide.onclick=()=>{
 if(!flying&&offsets.tour>=finish){
  offsets.tour=0
  slider.value=0
  show('tour')
 }
 setFlight(!flying)
}
function tick(now){
 if(flying&&selected==='tour'&&!document.hidden&&document.body.classList.contains('live')){
  if(previous===null)previous=now
  if(now-previous>=50){
   const dt=Math.min(.25,(now-previous)/1000)
   previous=now
   slider.value=Math.min(finish,offsets.tour+Math.max(1,Math.round(52*dt)))
   if(!paused)elapsed+=dt
   show('tour')
   if(offsets.tour>=finish)setFlight(false)
  }
  lastTime=null
  requestAnimationFrame(tick)
  return
 }
 previous=null
 if(document.hidden||paused||!document.body.classList.contains('live'))lastTime=null
 else if(lastTime===null)lastTime=now
 else if(now-lastTime>=animation.interval-1){
  elapsed+=Math.min(.15,(now-lastTime)/1000)
  lastTime=now
  animation.render(camera,elapsed,false)
 }
 requestAnimationFrame(tick)
}
function draw(){
 if(active){
  if(camera.position.y<.65){camera.position.y=.65;camera.lookAt(active.target)}
  active.maxPolarAngle=Math.acos(T.MathUtils.clamp((.65-active.target.y)/camera.position.distanceTo(active.target),-.99999,.99999))
 }
 sky.position.copy(camera.position)
 scene.fog.density=camera===plan?0:.00039
 animation.render(camera,elapsed,true)
}
import {distance,position} from './avenue.js'
const slider=document.querySelector('#distance')
slider.max=Math.round(distance)
const offsets={tour:0,approach:1020,champs:365}
const views={
 tour:['Paris axis',...tour(0)],
 louvre:['Pyramide du Louvre',[2226,28,1955],[2288,10,2016]],
 concorde:['Place de la Concorde',[1864,54,805],[1917,7,887]],
 tuileries:['Jardin des Tuileries',[2020,135,1110],[2148,0,1620]],
 champs:['Champs-Élysées',...prospect(365)],
 city:['Eiffel Tower',[4,2.15,-151],[0,24,0]],
 life:streetView,
 arc:['Arc de Triomphe',[1370,71,-1070],[1291.8,20,-1144.6]],
 arches:['Champs-Élysées side',[1316,2.1,-1065],[1291.8,20,-1144.6]],
 star:['Place Charles de Gaulle',[1192,374,-1032],[1291.8,0,-1144.6]],
 boissiere:['Boissière',[429,29,-876],[518,7,-905]],
 approach:['Upper Avenue Kléber',[1090,14,-1081],[1291.8,24,-1144.6]],
 square:['Place du Trocadéro',[-44,148,-646],[23,3,-752]],
 kleber:['Avenue Kléber',[152,4,-792],[76,9,-769]],
 monument:['Monument to Foch',[35,11,-716],[17.5,5.4,-735.7]],
 grounds:['Eiffel Tower gardens',[-.733,550,.68],[0,0,0]],
 reset:['Eiffel Tower',[410,360,630],[0,75,0]],
 west:['Southwest pond',[-132,64,38],[-81,2,-2]],
 east:['Northeast pond',[141,64,-30],[86,2,-1]],
 walk:['Champ de Mars',[92,2.2,30],[100,8,0]],
 plaza:['Trocadéro',[104,105,-315],[12,8,-548]],
 jets:['Fontaine de Varsovie',[-13,7.3,-448],[10,4.5,-478]],
 river:['Seine',[-220,430,-340],[430,0,-200]],
 park:['Champ de Mars',[36,42,428],[0,42,98]]
}
function field(id){
 const portrait=innerWidth<innerHeight
 if(id==="jets")return portrait?71:42
 if(id==='city')return portrait?94:66
 if(id==='life')return portrait?59:34
 if(id==='arc')return portrait?66:43
 if(id==='arches')return portrait?75:52
 if(id==='star')return portrait?86:54
 if(['louvre','tuileries','concorde','tour'].includes(id))return portrait?84:55
 if(id==='champs')return portrait?68:45
 if(id==='approach')return portrait?72:48
 if(id==='boissiere')return portrait?75:54
 if(id==='square')return portrait?81:48
 if(id==='kleber'||id==='monument')return portrait?74:55
 return portrait&&(id==='west'||id==='east')?63:40
}
function resize(){
 const aspect=innerWidth/innerHeight
 perspective.aspect=aspect
 perspective.fov=field(selected)
 perspective.updateProjectionMatrix()
 const hh=Math.max(154,142/aspect)
 Object.assign(plan,{left:-hh*aspect,right:hh*aspect,top:hh,bottom:-hh})
 plan.updateProjectionMatrix()
 renderer.setSize(innerWidth,innerHeight)
}
let active,selected
scene.add(sun.target)
function show(id){
 if(id!=='tour'&&flying)setFlight(false)
 glide.hidden=id!=='tour'
 const touring=Object.hasOwn(offsets,id)
 document.querySelector('#travel').hidden=!touring
 if(touring){
  if(id!==selected){
   slider.max=id==='tour'?finish:id==='champs'?end:Math.round(distance)
   slider.value=offsets[id]
   document.querySelector('#from').textContent=id!=='approach'?'Arc':'Trocadéro'
   document.querySelector('#to').textContent=id==='tour'?'Louvre':id==='champs'?'Berri':'Arc'
   slider.setAttribute('aria-label',id==='tour'?'Metres from the Arc de Triomphe toward the Louvre':id==='champs'?'Metres along the Champs-Élysées':'Metres along Avenue Kléber')
  }
  const m=offsets[id]=Number(slider.value)||0
  document.querySelector('#metres').textContent=Math.round(m)+' m'
  views[id]=id==='tour'?[m<2000?'Champs-Élysées':m<2340?'Place de la Concorde':m<3100?'Jardin des Tuileries':'Musée du Louvre',...tour(m)]:id==='champs'?['Champs-Élysées',...prospect(m)]:['Avenue Kléber',...position(m)]
 }
 if(id==='city')views.city[2][1]=innerWidth<innerHeight?63:24
 const [title,eye,target]=views[id]
 const focus=id==='champs'?prospect(Math.max(0,offsets.champs-95))[0]:target
 const refresh=!touring||selected!==id||sun.target.position.distanceTo(v(...focus))>85
 selected=id
 // Move the static shadow map to the selected district only when changing views.
 const [X,,Z]=focus
 if(refresh){
 sun.target.position.set(X,0,Z)
 sun.position.set(X+220,510,Z+180)
 sun.shadow.needsUpdate=true
 renderer.shadowMap.needsUpdate=true
 }
 const lon=2.2945+(.68*X+.733*Z)/73400,lat=48.85826+(.733*X-.68*Z)/111200
 document.querySelector('#satellite').href='https://www.google.com/maps/@?api=1&map_action=map&center='+lat+','+lon+'&zoom=18&basemap=satellite'
 const pin=Z>1700&&X>1550?'louvre':Z>1020&&X>1550?'tuileries':Z>550&&X>1550?'concorde':id==='tour'||id==='champs'?'champs':X>850?'arc':Z< -635?'trocadero':'paris'
 document.querySelector('#map').href='globe.html#'+pin
 for(const ctrl of cams)ctrl.enabled=false
 active=cams[id==='grounds'?0:1]
 camera=active.object
 camera.zoom=1
 camera.position.set(...eye)
 active.target.set(...target)
 // Permit street cameras to look upward without dipping below the pavement.
 active.maxPolarAngle=Math.acos(T.MathUtils.clamp((.65-target[1])/camera.position.distanceTo(active.target),-.99999,.99999))
 if(camera===perspective){
  perspective.fov=field(id)
 }
 camera.updateProjectionMatrix()
 active.update()
 active.enabled=true
 document.querySelector('h1').textContent=title
 document.querySelector('#mode').textContent=renderer.frame?'PARIS  /  LITE 3D':id==='grounds'?'PARIS  /  OVERHEAD':'PARIS  /  3D'
 for(const btn of document.querySelectorAll('[data-view]'))btn.setAttribute('aria-pressed',String(btn.dataset.view===id))
 draw()
}
for(const btn of document.querySelectorAll('[data-view]'))btn.onclick=()=>{
 document.querySelector('details').open=false
 show(btn.dataset.view)
}
for(const btn of document.querySelectorAll('[data-zoom]'))btn.onclick=()=>{
 setFlight(false)
 const scale=Number(btn.dataset.zoom)
 if(camera===plan){
  camera.zoom=T.MathUtils.clamp(camera.zoom*scale,active.minZoom,active.maxZoom)
  camera.updateProjectionMatrix()
 }else{
  camera.position.sub(active.target).multiplyScalar(1/scale).add(active.target)
 }
 active.update()
 draw()
}
window.addEventListener('resize',()=>{
 const reframing=selected==='city'&&field(selected)!==perspective.fov
 resize()
 if(reframing)show('city')
 else draw()
})
renderer.domElement.addEventListener('pointerdown',()=>{setFlight(false);document.querySelector('details').open=false})
renderer.domElement.addEventListener('webglcontextlost',()=>galleryOnly(selected))
resize()
let scheduled=false
slider.oninput=()=>{
 setFlight(false)
 if(scheduled)return
 scheduled=true
 requestAnimationFrame(()=>{
  scheduled=false
  if(Object.hasOwn(offsets,selected))show(selected)
 })
}
const requested=location.hash.slice(1)
show(Object.hasOwn(views,requested)?requested:'city')
renderer.shadowMap.autoUpdate=false
if(!renderer.getContext().isContextLost())requestAnimationFrame(()=>{
 for(const video of document.querySelectorAll('main video'))video.pause()
 document.body.classList.remove('starting')
 document.body.classList.add('live')
 if(renderer.capabilities)requestAnimationFrame(tick)
})
const galleryIndex={louvre:14,concorde:15,tuileries:16,tour:15,champs:13,city:12,life:11,arc:9,arches:9,star:10,boissiere:8,approach:9,square:7,kleber:8,grounds:6,reset:0,walk:1,plaza:2,jets:3,river:4,park:5,west:6,east:6,monument:7}
const resume=document.querySelector('#resume')
document.querySelector('#gallery').onclick=()=>{
 setFlight(false)
 document.querySelector('details').open=false
 document.querySelector('#v'+galleryIndex[selected]).checked=true
 document.querySelector('#state').textContent='Paris gallery'
 resume.hidden=false
 document.body.classList.remove('live')
}
resume.onclick=()=>{
 if(renderer.getContext().isContextLost())return galleryOnly()
 for(const video of document.querySelectorAll('main video'))video.pause()
 document.body.classList.remove('starting')
 document.body.classList.add('live')
 draw()
}
