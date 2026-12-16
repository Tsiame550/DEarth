import {boulevard} from './champs.js'
import * as T from './vendor/three.js'
import {arcs} from './square.js'
import {sample,distance} from './avenue.js'
import {routes} from './routes.js'
import {centre} from './arch.js'
const colors=[0x9e3128,0xebe6da,0x233247,0x6b8388,0x343335,0xd7dadb,0x224d64,0x282d34,0xc3b4a2,0x36594e,0x596574]
const black=0x1d2023,silver=0xadb5b8,red=0xb01e17
const loop=(n,size)=>((n%size)+size)%size
function vehicle({part,limb},id,wheel,near){
 const paint=colors[id%colors.length],taxi=id%13===0
 const h=[1,.97,1.14,1.04,1.08][id%5]
 const long=[1,.94,1.06,1.09,.91][id%5]
 part('shade',0x171a1d,-.11,.015,-.12,1.25,1,2.5*long)
 part('hull',paint,0,0,0,1,h,long)
 part('glass',0x344853,0,0,0,1,h,long)
 part('roof',paint,0,0,0,1,h,long)
 if(taxi)part('block',0xffb92e,0,1.52*h,-.4,.58,.16,.22)
 for(const s of [-1,1]){
  for(const end of [-1,1]){
   const z=end*1.33*long
   part('tire',black,s*.866,.333,z,.337,.216,.337,0,0,Math.PI/2)
   if(near){
    part('tire',silver,s*.979,.333,z,.23,.019,.23,0,0,Math.PI/2)
    part('tire',0x39424a,s*.991,.333,z,.184,.014,.184,0,0,Math.PI/2)
    for(let i=0;i<3;i++)part('block',silver,s*.999,.333,z,.012,.41,.032,wheel+i*Math.PI/3)
   }
   part('block',end===1?0xffefd0:red,s*.571,.594*h,end*2.067*long,.422,.141,.116,0,s*end*.18)
  }
  if(near){
   const p=(x,y,z)=>[s*x,h*y,z*long]
   for(const f of [-1,1])limb(p(.802,.837,f*1.253-.24),p(.647,1.339,f*.88-.375),.045,paint)
   limb(p(.842,.82,-.21),p(.692,1.36,-.266),.048,black)
   limb(p(.84,.839,-1.45),p(.84,.839,.96),.026,silver)
   part('oval',paint,s*.985,.922*h,.69*long,.135,.074,.111)
   for(const d of [-.97,.028])part('block',silver,s*.905,.721*h,d*long,.03,.039,.155)
  }
 }
 if(near){
  part('block',black,0,.422*h,2.124*long,.96,.202,.054)
  part('block',black,0,.196*h,-2.018*long,1.4,.096,.045)
  for(const s of [-1,1])part('block',0xe8e5dc,0,.486*h,2.161*long*s,.49,.115,.017)
 }
}
// Follow the Trocadéro traffic ring in its mapped direction.
const circuit=new T.CatmullRomCurve3(arcs.flatMap(i=>routes[i][1].slice(0,-1))
 .map(([x,z])=>new T.Vector3(x,0,z)),true)
const perimeter=circuit.getLength()
const parkRoads=[1966,2038].map(id=>{
 const curve=new T.CatmullRomCurve3(routes[id][1].map(([x,z])=>new T.Vector3(x,0,z)))
 return {curve,length:curve.getLength()}
})
// Opposing flows along the two mapped quay alignments by the Eiffel Tower.
const quays=[[2347,2322],[2053,2103,2148]].map(ids=>{
 const path=ids.flatMap((id,i)=>routes[id][1].slice(i?1:0))
 let length=0
 const segments=path.slice(1).map(([x,z],i)=>{
  const [X,Z]=path[i],dx=x-X,dz=z-Z,d=Math.hypot(dx,dz)
  length+=d
  return {x,z,dx,dz,d,end:length}
 })
 // Locate the pedestrian crossing on each carriageway.
 const stripe=segments.find(q=>(26-q.x)*(26-q.x+q.dx)<=0)
 const crossing=stripe.end+(26-stripe.x)*stripe.d/stripe.dx
 return {length,segments,crossing}
})
export function traffic(batch,t,visible){
 const car=(id,x,z,y,heading,s)=>{
  const range=visible(x,y,z,3)
  if(!range||range>1250)return
  if(range>450){
   batch.base(x,y,z,heading)
   batch.part('block',colors[id%colors.length],0,.56,0,1.85,.96,4.2)
   batch.part('block',0x405161,0,1.18,-.23,1.48,.55,2.52)
   return
  }
  batch.base(x,y,z,heading)
  vehicle(batch,id,s/.337,range<72)
 }
 // Independent streams use fixed headways and a common speed per lane.
 for(const [k,radius,count,rate] of [[0,50,16,6.85],[1,56,14,7.75],[2,63,20,8.15],[3,71,18,7.52],[4,78,14,6.3]]){
  const travel=rate*t+1.5*Math.sin(.39*t+k)
  for(let j=0;j<count;j++){
   const angle=(j+.18*Math.sin(j*7+k))*Math.PI*2/count+k*1.43-travel/radius
   car(37*k+j,centre[0]+radius*Math.cos(angle),centre[1]+radius*Math.sin(angle),.122,Math.PI-angle,travel)
  }
 }
 for(const side of [-1,1])for(let j=0;j<32;j++){
  const travel=t*8.3+2.4*Math.sin(.47*t)
  const s=18+loop(j*36+side*travel+9*Math.sin(j*1.96+side),distance-46)
  const [x,z]=sample(s),[X,Z]=sample(s+2)
  const a=Math.atan2(X-x,Z-z)+(side<0?Math.PI:0)
  car(j+side*4+71,x-2.03*Math.cos(a),z+2.03*Math.sin(a),.122,a,travel)
 }
 // Six streams of traffic keep a constant separation within each lane.
 for(const sign of [-1,1])for(let lane=0;lane<3;lane++){
  const travel=(8.4-lane*1.16)*t+1.8*Math.sin(.61*t+lane)
  for(let j=0;j<60;j++){
   const m=22+loop(j*32+lane*13+sign*travel+6*Math.sin(j*7+sign),1920)
   const [x,z,a]=boulevard(m,-sign*(1.65+lane*3.3))
   car(350+lane*18+j+sign*29,x,z,.126,a+(sign<0?Math.PI:0),travel)
  }
 }
 // Two concentric lanes on the same spline used to generate the asphalt.
 for(const k of [-1,1]){
  const travel=t*(6.6+k*.67)+.64*Math.sin(.7*t+k)
  for(let j=0;j<15;j++){
   const f=loop((j+.17*Math.sin(j*3.4+k))/15+travel/perimeter,1)
   const p=circuit.getPointAt(f),v=circuit.getTangentAt(f)
   car(220+j+k*15,p.x+k*2.7*v.z,p.z-k*2.7*v.x,.101,Math.atan2(v.x,v.z),travel)
  }
 }
 for(const [i,{curve,length}] of parkRoads.entries()){
  const travel=t*(6.82+i*.65)+1.1*Math.sin(t*.6)
  for(let j=0;j<7;j++){
   const f=loop((j+.17*Math.cos(j*2+i))/7+travel/length,1)
   const p=curve.getPointAt(f),v=curve.getTangentAt(f)
   car(292+i*7+j,p.x,p.z,.094,Math.atan2(v.x,v.z),travel)
  }
 }
 // Traffic stops with a gap at the two crossings. Both directions have
 // eased braking and acceleration, and each follows its own centre line.
 for(const [k,{length,segments,crossing}] of quays.entries()){
  const n=k?17:15,spacing=length/n
  const cycle=loop(t+9,66),run=42,ramp=3
  const seconds=cycle<ramp?cycle*cycle/(2*ramp):
   cycle<run-ramp?cycle-ramp/2:run-ramp-Math.max(0,run-cycle)**2/(2*ramp)
  const travel=spacing*(k?14:13)*(seconds/(run-ramp)+Math.floor((t+9)/66))
  for(let j=0;j<n;j++){
   const d=loop(crossing+(j+.5)*spacing+travel,length)
   const q=segments.find(s=>s.end>d)||segments.at(-1)
   const r=(q.end-d)/q.d
   car(120+k*13+j,q.x-r*q.dx,q.z-r*q.dz,.094,Math.atan2(q.dx,q.dz),travel)
  }
 }
}
