import * as T from './vendor/three.js'
import pools from './pools.js'
export function chaillot({scene,box,v,grain,random}){
 const cream=0xe4d3b8,trim=0xf4e6cb,bronze=0x796b4b
 const base=(x,z,w,d,y,c=cream)=>box(v(x,y/2,z),w,y,d,c)
 base(11,-463,68,161,.21)
 base(14,-650,96,76,13)
 for(let i=0;i<72;i++){
  const h=.33+i*.176
  base(14,-543-i*.97,57,1,h,i%12===0?trim:cream)
  for(const s of [-1,1])base(14+s*29,-543-i*.97,1.5,1,h+.9)
 }
 for(const s of [-1,1]){
  for(let i=0;i<7;i++){
   const x=12+s*36,z=-411-i*18
   base(x,z,3,3,1.2)
   base(x,z,.21,.21,5,bronze)
   box(v(x,5,z),.8,1,.8,trim)
   box(v(x,5.55,z),1,.12,1,bronze)
  }
  for(let j=0;j<3;j++)base(12+s*(42+j*6),-462,2.8,112,1.1,0x3d5627)
 }
 const surface=new T.MeshStandardMaterial({color:0x56b6bf,map:grain(1,1,2),roughness:.22,side:T.DoubleSide})
 for(const ring of pools){
  const path=ring.slice(0,-1).map(([x,z])=>new T.Vector2(x,-z))
  const geo=new T.ShapeGeometry(new T.Shape(path))
  const uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/9,uv.getY(i)/9)
  const mesh=new T.Mesh(geo,surface)
  mesh.rotation.x=-Math.PI/2
  mesh.position.y=.43
  scene.add(mesh)
  for(let i=1;i<ring.length;i++){
   const [x,z]=ring[i-1],[X,Z]=ring[i]
   box(v((x+X)/2,.33,(z+Z)/2),Math.hypot(X-x,Z-z)+.22,.68,.58,trim,new T.Quaternion().setFromAxisAngle(v(0,1,0),-Math.atan2(Z-z,X-x)))
  }
 }
 return function palace(h,ring){
  if(h!==30||ring.length<100||ring[0][1]>-540||Math.abs(ring[0][0])>230)return false
  const shape=new T.Shape(ring.slice(0,-1).map(([x,z])=>new T.Vector2(x,-z)))
  const wing=new T.Mesh(new T.ExtrudeGeometry(shape,{depth:30,bevelEnabled:false}),new T.MeshStandardMaterial({color:cream}))
  wing.rotation.x=-Math.PI/2
  wing.castShadow=wing.receiveShadow=true
  scene.add(wing)
  for(let i=1;i<ring.length;i++){
   const [x,z]=ring[i-1],[X,Z]=ring[i],len=Math.hypot(X-x,Z-z)
   const q=new T.Quaternion().setFromAxisAngle(v(0,1,0),-Math.atan2(Z-z,X-x))
   function detail(t,y,w,height,d,c){box(v(x+t*(X-x),y,z+t*(Z-z)),w,height,d,c,q)}
   for(const y of [4,11,27,30])detail(.5,y,len+.3,.65,1.4,trim)
   const count=Math.round(len/4)
   for(let j=0;j<count;j++){
    const t=(j+.5)/count
    detail(t,19,len/count*.51,13,.25,0x45525a)
    detail(t,7.5,len/count*.55,5,.25,0x394753)
    detail(j/count,19,.9,15,1.8,trim)
    for(const y of [16,20,24])detail(t,y,len/count*.53,.16,.32,bronze)
   }
  }
  return true
 }
}
