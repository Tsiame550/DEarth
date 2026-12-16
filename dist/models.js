// A small, shared set of meshes. Only transforms and colours change per frame.
import * as T from './vendor/three.js'
const v=(...p)=>new T.Vector3(...p)
const up=v(0,1,0)
function sections(rings,n=12,power=1){
 const pos=[],indices=[]
 for(let j=0;j<rings.length;j++){
  const [y,rx,rz,z=0]=rings[j]
  const curve=a=>Math.sign(a)*Math.pow(Math.abs(a),power)
  for(let i=0;i<n;i++){
   const t=i*2*Math.PI/n
   pos.push(rx*curve(Math.cos(t)),y,z+rz*curve(Math.sin(t)))
   if(j){
    const a=(j-1)*n+i,b=(j-1)*n+(i+1)%n
    indices.push(a,a+n,b,b,a+n,b+n)
   }
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 geo.setIndex(indices)
 geo.computeVertexNormals()
 return geo
}
export function workshop(scene){
 const sizes={
  oval:[new T.SphereGeometry(1,10,7),5200],
  block:[new T.BoxGeometry(),4400],
  rod:[new T.CylinderGeometry(.86,1,1,8),4300],
  tire:[new T.CylinderGeometry(1,1,1,18),1700],
  coat:[sections([[0,.01,.01],[.01,.185,.134],[.16,.17,.116],[.32,.207,.143],[.45,.223,.113],[.49,.17,.095],[.525,.07,.078],[.53,0,0]]),340],
  face:[sections([[-.113,.015,.035,.038],[-.086,.066,.078,.025],[-.024,.087,.093,.012],[.043,.086,.104],[.096,.07,.08],[.122,.02,.029],[.125,0,0]],14),320],
  hull:[sections([[.12,0,0],[.15,.78,1.95],[.27,.91,2.12],[.58,.92,2.13],[.76,.89,2.02,-.02],[.84,.846,1.86,-.09],[.87,0,0]],24,.32),200],
  glass:[sections([[.78,.842,1.44,-.24],[.86,.825,1.41,-.25],[1.32,.686,.94,-.37],[1.38,.605,.83,-.38],[1.39,0,0]],24,.41),200],
  roof:[sections([[1.322,.69,.92,-.37],[1.375,.676,.89,-.37],[1.43,.59,.78,-.39],[1.455,0,0,-.39]],20,.38),200],
  shade:[new T.CylinderGeometry(1,1,.002,16),820]
 }
 const pools={},palette=new Map()
 for(const [name,[geo,size]] of Object.entries(sizes)){
  const shadow=name==='shade'
  const mat=shadow?new T.MeshBasicMaterial({transparent:true,opacity:.32,depthWrite:false}):
   new T.MeshStandardMaterial({roughness:['glass','roof','hull'].includes(name)?.32:.79,metalness:name==='glass'?.28:.05})
  const mesh=new T.InstancedMesh(geo,mat,size)
  mesh.name=name
  mesh.count=0;mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.setColorAt(0,new T.Color())
  mesh.instanceColor.setUsage(T.DynamicDrawUsage)
  pools[name]=mesh
  scene.add(mesh)
 }
 const root=new T.Object3D(),piece=new T.Object3D(),diff=v(),a=v(),b=v()
 function begin(){
  for(const m of Object.values(pools))m.count=0
 }
 function end(){
  for(const m of Object.values(pools)){
   m.visible=m.count>0
   if(!m.visible)continue
   for(const attr of [m.instanceMatrix,m.instanceColor]){
    attr.clearUpdateRanges()
    attr.addUpdateRange(0,m.count*attr.itemSize)
    attr.needsUpdate=true
   }
  }
 }
 function base(x,y,z,yaw,size=1){
  root.position.set(x,y,z)
  root.rotation.set(0,yaw,0)
  root.scale.setScalar(size)
  root.updateMatrix()
 }
 function put(name,color){
  const mesh=pools[name]
  if(mesh.count>=mesh.instanceMatrix.count)return
  piece.updateMatrix()
  piece.matrix.premultiply(root.matrix)
  if(!palette.has(color))palette.set(color,new T.Color(color))
  mesh.setMatrixAt(mesh.count,piece.matrix)
  mesh.setColorAt(mesh.count++,palette.get(color))
 }
 function part(name,color,x,y,z,w=1,h=1,d=1,rx=0,ry=0,rz=0){
  // Ground contact falls away from the sun regardless of the actor's heading.
  if(name==='shade'){
   const a=root.rotation.y,c=Math.cos(a),s=Math.sin(a)
   const offset=w>.4&&w<1?.22:.07
   x=offset*(-c+.82*s);z=offset*(-s-.82*c)
   if(w>.4&&w<1)ry=-.686-a
  }
  piece.position.set(x,y,z)
  piece.scale.set(w,h,d)
  piece.rotation.set(rx,ry,rz,'YXZ')
  put(name,color)
 }
 function limb(p,q,r,col){
  a.fromArray(p);b.fromArray(q)
  diff.subVectors(b,a)
  piece.position.lerpVectors(a,b,.5)
  piece.scale.set(r,diff.length()+r*.48,r)
  piece.quaternion.setFromUnitVectors(up,diff.normalize())
  put('rod',col)
 }
 return {part,limb,base,begin,end,pools}
}
