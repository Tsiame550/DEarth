import * as T from './vendor/three.js'

const tau=2*Math.PI
const fraction=x=>x-Math.floor(x)
export function fountains(scene,mobile){
 const groups=[]
 let seed=396
 const random=()=>((seed=seed*16807%2147483647)/2147483647)
 function basin(x,z,r){
  const centre=new T.Vector3(x,4,z),bounds=new T.Sphere(centre,r)
  const jets=[]
  function jet(x,y,z,X,Y,Z,rise,phase,width,count,splash=true){
   const seconds=Math.sqrt(2*rise/9.81)+Math.sqrt(2*(rise+y-Y)/9.81)
   const drops=[]
   for(let i=0;i<Math.ceil(count*(mobile?.65:1));i++){
    const mist=random()<.33
    const a=random()*tau,spread=random()*(mist?4.4:1)
    drops.push([i/count+random()*.001,Math.cos(a)*spread,Math.sin(a)*spread,
     (mist?.44:1)*(.8+random()*.65),mist?.39:.82,random()])
   }
   // Distribute launch times evenly even at reduced particle counts.
   drops.forEach((d,i)=>d[0]=(i+random()*.7)/drops.length)
   jets.push({x,y,z,X,Y,Z,phase,seconds,width,drops,splash})
  }
  groups.push({jets,bounds})
  return jet
 }
 const jet=basin(11,-465,65)
 for(let i=0;i<20;i++){
  const x=2+i*.99
  jet(x,.58,-501,x,.45,-463,7.6,i*.22,.24,530)
 }
 for(const side of [-1,1])for(let i=0;i<10;i++){
  const x=11+side*8,z=-421-i*8
  jet(x,.56,z,x,.45,z+1.2,4+i*.55,i*.58,.225,265)
 }
 for(const [x,z] of [[1978.3,868.4],[1856.3,905.8]]){
  const send=basin(x,z,15)
  for(let j=0;j<24;j++){
   const a=j*tau/24,c=Math.cos(a),s=Math.sin(a)
   const stream=(r,y,R,Y,h,w,n,foam)=>send(x+r*c,y,z+r*s,x+R*c,Y,z+R*s,h,a,w,n,foam)
   if(j%2===0)stream(7,.82,2,3.83,4.1,.133,180,false)
   stream(4,3.84,4.88,.66,.04,.15,76,true)
   stream(2.1,5.69,2.85,3.85,.045,.114,54,false)
  }
 }
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,uniforms:{heightPx:{value:1}},
  vertexShader:`attribute vec3 spray;
   uniform float heightPx;
   varying vec2 style;
   void main(){
    gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
    float pixels=heightPx*projectionMatrix[1][1]*spray.x/(2.*max(.01,gl_Position.w));
    gl_PointSize=clamp(pixels,1.,45.);
    style=vec2(spray.y*min(1.,pixels),spray.z);
   }`,
  fragmentShader:`varying vec2 style;
   void main(){
    vec2 uv=gl_PointCoord-.5;
    float r=dot(uv,uv);
    if(r>.25)discard;
    vec3 tint=mix(vec3(.27,.64,.81),vec3(.95,1.,1.),style.y);
    gl_FragColor=vec4(tint,style.x*(1.-smoothstep(.02,.25,r)));
    #include <colorspace_fragment>
   }`
 })
 for(const g of groups){
  const size=g.jets.reduce((n,j)=>n+j.drops.length+104,0)
  const geo=new T.BufferGeometry()
  for(const key of ['position','spray'])geo.setAttribute(key,new T.BufferAttribute(new Float32Array(size*3),3).setUsage(T.DynamicDrawUsage))
  geo.boundingSphere=g.bounds
  g.mesh=new T.Points(geo,material)
  g.mesh.name='Fountain spray'
  g.mesh.renderOrder=4
  scene.add(g.mesh)
 }
 const frustum=new T.Frustum(),pv=new T.Matrix4()
 function update(t,camera,height){
  material.uniforms.heightPx.value=height
  frustum.setFromProjectionMatrix(pv.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  for(const {mesh,bounds,jets} of groups){
   mesh.visible=frustum.intersectsSphere(bounds)&&camera.position.distanceTo(bounds.center)<680
   if(!mesh.visible)continue
   const {position,spray}=mesh.geometry.attributes
   let n=0
   function dot(x,y,z,size,opacity,light){
    position.setXYZ(n,x,y,z);spray.setXYZ(n++,size,opacity,light)
   }
   for(const {x,y,z,X,Y,Z,phase,seconds,width,drops,splash} of jets){
    // Every parcel has a launch time. Pressure changes propagate downstream.
    for(const [offset,u,v,scale,opacity,light] of drops){
     const f=fraction(t/seconds+offset),launch=t-f*seconds
     const pressure=1+.16*Math.sin(1.78*launch-phase)+.032*Math.sin(7*launch+phase)
     const radius=width*(.14+.64*f*f)
     const arch=4.905*seconds*seconds*f*(1-f)
     dot(x+(X-x)*f+u*radius,y+(Y-y)*f+arch*pressure+v*radius*f*(1-f),
      z+(Z-z)*f+v*radius,width*scale*(1+.43*f),opacity,.32+.68*light)
    }
    if(!splash)continue
    for(let j=0;j<40;j++){
     const a=j*2.4+phase,f=fraction(t*2.35+j*.618+phase)
     const r=width*(.4+f*(2+j%5))
     dot(X+Math.cos(a)*r,Y+width*8*f*(1-f),Z+Math.sin(a)*r,width*.56,.76,.95)
    }
    for(let i=0;i<2;i++){
     const f=fraction(t*.89+i*.5+phase),r=width*(.8+6*f)
     for(let j=0;j<32;j++){
      const a=tau*j/32
      dot(X+r*Math.cos(a),Y+.01,Z+r*Math.sin(a),width*(.6+f),.55*(1-f),.86)
     }
    }
   }
   mesh.geometry.setDrawRange(0,n)
   position.needsUpdate=spray.needsUpdate=true
  }
 }
 return {update,groups}
}
