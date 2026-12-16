import * as T from './vendor/three.js'
// CPU projection for browsers without WebGL. Retain the city and depth buffer
// between camera moves so only moving objects need to be drawn each frame.
export function software(canvas=document.createElement('canvas')){
 const ctx=canvas.getContext('2d',{alpha:false})
 let w,h,img,pixels,z,base,depth
 const pv=new T.Matrix4(),model=new T.Matrix4(),clip=new T.Matrix4(),frustum=new T.Frustum()
 const color=new T.Color(),cube=new T.BoxGeometry(),a=new T.Vector4(),b=new T.Vector4(),c=new T.Vector4()
 const pack=(r,g,b)=>0xff000000|Math.min(255,r)|Math.min(255,g)<<8|Math.min(255,b)<<16
 function size(x,y){
  const scale=Math.min(1,750/Math.max(x,y))
  canvas.style.width=x+'px';canvas.style.height=y+'px'
  w=canvas.width=Math.max(1,Math.round(x*scale));h=canvas.height=Math.max(1,Math.round(y*scale))
  img=ctx.createImageData(w,h);pixels=new Uint32Array(img.data.buffer)
  base=new Uint32Array(w*h);z=new Float32Array(w*h);depth=new Float32Array(w*h)
 }
 function project(p){
  p.x=(1+p.x/p.w)*w*.5;p.y=(1-p.y/p.w)*h*.5;p.z/=p.w
 }
 function tri(A,B,C,tint){
  const left=Math.max(0,Math.ceil(Math.min(A.x,B.x,C.x))),right=Math.min(w-1,Math.floor(Math.max(A.x,B.x,C.x)))
  if(left>right)return
  const top=Math.max(0,Math.ceil(Math.min(A.y,B.y,C.y))),bottom=Math.min(h-1,Math.floor(Math.max(A.y,B.y,C.y)))
  if(top>bottom)return
  const bx=B.x-A.x,by=B.y-A.y,cx=C.x-A.x,cy=C.y-A.y,det=bx*cy-by*cx
  if(Math.abs(det)<.01)return
  const du=cy/det,dv=-by/det,uz=B.z-A.z,vz=C.z-A.z
  for(let y=top;y<=bottom;y++){
   let u=(left-A.x)*du-(y-A.y)*cx/det,v=(left-A.x)*dv+(y-A.y)*bx/det
   for(let i=y*w+left,end=y*w+right;i<=end;i++,u+=du,v+=dv){
    if(u<0||v<0||u+v>1.00001)continue
    const d=A.z+u*uz+v*vz
    if(d>=-1&&d<z[i]){z[i]=d;pixels[i]=tint}
   }
  }
 }
 function face(tint){
  if(a.z< -a.w||b.z< -b.w||c.z< -c.w){
   const poly=[]
   for(const [p,q] of [[a,b],[b,c],[c,a]]){
    const d=p.z+p.w,e=q.z+q.w
    if(d>=0)poly.push(p)
    if((d>=0)!==(e>=0))poly.push(p.clone().lerp(q,d/(d-e)))
   }
   for(const p of poly)project(p)
   for(let i=2;i<poly.length;i++)tri(poly[0],poly[i-1],poly[i],tint)
  }else{project(a);project(b);project(c);tri(a,b,c,tint)}
 }
 function dot(p,r,tint){
  if(p.w<=0||Math.abs(p.z)>p.w)return
  project(p)
  for(let y=Math.max(0,Math.floor(p.y-r));y<=Math.min(h-1,p.y+r);y++){
   for(let x=Math.max(0,Math.floor(p.x-r));x<=Math.min(w-1,p.x+r);x++){
    const i=y*w+x
    if((x-p.x)**2+(y-p.y)**2<=r*r&&p.z<z[i]){pixels[i]=tint;z[i]=p.z}
   }
  }
 }
 function draw(scene,cam,moving){
  const focal=cam.projectionMatrix.elements[5]*h*.5
  for(const o of scene.children){
   if(!o.visible||!o.geometry||o.name==='shade')continue
   if(o.isPoints){
    const {position,spray}=o.geometry.attributes
    if(!spray)continue
    for(let j=0;j<o.geometry.drawRange.count;j++){
     a.set(position.getX(j),position.getY(j),position.getZ(j),1).applyMatrix4(pv)
     dot(a,Math.min(12,Math.max(.82,spray.getX(j)*focal*.47/a.w)),spray.getZ(j)>.5?0xfffffaf0:0xfff6e0ab)
    }
    continue
   }
   if(!o.isMesh||o.material.isShaderMaterial||!frustum.intersectsObject(o))continue
   const g=moving?cube:o.geometry,pos=g.attributes.position,ind=g.index?.array,norm=g.attributes.normal
   const count=ind?ind.length:pos.count
   for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
    if(o.isInstancedMesh){o.getMatrixAt(k,model);model.premultiply(o.matrixWorld)}
    else model.copy(o.matrixWorld)
    clip.multiplyMatrices(pv,model)
    const e=clip.elements
    if(o.isInstancedMesh&&(e[15]<=0||Math.abs(e[12])>e[15]*1.3||Math.abs(e[13])>e[15]*1.4))continue
    if(o.instanceColor)o.getColorAt(k,color)
    else color.copy(o.material.color)
    if(o.material.color.getHex()===0xffffff&&!o.instanceColor&&o.material.map)color.set(0xd8c9b1)
    let rgb=color.getHex()
    if(o.material.alphaTest||moving&&o.name==='oval'){
     const r=focal*model.getMaxScaleOnAxis()/e[15]*(moving?1:.36)
     dot(a.set(e[12],e[13],e[14],e[15]),Math.max(.6,Math.min(80,r)),pack(rgb>>16,rgb>>8&255,rgb&255))
     continue
    }
    if(o.isInstancedMesh&&model.getMaxScaleOnAxis()*focal/e[15]<.65)continue
    for(let j=0;j<count;j+=3){
     const i=ind?ind[j]:j
     a.fromBufferAttribute(pos,i);a.w=1;a.applyMatrix4(clip)
     b.fromBufferAttribute(pos,ind?ind[j+1]:j+1);b.w=1;b.applyMatrix4(clip)
     c.fromBufferAttribute(pos,ind?ind[j+2]:j+2);c.w=1;c.applyMatrix4(clip)
     if(Math.max(a.w,b.w,c.w)<=0)continue
     if(o.material.vertexColors)rgb=color.fromBufferAttribute(g.attributes.color,i).getHex()
     const light=norm?.86+.13*Math.abs(norm.getY(i))+.09*norm.getX(i):1
     face(pack((rgb>>16)*light,(rgb>>8&255)*light,(rgb&255)*light))
    }
   }
  }
 }
 function frame(city,life,camera,refresh){
  pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  frustum.setFromProjectionMatrix(pv)
  if(refresh){
   city.updateMatrixWorld()
   for(let y=0;y<h;y++)pixels.fill(pack(140+95*y/h,193+50*y/h,229),y*w,(y+1)*w)
   z.fill(1)
   draw(city,camera,false)
   base.set(pixels);depth.set(z)
  }else{pixels.set(base);z.set(depth)}
  draw(life,camera,true)
  ctx.putImageData(img,0,0)
 }
 return {frame,domElement:canvas,shadowMap:{},capabilities:{},setPixelRatio(){},setSize:size,getContext:()=>({isContextLost:()=>false})}
}
