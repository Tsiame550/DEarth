import {boulevard,junction} from './champs.js'
import {centre,angle} from './arch.js'
import {human} from './pedestrians.js'
import {workshop} from './models.js'
import {traffic} from './traffic.js'
import {sample,distance} from './avenue.js'
import {island} from './square.js'
import {routes} from './routes.js'
import * as T from './vendor/three.js'
const TAU=Math.PI*2
const wrap=(x,n)=>((x%n)+n)%n
function pigeon({part,limb},id,t,flight){
 const plumage=[0x69798a,0x495567,0x88949a,0xb3b2aa][id%4]
 const ink=0x2c3444,neck=0x2d5258,feet=0xa95b51
 const f=flight?0:Math.pow(Math.max(0,Math.sin(4*t+id*2)),4)
 part('oval',plumage,0,.119,0,.073,.074,.134,-.29+f*.32)
 part('oval',neck,0,.169-.044*f,.084+.026*f,.051,.069,.048,.35+f*.71)
 part('oval',ink,0,.226-.126*f,.112+.064*f,.043,.044,.048)
 part('oval',0xb49d79,0,.218-.156*f,.166+.037*f,.012,.011,.035,.22+f*.9)
 part('oval',ink,0,.11,-.144,.048,.017,.104,-.08)
 if(!flight)part('shade',ink,-.026,.009,-.032,.092,1,.167)
 for(const side of [-1,1]){
  part('oval',0xecab4a,.039*side,.234-.126*f,.133+.061*f,.006,.005,.006)
  if(flight){
   const flap=TAU*(t*4.25+id*.81)
   const flex=Math.min(1,Math.max(0,Math.sin(t*1.12+id)*3+.6))
   const a=.13+.89*flex*Math.sin(flap)
   const b=a-.19-.5*flex*Math.cos(flap)
   const x=.188*Math.cos(a),y=.162+.188*Math.sin(a)
   part('oval',plumage,side*x/2,(y+.162)/2,.005,.132,.023,.091,0,0,side*a)
   for(let k=0;k<5;k++)part('oval',k<3?plumage:ink,side*(x+.09*Math.cos(b)),y+.09*Math.sin(b),.044-k*.034,.135-k*.008,.011,.027,0,.37*side,side*b)
  }else{
   part('oval',plumage,side*.054,.127,-.033,.031,.052,.127,-.24)
   for(const k of [-.04,-.076])part('oval',ink,side*.081,.14,k,.007,.038,.008,-.42)
   limb([side*.026,.082,0],[side*.026,.009,.011],.005,feet)
   limb([side*.026,.009,-.014],[side*.026,.009,.042],.004,feet)
  }
 }
}
export function createLife(mobile,flatMap=false){
 const scene=new T.Scene()
 scene.add(new T.HemisphereLight(0xf2f6ff,0xe8c7a5,1.84))
 const sun=new T.DirectionalLight(0xffecd5,2.79)
 sun.position.set(220,510,180)
 scene.add(sun)
 const batch=workshop(scene)
 const pv=new T.Matrix4(),frustum=new T.Frustum(),sphere=new T.Sphere()
 let cam
 function visible(x,y,z,r){
  sphere.center.set(x,y,z);sphere.radius=r
  if(!frustum.intersectsSphere(sphere))return 0
  return cam.isOrthographicCamera?(cam.right-cam.left)/cam.zoom*.54:cam.position.distanceTo(sphere.center)
 }
 function district(x,z,a){
  const c=Math.cos(a),s=Math.sin(a)
  return (u,v)=>[x+u*c+v*s,z+v*c-u*s]
 }
 const paths=[1787,157,26,120,121,128,129].map(i=>{
  const points=routes[i][1].map(([x,z])=>new T.Vector3(x,0,z))
  const curve=new T.CatmullRomCurve3(points)
  return [curve,curve.getLength()]
 })
 const promenade=new T.CatmullRomCurve3(island.map(([x,z])=>new T.Vector3(x,0,z)),true)
 const promenadeLength=promenade.getLength()
 const arc=district(...centre,angle)
 function update(t,camera){
  cam=camera;cam.updateMatrixWorld()
  frustum.setFromProjectionMatrix(pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
  batch.begin()
  function person(id,x,z,height,yaw,action,speed=0){
   if(flatMap)height=.08
   const d=visible(x,height+.86,z,1.3)
   if(!d||d>1250)return
   const size=.935+.022*(id%6)
   batch.base(x,height,z,yaw,size)
   if(d>480){
    batch.part('block',id%2?0x913c32:0x223949,0,.77,0,.45,1.54,.42)
   }else if(d>100){
    batch.part('rod',0x29384a,0,.49,0,.16,.94,.14)
    batch.part('coat',[0xb75e41,0x2e485e,0xbfa679,0x497971][id%4],0,.92,0)
    batch.part('oval',0x674632,0,1.54,0,.115,.14,.113)
   }else human(batch,id,action,t,speed/size,d<(mobile?19:31))
  }
  function visitor(id,u,v,heading,action,speed=0){
   person(id,...arc(u,v),.213,angle+heading,action,speed)
  }
  // Camera and sight lines on the eastern apron, away from the memorial.
  visitor(10,1,35,-2.97,'photo')
  visitor(8,-1.3,35.5,1.95,'chat')
  visitor(4,-.31,35.07,-1.3,'point')
  visitor(11,4.23,33.3,-1.2,'drink')
  visitor(14,3.1,33.66,1.86,'chat')
  visitor(15,-2.4,32.5,.7,'wave')
  visitor(17,-4.9,33.2,1.21,'call')
  visitor(23,8,35.7,3.06,'photo')
  for(let j=0;j<36;j++){
   const a=j*2.4,r=24.8+(j%4)*.87
   const u=r*Math.cos(a),v=r*Math.sin(a)
   if((v>17&&Math.abs(u)<14)||Math.abs(u)<6.5)continue
   visitor(30+j,u,v,Math.atan2(-u,-v),['photo','call','drink','point'][j%4])
  }
  for(let j=0;j<31;j++){
   const r=j%2?38.1:(j%6===0?37.16:29.95), speed=j%6===0?2.72:j%2?1.21:1.13
   const sign=j%2?1:-1,a=j*TAU/31+sign*t*speed/r+.32
   visitor(70+j,r*Math.sin(a),r*Math.cos(a),a+sign*Math.PI/2,speed>2?'run':'walk',speed)
  }
  // Through the arcades, keeping clear of the slab on the central axis.
  const turnRadius=4.7,half=36+Math.PI*turnRadius
  for(let j=0;j<12;j++){
   const d=wrap(j*half/6+t*1.18,2*half),s=d<half?1:-1
   const q=d%half,a=Math.max(0,q-36)/turnRadius
   const u=s*turnRadius*Math.cos(a),v=s*(Math.min(q,36)-18+turnRadius*Math.sin(a))
   visitor(106+j,u,v,(s>0?0:Math.PI)-a,'walk',1.18)
  }
  // Paths use the mapped Kléber centre line with separate pavement offsets.
  for(const s of [-1,1])for(let j=0;j<44;j++){
   const dir=j%2===0?-1:1,speed=dir>0?1.24:1.07
   const m=19+wrap(26.5*j+t*speed*dir+11*Math.sin(j+s),distance-52)
   const [x,z]=sample(m),[X,Z]=sample(m+2)
   const a=Math.atan2(X-x,Z-z),offset=s*(dir>0?10.75:11.95)
   person(140+j+s*16,x+offset*Math.cos(a),z-offset*Math.sin(a),.068,a+(dir<0?Math.PI:0),'walk',speed)
  }
  for(let j=0;j<18;j++){
   person(j+247,wrap(j*2.16+t*1.03,39)-5.5,-661,13.01,Math.PI/2,'walk',1.03)
  }
  for(const s of [-1,1])for(let i=0;i<9;i++){
   const x=s*31.5+11.5,z=-415-i*11
   person(300+i+s*9,x,z,.22,-s*Math.PI/2,['photo','wave','call','drink'][i%4])
  }
  // Walk inside the mapped curb, around the lawn and the Foch monument.
  for(let i=0;i<32;i++){
   const sign=i%2?1:-1,speed=sign>0?1.19:1.34
   const f=wrap(i/32+sign*speed*t/promenadeLength,1)
   const p=promenade.getPointAt(f),v=promenade.getTangentAt(f)
   const side=1.1+sign*.51
   person(630+i,p.x-side*v.z,p.z+side*v.x,.148,Math.atan2(v.x*sign,v.z*sign),'walk',speed)
  }
  for(const [i,x,z,a,act] of [
   [0,11,-731,.98,'point'],[1,12,-730.5,-2.1,'chat'],[2,19,-730.1,-2.9,'photo'],
   [3,25,-732,-1.4,'call'],[4,13,-742,1.2,'photo'],[5,29,-731,-.5,'drink']
  ])person(670+i,x,z,.15,a,act)
  // Garden paths, transverse avenue and the paired Champ de Mars walks.
  for(const [k,[curve,length]] of paths.entries()){
   const count=Math.floor(length/(k<3?7:12))
   for(let j=0;j<count;j++){
    const sign=j%2?1:-1, runner=k>=3&&j%9===2, speed=runner?2.62:sign>0?1.28:1.12
    const f=wrap(j/count+sign*t*speed/length,1)
    const pos=curve.getPointAt(f),dir=curve.getTangentAt(f)
    const lane=runner?0:sign*(k<3?.53:.85)
    person(340+k*50+j,pos.x+lane*dir.z,pos.z-lane*dir.x,.06,
      Math.atan2(sign*dir.x,sign*dir.z),runner?'run':'walk',speed)
   }
  }
  // Groups on the tower's paved forecourt and on Pont d'Iéna.
  for(let i=0;i<14;i++){
   const a=i*2.4,r=23+3*(i%4),x=r*Math.sin(a),z=r*Math.cos(a)
   person(507+i,x,z,.119,a+Math.PI,i%2?'photo':'point')
  }
  for(const s of [-1,1])for(let j=0;j<15;j++){
   const z=wrap(j*9.4+t*s*1.27,141)-325
   person(540+j+s*15,s*13,z,.516,s===1?0:Math.PI,'walk',1.27)
  }
  // The riverside pavement, with a clear lane in each direction.
  for(let i=0;i<16;i++){
   const sign=i%2?1:-1,speed=i===3?2.6:sign>0?1.16:1.34
   const x=wrap(i*2.79+sign*t*speed,44.64)-21.5
   const z=-139.2+Math.min(0,x-4)*.027+sign*.48
   person(700+i,x,z,.068,sign*Math.PI/2,speed>2?'run':'walk',speed)
  }
  for(const [id,x,z,a,act] of [
   [10,2.65,-142.6,-.03,'photo'],[11,5.42,-143.6,-1.05,'drink'],
   [14,4.54,-143.15,2.12,'chat'],[7,8.3,-141.4,.14,'photo'],
   [24,-1.6,-141.35,.51,'point'],[16,-2.64,-141.7,1.21,'chat'],
   [15,6.6,-137.9,-2.7,'wave'],[17,1.7,-137.6,-1.72,'call']
  ])person(id,x,z,.066,a,act)
  // Cross only when both traffic streams have stopped. Wait at either
  // end between phases. The two pedestrian lanes pass on opposite sides.
  const phase=wrap(t+9,132)
  for(const side of [-1,1])for(let i=0;i<4;i++){
   const sign=(i<2?1:-1)*(phase<66?1:-1)
   const sec=phase%66-42-(i%2)*1.05
   const z=-121.2+sign*(Math.min(1,Math.max(0,sec/22))-.5)*33.8
   const walking=sec>0&&sec<22
   const x=(side>0?26:-20.4)+(i<2?.72:-.72)+(i%2?-.34:.34)
   const ground=z< -131||z> -107?.062:.115
   person(740+side*4+i,x,z,ground,sign>0?0:Math.PI,walking?'walk':i%2?'call':'drink',walking?33.8/22:0)
  }
  for(const side of [-1,1]){
   for(let j=0;j<272;j++){
    const sign=j%2?1:-1,speed=j%19===0?2.7:sign>0?1.24:1.08
    const m=35+wrap(j*7+sign*speed*t+2.3*Math.sin(j),1904)
    const [x,z,a]=boulevard(m,side*(speed>2?17:sign>0?21:23))
    person(800+j+side*80,x,z,.088,a+(sign<0?Math.PI:0),speed>2?'run':'walk',speed)
   }
   for(let j=0;j<16;j++){
    const m=51+34*j
    if(junction(m))continue
    const [x,z,a]=boulevard(m,side*27)
    person(1000+j+side*16,x,z,.09,a,j%3?'chat':'photo')
    const [X,Z]=boulevard(m+1.27,side*27)
    person(1060+j+side*16,X,Z,.09,a+Math.PI,j%2?'drink':'point')
   }
  }
  for(const side of [-1,1]){
   for(let j=0;j<83;j++){
    const s=wrap(9*j+side*t*1.19,747)+122
    const o=side*(6+34*Math.exp(-(((s-245)/62)**2))+23*Math.exp(-(((s-665)/46)**2)))
    person(1400+j+side*83,1917.4+.294*s+.956*o,887+.956*s-.294*o,.105,side>0?.299:3.44,'walk',1.19)
   }
   for(let j=0;j<24;j++){
    const u=wrap(5*j+side*t*1.24,120)-60
    person(1700+j+side*24,2288.2+.925*u+side*25,2016.6-.379*u+side*61,.117,side>0?1.96:5.1,'walk',1.24)
   }
  }
  for(const [x,z,r] of [[2288.2,2016.6,74],[1917.4,887,15],[1978.3,868.4,14],[1856.3,905.8,14]]){
   for(let i=0;i<18;i++){
    const a=i*2.4
    person(1920+i,x+r*Math.sin(a),z+r*Math.cos(a),.11,a+Math.PI,i%3?'photo':'call')
   }
  }
  traffic(batch,t,visible)
  function bird(id,x,y,z,a,flying){
   const d=visible(x,y,z,1)
   if(!d||d>170)return
   batch.base(x,y,z,a,1+(id%4)*.075)
   pigeon(batch,id,t,flying)
  }
  for(let i=0;i<8;i++){
   const a=i*2.4,r=.35+i*.12
   bird(i,...birdFeet(1.5+r*Math.sin(a),31.84+.72*r*Math.cos(a)),a+Math.sin(t*.8+i)*.45,false)
  }
  function birdFeet(u,v){
   const [x,z]=arc(u,v);return [x,.214,z]
  }
  for(let j=0;j<6;j++){
   const a=j*2.4,r=.3+j*.17
   bird(j,3.65+r*Math.cos(a),.066,-141.15+r*Math.sin(a),a+Math.sin(t+j)*.31,false)
  }
  for(let i=0;i<9;i++){
   const a=t*.37+i*.068
   bird(i,4+Math.sin(a)*26,5.5+1.3*Math.sin(a*3+i*.73),-107+Math.cos(a)*14+i*.56,
    Math.atan2(26*Math.cos(a),-14*Math.sin(a)),true)
  }
  // Broad circuits with staggered phases and alternating flapping/gliding.
  for(const [x,z,r,y,n] of [[...centre,44,9,13],[0,0,103,23,11],[14,-463,30,9,8],[17,-747,25,12,7],[1917,887,42,13,9],[2100,1470,47,19,8],[2288,2016,49,15,12]]){
   for(let j=0;j<n;j++){
    const a=t*(10+j*.08)/r+j*.059+.79,r2=r+Math.sin(j*4)*2.1
    bird(j,x+r2*Math.sin(a),y+2.1*Math.sin(a*3+j*.61),z+r2*Math.cos(a),a+Math.PI/2,true)
   }
  }
  for(let j=0;j<5;j++){
   const a=t*.85+j*.09, u=11*Math.sin(a),v=34+3.5*Math.cos(a)+j*.3
   const [x,z]=arc(u,v)
   bird(50+j,x,3.5+Math.sin(2*a+j)*.55+j*.25,z,angle+Math.atan2(11*Math.cos(a),-3.5*Math.sin(a)),true)
  }
  batch.end()
 }
 return {scene,update,batch}
}
