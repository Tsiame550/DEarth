import {champsBuildings} from './champs-data.js'
import * as T from './vendor/three.js'
import buildings from './kleber-data.js'
import {cityBlocks} from './etoile-data.js'

// Preserve mapped footprint and yard cutouts. Storey counts, materials, shops,
// window rhythms and ornamental details are illustrative.
export function kleber({scene,box,v,mobile}){
 const old=new Set(),positions=[],colors=[]
 const key=(h,r)=>[h,r.length,...r[0],...r[1]].join(",")
 const slate=0x55606d,iron=0x303332,glass=0x37424a,trim=0xf4e6cb
 const fabrics=[0x7d3030,0x315450,0x243546,0xb08141]
 function face(a,b,c,col){
  positions.push(...a,...b,...c)
  const tint=new T.Color(col)
  for(let i=0;i<3;i++)colors.push(tint.r,tint.g,tint.b)
 }
 function quad(a,b,c,d,col){face(a,b,c,col);face(a,c,d,col)}
 const frontage=cityBlocks.filter(([,ring,,detailed])=>!detailed&&ring.some(([x,z])=>
  z>-1000&&Math.abs((x-1311.7)*.955-(z+1078.2)*.295)<43
 )).map(([h,ring,holes])=>[h,ring,holes,1])
 buildings.concat(cityBlocks.filter(b=>b[3]),champsBuildings.filter(b=>b[3]),frontage).forEach(([h,ring,holes,extension],id)=>{
  old.add(key(h,ring))
  const stone=[0xd7c4a9,0xe7dcc7,0xcab399,0xe3d4bb][id%4]
  const eave=h>=15?h-3.8:h-.4
  const paths=[ring,...holes].map(r=>r.slice(0,-1).map(([x,z])=>new T.Vector2(x,z)))
  const vertices=paths.flat().map(p=>[p.x,h,p.y])
  for(const [i,j,k] of T.ShapeUtils.triangulateShape(paths[0],paths.slice(1))){
   face(vertices[i],vertices[j],vertices[k],slate)
  }
  for(const path of paths)for(let i=0;i<path.length;i++){
   const {x,y:z}=path[i],{x:X,y:Z}=path[(i+1)%path.length]
   const L=Math.hypot(X-x,Z-z)
   if(L<.01)continue
   const ux=(X-x)/L,uz=(Z-z)/L
   const pos=(s,y,r)=>[x+s*ux+r*uz,y,z+s*uz-r*ux]
   const q=new T.Quaternion().setFromAxisAngle(v(0,1,0),-Math.atan2(uz,ux))
   const part=(s,y,r,w,t,d,c)=>box(v(...pos(s,y,r)),w,t,d,c,q)
   const mid=L/2
   const [a,,b]=pos(mid,0,0)
   const circle=Math.hypot(a-1291.8,b+1144.6)<176
   const proj=circle?1291.8:Math.max(16,Math.min(1227,a)),axis=circle?-1144.6:proj<72?-748:-743.4-.31*proj
   const dx=a-1311.7,dz=b+1078.2
   const cross=dx*.955-dz*.295
   const along=dx*.295+dz*.955
   const shops=along>85&&along<650&&Math.abs(cross)<46&&cross*(uz*.955+ux*.295)<0
   const street=path===paths[0]&&L>=3&&shops||path===paths[0] && L>=3 && ((proj-a)*uz-(axis-b)*ux>0)
     && (circle||Math.abs(axis-b)<34||Math.hypot(a-16,b+748)<97)
   quad(pos(0,0,0),pos(L,0,0),pos(L,eave,0),pos(0,eave,0),stone)
   // Project a sloping zinc apron over the cornice, retaining the original roof polygon.
   const lip=street&&h>15?.86:0
   quad(pos(0,eave,lip),pos(L,eave,lip),pos(L,h,0),pos(0,h,0),slate)
   if(lip){
    for(const s of [0,L])face(pos(s,eave,lip),pos(s,eave,0),pos(s,h,0),slate)
    part(mid,h-.18,.09,L,.22,.18,iron)
   }
   if(L<2)continue
   const n=Math.max(1,Math.round(L/3.05)),w=L/n,rows=Math.max(0,Math.round((eave-4.4)/3.2))
   const step=(eave-4.4)/Math.max(1,rows)
   if(street){
    part(mid,eave-.2,.25,L,.42,1.24,trim)
    part(mid,4.05,.17,L,.42,.49,stone)
    part(mid,.25,.07,L,.5,.2,0x746e65)
   }
   const cloth=fabrics[id%4]
   for(let j=0;j<n;j++){
    const s=(j+.5)*w
    if(street){
     part(s,1.9,.05,w-.28,3.4,.14,glass)
     part(s,1.6,.14,.095,3.2,.09,iron)
     part(s,3.51,.11,w,.56,.28,cloth)
     if(j%5!==0){
      const shade=q.clone().multiply(new T.Quaternion().setFromAxisAngle(v(1,0,0),.34))
      box(v(...pos(s,3.04,.94)),w,.1,1.8,cloth,shade)
      part(s,2.66,1.77,w,.24,.07,cloth)
      part(s,2.56,1.81,w,.04,.03,trim)
     }
     if(lip&&j%(extension?3:2)===0){
      part(s,eave+1.4,.41,1.51,2,.83,trim)
      part(s,eave+1.4,.85,1.2,1.6,.08,glass)
      part(s,eave+2.47,.51,1.76,.19,1.13,iron)
     }
    }
    for(let k=0;k<rows;k++){
     const y=4.4+(k+.5)*step
     const width=Math.min(w*.53,1.6)
     quad(pos(s-width/2,y-1.16,.035),pos(s+width/2,y-1.16,.035),pos(s+width/2,y+1.16,.035),pos(s-width/2,y+1.16,.035),glass)
     if(!street||(extension&&k!==1&&k!==rows-1))continue
     part(s,y,.087,.085,2.4,.08,trim)
     part(s,y+.55,.087,width,.09,.08,trim)
     part(s,y+1.24,.08,width+.46,.16,.26,trim)
     const depth=k===1||k===rows-1?.95:.25
     const span=depth>.5?w:width+.32
     part(s,y-1.23,depth*.48,span,.17,depth+.2,trim)
     part(s,y-.43,depth,span,.08,.08,iron)
     const bars=extension?2:mobile?4:8
     for(let m=0;m<bars;m++)part(s+span*((m+.5)/bars-.5),y-.8,depth,.042,.79,.042,iron)
    }
   }
  }
 })
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 geo.computeVertexNormals()
 const mesh=new T.Mesh(geo,new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true}))
 mesh.castShadow=mesh.receiveShadow=true
 scene.add(mesh)
 return (h,ring)=>old.has(key(h,ring))
}
