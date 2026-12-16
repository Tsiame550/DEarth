import {plantings} from './axis-data.js'
import {champsTrees} from './champs-data.js'
import {batches} from './batches.js'
import * as T from './vendor/three.js'
import {planting} from './etoile-data.js'
import {avenueTrees} from './square-data.js'
import {inventory} from './trees.js'
import {pondRings,pavilionRings,plinthRings} from './grounds.js'
const excluded=[...pondRings,...plinthRings,...pavilionRings]
function inside([x,z],ring){
 let hit=false
 for(let i=1;i<ring.length;i++){
  const [a,b]=ring[i-1],[c,d]=ring[i]
  if((b>z)!=(d>z)&&x<a+(z-b)*(c-a)/(d-b))hit=!hit
 }
 return hit
}
// Preserve the surveyed trunk positions, including avenue trees set in paving.
// Omit inventory points that conflict with a footprint or the mapped shoreline.
export const localTrees=inventory.filter(p=>!excluded.some(r=>inside(p,r)))

export function plant({scene,random,grain,mobile}){
 const trees=localTrees.concat(avenueTrees,planting,champsTrees,plantings)
 // Prior illustrative planting outside the surveyed area in this model.
 for(const side of [-1,1]){
  for(let row=0;row<3;row++)for(let i=16;i<=49;i++){
   trees.push([side*(104+row*12+random()*2),i*12+row*4+random()*2,14+random()*6,180,'Tilia'])
  }
  for(let i=0;i<46;i++){
   const x=14+side*(64+random()*118),z=-378-random()*158
   if(z>-510||Math.abs(x)<89)trees.push([x,z,10+random()*9,150,'Platanus'])
  }
 }
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const ctx=canvas.getContext('2d')
 for(let i=0;i<95;i++){
  const angle=random()*Math.PI*2,r=90*Math.sqrt(random())
  const x=128+r*Math.cos(angle),y=128+r*Math.sin(angle)
  for(let j=0;j<54;j++){
   const a=random()*6.283,d=random()*32
   const tone=28+i*.31+random()*34
   ctx.fillStyle='hsl(81 32% '+tone+'%)'
   ctx.beginPath()
   ctx.ellipse(x+d*Math.cos(a),y+d*Math.sin(a),2+random()*6,1.8+random()*3,random()*Math.PI,0,Math.PI*2)
   ctx.fill()
  }
 }
 const leaves=new T.CanvasTexture(canvas)
 leaves.colorSpace=T.SRGBColorSpace
 const dummy=new T.Object3D(),branches=[],sprays=[],tones=[],up=new T.Vector3(0,1,0)
 function limb(a,b,r){
  const axis=b.clone().sub(a)
  dummy.position.copy(a).lerp(b,.5)
  dummy.scale.set(r,axis.length()+r*.24,r)
  dummy.quaternion.setFromUnitVectors(up,axis.normalize())
  dummy.updateMatrix()
  branches.push(dummy.matrix.clone())
 }
 for(const [x,z,height,circumference,genus] of trees){
  const cypress=['Taxus','Thuja','Platycladus','Torreya'].includes(genus)
  const pine=['Pinus','Cedrus','Taxodium'].includes(genus)
  const h=height||8
  const trunk=circumference?circumference/(200*Math.PI):h*.016
  const spread=Math.min(6.8,h*(cypress?.2:pine?.27:.36),1.8+trunk*15)
  const v=(x,y,z)=>new T.Vector3(x,y,z)
  const fork=v(x+random()*.4-.2,h*(cypress?.08:.24),z+random()*.4-.2)
  const leader=fork.clone().add(v(.3,h*.48,-.3))
  limb(fork,leader,trunk*.8)
  limb(v(x,0,z),fork,trunk*1.22)
  const hue=pine||cypress?.275:genus==='Ginkgo'?.145:genus==='Platanus'?.205:.225
  const tint=new T.Color().setHSL(hue+random()*.054,.35,(pine||cypress?.35:.43)+random()*.23)
  const close=(Math.abs(x)<145&&Math.abs(z)<130)||z<-675
  const count=x>275&&z<-720?8:close?12:7
  for(let j=0;j<count;j++){
   const t=j/count,a=j*2.4+random()*.55,r=spread*(pine||cypress?1-t:Math.sqrt(1-t))*.81
   const tip=v(x+r*Math.cos(a),h*((cypress?.22:.44)+t*(cypress?.64:.42)+random()*.07),z+r*Math.sin(a))
   const joint=fork.clone().lerp(leader,t*.8)
   const bend=joint.clone().lerp(tip,.49).add(v(random()-.5,.08*h,random()-.5))
   limb(joint,bend,trunk*.45)
   limb(bend,tip,trunk*.24)
   for(let k=0;k<(close&&x<275?3:2);k++){
    dummy.position.copy(tip).add(v(random()-.5,random()-.5,random()-.5).multiplyScalar(spread*.5))
    dummy.rotation.set(k===0?Math.PI/2:random()*Math.PI,random()*Math.PI,k===0?0:random()*Math.PI,'YXZ')
    const size=spread*(1+random()*.38)
    dummy.scale.set(size,size,1)
    dummy.updateMatrix()
    sprays.push(dummy.matrix.clone())
    tones.push(tint.clone().multiplyScalar(.44+t*.72+random()*.2))
   }
  }
 }
 batches(scene,new T.CylinderGeometry(.65,1,1,mobile?5:7,1,true),new T.MeshStandardMaterial({color:0x947e67,map:grain(1,1,12)}),branches)
 batches(scene,new T.PlaneGeometry(),new T.MeshLambertMaterial({map:leaves,side:T.DoubleSide,alphaTest:.32}),sprays,tones)
}
