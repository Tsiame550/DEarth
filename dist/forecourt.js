import * as T from './vendor/three.js'
// The paved apron is fitted to the mapped plinths, shoreline, and avenue.
// Its boundary and the paving joints are visual estimates.
export function forecourt({scene,grain}){
 const outer=[[-64,-66],[-41,-69],[-32,-98],[36,-97],[38,-69],[66,-64],[66,-35],[48,-20],[47,14],[65,36],[65,64],[-65,61],[-65,32],[-46,15],[-46,-22],[-64,-37]]
 const inner=[[-37,-36],[37,-35],[36,36],[-38,34]]
 function apron(points,h,col){
  const shape=new T.Shape(points.map(([x,z])=>new T.Vector2(x,-z)))
  const geo=new T.ShapeGeometry(shape),uv=geo.attributes.uv
  for(let i=0;i<uv.count;i++)uv.setXY(i,uv.getX(i)/16,uv.getY(i)/16)
  const tile=grain(1,1,1)
  const mesh=new T.Mesh(geo,new T.MeshStandardMaterial({color:col,map:tile,roughness:.95}))
  mesh.rotation.x=-Math.PI/2
  mesh.position.y=h
  mesh.receiveShadow=true
  scene.add(mesh)
 }
 apron(outer,.101,0xa9a296)
 apron(inner,.115,0xb7ab98)
 // Paving at the meeting of the quay promenade and the bridge approach.
 apron([[-21.6,-140],[-11,-146],[13,-146],[23.4,-139.2],[23.4,-136.75],[-21.6,-137]],.063,0xc5baa7)
 const lines=[]
 for(let i=-34;i<=34;i+=2){
  lines.push(i,.13,-34,i,.13,33,-35,.13,i,35,.13,i)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(lines,3))
 scene.add(new T.LineSegments(geo,new T.LineBasicMaterial({color:0x433f37,transparent:true,opacity:.13})))
}
