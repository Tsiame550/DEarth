import * as T from './vendor/three.js'

// Partition repeated objects in world space so a close camera no longer
// draws every railing, window or leaf on the far side of the Seine.
export function batches(scene,geometry,material,matrices,colors){
 const zones=new Map()
 for(let i=0;i<matrices.length;i++){
  const e=matrices[i].elements
  const key=Math.round(e[12]/300)+','+Math.round(e[14]/300)
  if(!zones.has(key))zones.set(key,[])
  zones.get(key).push(i)
 }
 for(const indices of zones.values()){
  const mesh=new T.InstancedMesh(geometry,material,indices.length)
  for(let j=0;j<indices.length;j++){
   const i=indices[j]
   mesh.setMatrixAt(j,matrices[i])
   if(colors)mesh.setColorAt(j,colors[i])
  }
  mesh.castShadow=mesh.receiveShadow=true
  mesh.computeBoundingSphere()
  scene.add(mesh)
 }
}
