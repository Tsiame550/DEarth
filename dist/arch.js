import * as T from './vendor/three.js'

// Local U runs along the broad facade, V towards the Champs-Élysées.
// Dimensions in metres. Cross-vault radii follow the two opening widths.
export const centre=[1291.8,-1144.6]
export const angle=.304
export function arch({scene,box,v}){
 const base=new T.Quaternion().setFromAxisAngle(v(0,1,0),angle)
 const at=(x,y,z)=>v(x,y+.22,z).applyQuaternion(base).add(v(centre[0],0,centre[1]))
 const warm=0xd6c4aa, light=0xe7d9c2, cut=0xb39f85, shade=0x9c8b74, dark=0x524b44
 const stone=(x,y,z,w,h,d,col=warm,roll=0,side=false)=>{
  const q=base.clone()
  if(side)q.multiply(new T.Quaternion().setFromAxisAngle(v(0,1,0),Math.PI/2))
  if(roll)q.multiply(new T.Quaternion().setFromAxisAngle(v(0,0,1),roll))
  box(at(x,y,z),w,h,d,col,q)
 }
 const positions=[],normals=[],colors=[]
 function merge(geo,color){
  if(geo.index)geo=geo.toNonIndexed()
  geo.applyQuaternion(base)
  geo.translate(centre[0],.22,centre[1])
  const tint=new T.Color(color)
  positions.push(...geo.attributes.position.array)
  normals.push(...geo.attributes.normal.array)
  for(let i=0;i<geo.attributes.position.count;i++)colors.push(tint.r,tint.g,tint.b)
  geo.dispose()
 }
 function ellipsoid(x,y,z,w,h,d,roll,col){
  const form=new T.SphereGeometry(1,9,7)
  form.scale(w,h,d);form.rotateZ(roll);form.translate(x,y,z)
  merge(form,col)
 }
 const half=22.41,depth=11.105,r=7.31,small=4.22
 const width=half-r,mid=r+width/2
 const signs=[-1,1]
 // The intrados uses an actual semicircular cutout. Each secondary
 // vault terminates at the wall of the main passage.
 function vault(rad,spring,top,length,x,side){
  const path=new T.Shape()
  path.moveTo(-rad,top);path.lineTo(-rad,spring)
  path.absarc(0,spring,rad,Math.PI,0,true)
  path.lineTo(rad,top);path.closePath()
  const geom=new T.ExtrudeGeometry(path,{depth:length,bevelEnabled:false,curveSegments:28})
  geom.translate(0,0,-length/2)
  if(side)geom.rotateY(Math.PI/2)
  geom.translate(x,0,0)
  merge(geom,warm)
  const count=side?23:35
  for(let j=0;j<count;j++){
   const a=Math.PI*(j+.5)/count
   const dist=rad+(side?.42:.62)
   const u=dist*Math.cos(a),y=spring+dist*Math.sin(a)
   for(const s of signs){
    const pos=s*(length*.5+.064)
    stone(side?x+pos:u,y,side?-u:pos,side?.85:1.25,Math.PI*dist/count*.96,.22,j%4?light:warm,a,side)
   }
   if(j%2===0){
    for(let k=-Math.floor(length/3);k<=Math.floor(length/3);k++){
     const pos=k*1.37,xx=(rad-.055)*Math.cos(a),yy=spring+(rad-.055)*Math.sin(a)
     stone(side?x+pos:xx,yy,side?-xx:pos,.14,.83,1.1,cut,a,side)
     stone(side?x+pos:xx,yy,side?-xx:pos,.17,.56,.81,warm,a,side)
    }
   }
  }
 }
 vault(r,29.19-r,33,depth*2,0,false)
 for(const s of signs){
  vault(small,18.68-small,33,width,s*mid,true)
  for(const t of signs){
   const x=s*mid,z=t*(depth+small)*.5
   stone(x,16.5,z,width,33,depth-small)
   stone(s*(half+.1),26.9,z,.24,6.7,5.4,cut)
   stone(s*(half+.23),26.9,z,.16,6.1,4.9,light)
   for(let j=0;j<6;j++)stone(s*(half+.32),28.47-j*.54,z,.055,.11,3.25-j*.14,cut)
   for(let j=0;j<3;j++)stone(s*(half+.07),19.73-j*.57,z,.16,.21,4.13,light)
   for(const [y,h,offset,c] of [[.42,.84,.44,cut],[1.04,.4,.31,light],[1.41,.31,.19,warm],[14.27,.36,.23,light]]){
    stone(x,y,z,width+offset,h,depth-small+offset,c)
   }
   // Masonry joins are broken at the small vault opening.
   for(let i=2;i<=23;i++){
    const y=.86*i
    stone(x,y,t*(depth+.012),width,.027,.03,cut)
    stone(s*(half+.015),y,z,.04,.026,depth-small,cut)
   }
   if(t>0)stone(x,21.65,0,width+.35,.6,depth*2+.58,light)
   if(t>0)stone(x,22.08,0,width+.25,.25,depth*2+.45,cut)
   // Relief groups on a projecting plinth. The individual forms are
   // abstractions of the sculptural masses, not replicas of the artworks.
   stone(x,1.15,t*(depth+1.04),10,2.3,2.4,cut)
   stone(x,2.39,t*(depth+1.2),10.6,.3,2.85,light)
   stone(x,10.3,t*(depth+.16),9.8,15.5,.4,cut)
   for(const m of signs){
    stone(x+m*5.18,10.62,t*11.38,.25,16.3,.55,light)
    stone(x+m*5.5,10.62,t*11.25,.13,16.3,.34,cut)
    if(m===-1)continue
    // Shallow decorative fans sit in the spandrels on both end facades.
    for(let j=0;j<6;j++){
     ellipsoid(s*(5.85-j*.69),28.1+j*.59,t*11.29,.22,1.3,.19,s*(.71+j*.055),j%2?warm:light)
    }
   }
   for(let i=-2;i<=2;i++){
    const a=i*.138*s*t,b=x+1.78*i,h=4.4+(2-Math.abs(i))*.91+Math.sin(i*2.4+s+t)*.82
    const d=t*(depth+1.1+.44*Math.cos(i))
    ellipsoid(b,3.8+h*.39,d,1.18,h*.57,.92,a,warm)
    for(let n=-2;n<=2;n++)ellipsoid(b+n*.36,4.86+h*.22,d+t*.77,.18,1.5+.24*n,.23,a+n*.1,light)
    if(i%2)ellipsoid(b,5.8,d+t*.94,1.19,1.31,.3,.38*i,cut)
    ellipsoid(b-h*.35*a,4.27+h*.78,d,.64,.81,.69,0,light)
    for(const m of signs){
     ellipsoid(b+m*.95,4.35+h*.5,d,.39,h*.4,.49,m*.54+a,light)
     ellipsoid(b+m*.49,3.68,d,.45,1.44,.62,m*.19,light)
    }
   }
   ellipsoid(x,13.2,t*12.38,1.53,3.55,.94,-.24*s,light)
   ellipsoid(x+.6*s,16.9,t*12.46,.84,.97,.73,0,warm)
   for(const m of signs)for(let j=0;j<6;j++){
    ellipsoid(x+m*(2.1+j*.26),13.3+j*.58,t*(11.8+.11*j),.32,2.41,.42,-m*(1.16-.055*j),j%2?warm:light)
   }
   stone(x,27.32,t*11.22,11.9,5.8,.25,cut)
   for(let i=-6;i<=6;i++){
    ellipsoid(x+i*.83,26.9+.55*Math.cos(i),t*11.53,.57,1.8,.36,.22*Math.sin(i),warm)
    ellipsoid(x+i*.83,28.65+.55*Math.cos(i),t*11.56,.34,.42,.3,0,light)
   }
   stone(x,30.46,t*11.35,12.56,.31,.75,light)
   stone(x,24.28,t*11.35,12.56,.31,.75,light)
  }
 }
 // Entablature, frieze, modillions and shield panels.
 stone(0,40.54,0,44.82,15.08,22.21)
 for(const [y,w,h,c] of [[32.6,.55,.48,light],[33.15,.18,.46,cut],[36.2,.7,.45,light],[36.77,1,.35,warm],[37.78,1.51,.63,light],[38.26,1.11,.29,cut],[39,.45,.52,light],[46.32,.43,.5,light],[47.36,.94,.4,cut],[47.81,1.23,.6,light],[48.33,.22,.45,warm]]){
  stone(0,y,0,44.82+2*w,h,22.21+2*w,c)
 }
 for(const s of signs)for(const side of [false,true]){
  const n=side?5:10,L=side?depth:half,D=side?half:depth
  const front=(u,y,d,w,h,b,c,a=0)=>stone(side?s*(D+d):u,y,side?-u:s*(D+d),w,h,b,c,a,side)
  for(let j=0;j<n;j++){
   const u=(j+.5)*2*L/n-L
   front(u,42.69,.1,3.92,6.51,.24,cut)
   front(u,42.69,.23,3.58,6.16,.18,warm)
   front(u,43.18,.37,2.2,2.6,.22,light)
   front(u,41.86,.36,1.52,1.52,.2,light,Math.PI*.25)
   front(u,44.79,.44,2.78,.26,.29,light)
  }
  for(let j=0;j<n*5;j++){
   const u=(j+.5)*2*L/(n*5)-L
   front(u,37.23,.52,.47,.74,.98,light)
   front(u,34.6,.12,.64,1.4+Math.cos(j*1.8)*.55,.38,warm,Math.sin(j)*.27)
   front(u,49.04,-.45,.077,1.02,.1,dark)
  }
  front(0,49.48,-.45,L*2,.12,.14,dark)
 }
 // Memorial slab and a small eternal flame on the central axis.
 stone(.22,.09,7.73,2.1,.18,3.25,dark)
 for(const side of signs){
  stone(.22+side*1.17,.071,7.73,.21,.14,3.74,cut)
  stone(.22,.071,7.73+side*1.76,2.14,.14,.21,cut)
 }
 for(let j=0;j<6;j++)stone(.22,.189,7.42+j*.22,j===5?.59:1.42,.016,.043,0xbca574)
 stone(.22,.24,6.5,1.31,.16,1.31,0xb08852)
 ellipsoid(.22,.52,6.5,.14,.35,.14,-.2,0xff9b25)
 const geo=new T.BufferGeometry()
 for(const [name,arr] of [['position',positions],['normal',normals],['color',colors]])geo.setAttribute(name,new T.Float32BufferAttribute(arr,3))
 const archMesh=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.89}))
 archMesh.castShadow=archMesh.receiveShadow=true
 scene.add(archMesh)
}
