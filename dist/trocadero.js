import * as T from './vendor/three.js'
import {lawn} from './square-data.js'

// Points of interest and the lawn perimeter are from OpenStreetMap via
// OpenFreeMap. Sculpture, street furniture and finishes are visual studies.
export function trocadero({scene,box,v,grain}){
 const iron=0x303332,stone=0xd7c4a9,edge=0xf4e6cb,bronze=0x384c45,gold=0xd8ae51
 const up=v(0,1,0)
 const line=(a,b,w,c=iron)=>{
  const delta=b.clone().sub(a)
  box(a.clone().lerp(b,.5),w,delta.length()+w*.25,w,c,new T.Quaternion().setFromUnitVectors(up,delta.normalize()))
 }
 const grass=new T.ShapeGeometry(new T.Shape(lawn.slice(0,-1).map(([x,z])=>new T.Vector2(x,-z))))
 const turf=new T.Mesh(grass,new T.MeshStandardMaterial({color:0x769455,map:grain(.08,.08,1)}))
 turf.rotation.x=-Math.PI/2
 turf.position.y=.20
 turf.receiveShadow=true
 scene.add(turf)
 for(let i=1;i<lawn.length;i++){
  const [x,z]=lawn[i-1],[X,Z]=lawn[i]
  line(v(x,.205,z),v(X,.205,Z),.19,stone)
 }
 // Stepped limestone base at the mapped monument location.
 const X=17.5,Z=-735.7
 for(const [h,w,d,y,c] of [[.24,9.2,10,.26,stone],[.29,8.4,9.4,.51,edge],[.28,7.6,8.8,.79,stone],[.5,5.5,8,1.18,edge],[4.2,4.25,7,3.5,stone],[.3,4.7,7.4,5.72,edge],[.22,3.5,6.5,5.98,bronze]]){
  box(v(X,y,Z),w,h,d,c)
 }
 for(let i=0;i<5;i++)box(v(X,1.8+i*.8,Z),4.27,.036,7.025,0xa49982)
 box(v(X,3.4,Z+3.51),1.85,1.32,.055,bronze)
 // Unified bronze mesh for the horse and seated figure.
 const verts=[],normals=[]
 function sculpt(shape,position,q){
  const geo=shape.index?shape.toNonIndexed():shape
  if(q)geo.applyQuaternion(q)
  geo.translate(...position)
  verts.push(...geo.attributes.position.array)
  normals.push(...geo.attributes.normal.array)
 }
 function oval(x,y,z,a,b,c,angle=0){
  const shape=new T.SphereGeometry(1,14,10)
  shape.scale(a,b,c)
  shape.rotateX(angle)
  sculpt(shape,[x,y,z])
 }
 function stroke(a,b,r,R){
  const p=v(...a),end=v(...b),delta=end.clone().sub(p)
  sculpt(new T.CylinderGeometry(R,r,delta.length(),10),p.lerp(end,.5).toArray(),new T.Quaternion().setFromUnitVectors(up,delta.normalize()))
 }
 oval(0,2.35,0,.69,.81,1.69)
 oval(0,2.31,-1,.73,.9,.85)
 oval(0,2.43,1,.63,.93,.74)
 oval(0,3.16,1.32,.51,1.23,.65,.38)
 oval(0,4,2,.4,.46,.85,.5)
 oval(0,3.63,2.55,.29,.3,.36)
 stroke([0,3.08,-1.38],[0,2.22,-2.12],.24,.28)
 stroke([0,2.22,-2.12],[0,.65,-2.4],.28,.12)
 for(const s of [-1,1]){
  stroke([s*.21,4.29,1.78],[s*.24,4.79,1.88],.12,.015)
  for(const front of [-1,1]){
   const a=[s*.42,2.35,front*1.08],b=[s*.45,1.18,front*1.27+s*.34],c=[s*.46,.13,front*1.46+s*.43]
   stroke(a,b,.33,.14)
   stroke(b,c,.135,.085)
   oval(...b,.16,.18,.19)
   oval(...c,.16,.16,.22)
  }
  stroke([0,3.27,-.14],[s*.78,2.94,.57],.35,.22)
  stroke([s*.78,2.94,.57],[s*.77,2.02,.46],.22,.12)
  oval(s*.78,2.02,.56,.14,.15,.3)
  stroke([s*.47,4.51,-.03],[s*.58,3.96,.08],.2,.15)
  stroke([s*.58,3.96,.08],[s*.24,3.87,.78],.16,.11)
  stroke([s*.24,3.87,.78],[s*.36,3.81,2.35],.026,.02)
 }
 oval(0,3.97,-.09,.52,.86,.39)
 oval(0,4.95,-.02,.26,.36,.29)
 oval(0,5.23,.03,.32,.14,.37)
 const statue=new T.BufferGeometry()
 statue.setAttribute('position',new T.Float32BufferAttribute(verts,3))
 statue.setAttribute('normal',new T.Float32BufferAttribute(normals,3))
 const rider=new T.Mesh(statue,new T.MeshStandardMaterial({color:bronze,metalness:.24,roughness:.6}))
 rider.position.set(X,6.07,Z)
 rider.castShadow=rider.receiveShadow=true
 scene.add(rider)
 // Six mapped Métro entrance points. The opening and sign are symbolic.
 for(const [x,z,angle] of [[-51.2,-689.2,.2],[87.5,-686.8,.6],[66,-798.9,.84],[4,-817.2,1.6],[-53.6,-736.3,1.5],[75.8,-787.7,-.3]]){
  const q=new T.Quaternion().setFromAxisAngle(up,-angle)
  const at=(u,y,t)=>v(u,y,t).applyQuaternion(q).add(v(x,0,z))
  box(at(0,.15,0),5.4,.16,2.5,iron,q)
  for(const s of [-1,1]){
   line(at(-2.7,1.25,s*1.25),at(2.7,1.25,s*1.25),.095)
   for(let n=0;n<=18;n++)line(at(n*.3-2.7,.2,s*1.25),at(n*.3-2.7,1.25,s*1.25),.05)
   line(at(-2.7,.2,s*1.28),at(-2.7,3.5,s*1.28),.11)
  }
  box(at(-2.7,3.32,0),.21,.52,2.81,0x963728,q)
  for(let i=0;i<8;i++)box(at(2.5-i*.4,.25,0),.08,.025,2.4,0x968b79,q)
  for(let i=0;i<4;i++){
   const u=[-.49,-.49,0,.49,.49],y=[3.92,4.54,4.08,4.54,3.92]
   line(at(-2.7,y[i],u[i]),at(-2.7,y[i+1],u[i+1]),.12,gold)
  }
 }
 for(const x of [54,55.6,57.3])box(v(x,.57,-735.7),.19,1,.19,iron)
 // Lamp standards, tables and chairs along the Kléber pavements.
 for(let j=0;j<9;j++)for(const s of [-1,1]){
  const x=94+j*18,z=-743.4-.31*x+s*7.65
  box(v(x,3.18,z),.145,6.3,.145,iron)
  box(v(x,.6,z),.37,1.1,.37,iron)
  box(v(x,6.59,z),.63,.9,.63,0xffe5ab)
  box(v(x,7.08,z),.79,.13,.79,iron)
  box(v(x,7.23,z),.38,.22,.38,iron)
 }
 for(const s of [-1,1])for(let j=0;j<7;j++){
  const x=(s>0?103:96)+j*2.7,z=-743.4-.31*x+s*14
  box(v(x,.55,z),.13,.91,.13,iron)
  box(v(x,1,z),.83,.09,.83,edge)
  for(const side of [-1,1]){
   const X=x+.87*side,Z=z-.27*side
   box(v(X,.54,Z),.45,.09,.49,0x97583b)
   box(v(X+.25*side,.79,Z),.06,.61,.5,0x97583b)
   for(const k of [-1,1])box(v(X,.3,Z+k*.19),.38,.46,.046,iron)
  }
 }
}
