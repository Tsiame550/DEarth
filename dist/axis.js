import * as T from './vendor/three.js'
import {palace,lawns,plazas,ponds,roads} from './axis-data.js'
export function landmarks({scene,box,v,beam,grain}){
 const limestone=0xe0cbaa,gold=0xd5a54a,bronze=0x305653
 const triangle=(out,a,b,c)=>out.push(...a,...b,...c)
 function mesh(out,color,shine=.86,texture=false){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(out,3))
  if(texture){
   const uv=[]
   for(let i=0;i<out.length;i+=3)uv.push(out[i]/13,out[i+2]/13)
   g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  }
  g.computeVertexNormals()
  const obj=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:shine,map:texture?grain(1,1,1):null,side:T.DoubleSide}))
  obj.receiveShadow=true;scene.add(obj)
  return obj
 }
 function area(records,y,color,shine=.86){
  const points=[]
  for(const [ring,holes] of records){
   const paths=[ring,...holes].map(p=>p.slice(0,-1).map(([x,z])=>new T.Vector2(x,z)))
   const flat=paths.flat().map(p=>[p.x,y,p.y])
   for(const f of T.ShapeUtils.triangulateShape(paths[0],paths.slice(1)))triangle(points,...f.map(i=>flat[i]))
  }
  mesh(points,color,shine,true)
 }
 const paths=[],streets=[]
 for(const [width,line] of roads){
  const y=width<3?.093:.11
  let prev
  for(let i=0;i<line.length;i++){
   const [x,z]=line[i],a=line[i-1]||line[i],b=line[i+1]||line[i]
   const angle=Math.atan2(b[1]-a[1],b[0]-a[0])
   const pair=[-width/2,width/2].map(w=>[x+w*Math.sin(angle),y,z-w*Math.cos(angle)])
   if(prev)(width<3?paths:streets).push(...prev[0],...prev[1],...pair[0],...pair[0],...pair[1],...prev[1])
   prev=pair
  }
 }
 mesh(paths,0xd5c7ac,.9,true);mesh(streets,0x66686b,.9,true)
 area(plazas,.08,0xcdbfa9);area(lawns,.084,0x779557)
 area(ponds.filter(([r])=>r.some(([x,z])=>z>2600||x<1100)),.036,0x527a80,.32)
 area(ponds.filter(([r])=>!r.some(([x,z])=>z>2600||x<1100)),.188,0x4d9f9d,.28)
 const solid=(g,x,y,z,color)=>{
  const o=new T.Mesh(g,new T.MeshStandardMaterial({color,roughness:.62}))
  o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;scene.add(o)
  return o
 }
 const cyl=(x,y,z,r,R,h,color,n=32)=>solid(new T.CylinderGeometry(r,R,h,n),x,y,z,color)
 function square(x,z,size,depth,angle,y,color){
  box(v(x,y-.11,z),size,.22,depth,color,new T.Quaternion().setFromAxisAngle(v(0,1,0),angle))
 }
 square(1917.4,887,251,147,.30,.064,0xc6b8a0)
 for(const [x,z] of [[1978.3,868.4],[1856.3,905.8]]){
  cyl(x,.31,z,10,10.5,.5,limestone)
  cyl(x,.58,z,9.6,9.6,.13,0x438d95)
  cyl(x,2.6,z,.55,1.45,4.8,bronze)
  for(const [y,r] of [[3.25,4],[5.1,2.1],[6.6,.8]]){
   cyl(x,y,z,r,.54,.94,bronze)
   cyl(x,y+.48,z,r,r,.12,gold)
  }

 }
 for(const side of [-1,1])for(let i=-5;i<=5;i++){
  const d=side*26,u=i*20
  const a=1917.4+.955*u+.295*d,b=887-.295*u+.955*d
  box(v(a,.56,b),.78,1,.78,bronze)
  box(v(a,3.44,b),.22,5.8,.22,bronze)
  for(const h of [1.1,5.4,6.18])box(v(a,h,b),.39,.17,.39,gold)
  for(const k of [-1,0,1]){
   const p=v(a+k*.76,6.1+(k?0:1),b)
   beam(v(a,5.35,b),p,.115,bronze)
   box(p,.46,.74,.46,0xffefc4)
   box(p.clone().add(v(0,.42,0)),.57,.12,.57,bronze)
  }
 }
 const x=1917.4,z=887
 for(const [y,w,h,c] of [[.5,8,.9,limestone],[1.3,6,.8,0xb69b76],[3.55,4.6,3.8,0xba9270],[5.6,5,.42,gold]]){
  box(v(x,y,z),w,h,w,c,new T.Quaternion().setFromAxisAngle(v(0,1,0),.30))
 }
 for(const [y,r,R,h,c] of [[16.35,1.14,1.85,21.1,0xbe8864],[28.05,0,1.15,2.3,gold]]){
  cyl(x,y,z,r,R,h,c,4).rotation.y=.30+Math.PI/4
 }
 // Three vaulted openings of the Arc du Carrousel.
 const orientation=new T.Quaternion().setFromAxisAngle(v(0,1,0),.30)
 const block=(u,y,t,w,h,d,c)=>box(v(2199.6+u*.955+t*.295,y,1804.5+t*.955-u*.295),w,h,d,c,orientation)
 block(0,12.8,0,23,2.6,7.4,limestone)
 block(0,14.35,0,24,.55,8,0xf0dec5)
 block(0,15.7,0,17,2.2,6,limestone)
 block(0,17,0,13,.54,6,bronze)
 for(const side of [-1,1]){
  for(const u of [4.6,10.1]){
   block(side*u,5.75,0,2.9,11.5,7,limestone)
   for(const f of [-1,1]){
    block(side*u,5.7,f*3.65,.8,10,.74,0xa77461)
    block(side*u,10.9,f*3.65,1.24,.5,1.1,0xf2dfbb)
   }
  }
 }
 for(const u of [-7.35,0,7.35]){
  const r=u?1.31:3.16
  for(let j=0;j<28;j++){
   const dx=r*((j+.5)/14-1),h=11.55-(u?5.7:7.4)-Math.sqrt(r*r-dx*dx)
   block(u+dx,11.55-h/2,0,r/14+.012,h,7,limestone)
  }
 }
 // Cour Napoléon. The footprint and courtyard openings follow the map.
 square(2288,2016,258,238,.389,.074,0xd9ccb6)
 area(palace,26,0x565f6a)
 const wall=[],windows=[]
 for(const ring of [palace[0][0],...palace[0][1]]){
  for(let i=1;i<ring.length;i++){
   const [x,z]=ring[i-1],[X,Z]=ring[i],l=Math.hypot(X-x,Z-z)
   if(!l)continue
   const p=(s,y,d=0)=>[x+((X-x)*s+(Z-z)*d)/l,y,z+((Z-z)*s-(X-x)*d)/l]
   const face=(arr,a,b,c,d)=>arr.push(...a,...b,...c,...a,...c,...d)
   face(wall,p(0,0),p(l,0),p(l,26),p(0,26))
   if(l<2.6)continue
   const q=new T.Quaternion().setFromAxisAngle(v(0,1,0),-Math.atan2(Z-z,X-x))
   for(const y of [1,8,18.8,22])box(v(...p(l/2,y)),l,.5,1.05,limestone,q)
   box(v(...p(l/2,24.3)),l,4.1,.62,0x566371,q)
   const n=Math.max(1,Math.round(l/3.7))
   for(let j=0;j<n;j++){
    const s=l*(j+.5)/n,w=l/n*.22
    for(const side of [-.07,.07])for(const [y,h] of [[2,4.2],[9.4,6.8],[19.4,1.9]])
     face(windows,p(s-w,y,side),p(s+w,y,side),p(s+w,y+h,side),p(s-w,y+h,side))
    box(v(...p(s-w*1.7,12.8)),.44,8.9,.93,0xf2e2c8,q)
   }
  }
 }
 mesh(wall,0xd5b893).castShadow=true;mesh(windows,0x344654)
 // Diamond lattice with separate glass panels and structural edges.
 function pyramid(x,z,r,h,n){
  const A=.389,co=Math.cos(A),si=Math.sin(A)
  const base=(s,t)=>v(x+r*(s*co+t*si),.21,z+r*(t*co-s*si))
  const peak=v(x,h,z),corners=[base(-1,-1),base(-1,1),base(1,1),base(1,-1)]
  const glass=[]
  for(let j=0;j<4;j++){
   const a=corners[j],b=corners[(j+1)%4]
   triangle(glass,a.toArray(),b.toArray(),peak.toArray())
   beam(a,peak,.18,0x32404c)
   for(let k=1;k<n;k++){
    const t=k/n
    beam(a.clone().lerp(b,t),a.clone().lerp(peak,t),.062,0x314552)
    beam(b.clone().lerp(a,t),b.clone().lerp(peak,t),.062,0x314552)
   }
  }
  Object.assign(mesh(glass,0x67a5b9,.17).material,{transparent:true,opacity:.66,depthWrite:false})
 }
 pyramid(2288.2,2016.6,17.7,21.8,18)
 for(const [a,b] of [[2246.3,2034.2],[2305.8,2059.1],[2330,1999]])pyramid(a,b,4,5,5)
}
