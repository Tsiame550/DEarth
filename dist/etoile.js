import {champsRoads,champsMetro} from './champs-data.js'
import {boulevard,crossings,junction} from './champs.js'
import * as T from './vendor/three.js'
import {centre} from './arch.js'
import {islet,avenue,rays,streetLines,pavers,greenery,metro} from './etoile-data.js'
export function district({scene,box,v,grain}){
 const [cx,cz]=centre
 const verge=[],road=[],path=[],mark=[],lawn=[],island=[],border=[]
 function area(arr,pts,y){
  const flat=pts.slice(0,-1).map(([x,z])=>new T.Vector2(x,z))
  for(const tri of T.ShapeUtils.triangulateShape(flat,[]))
   for(const i of tri)arr.push(flat[i].x,y,flat[i].y)
 }
 function ribbon(arr,points,y,width,offset=0){
  let prev
  for(const [i,[x,z]] of points.entries()){
   const a=points[i-1]||points[i],b=points[i+1]||points[i]
   const theta=Math.atan2(b[1]-a[1],b[0]-a[0])
   const edges=[offset-width/2,offset+width/2].map(o=>[x-Math.sin(theta)*o,y,z+Math.cos(theta)*o])
   if(prev)arr.push(...prev[0],...prev[1],...edges[1],...prev[0],...edges[1],...edges[0])
   prev=edges
  }
 }
 function loop(pts){
  const curve=new T.CatmullRomCurve3(pts.slice(0,-1).map(([x,z])=>v(x,0,z)),true)
  return curve.getPoints(pts.length*4).map(q=>[q.x,q.z])
 }
 for(const ring of greenery)area(lawn,ring,.016)
 for(const [w,line] of streetLines.concat(champsRoads)){
  if(w<=2.3)ribbon(path,line,.068,w)
  else{
   ribbon(verge,line,.041,w+5)
   ribbon(road,line,.105,w)
  }
 }
 const center=loop(islet)
 area(road,center.map(([x,z])=>[cx+(x-cx)*1.92,cz+(z-cz)*1.92]),.119)
 area(island,center,.21)
 ribbon(border,center,.22,.52)
 for(const r of pavers){
  area(path,r,.161)
  ribbon(border,r,.166,.5)
 }
 // Each spoke reaches the traffic circle. Markings are estimated and
 // intentionally stop before the unmarked circulating carriageway.
 for(const [width,points] of rays){
  ribbon(verge,points,.063,width+12)
  ribbon(road,points,.12,width)
  const [[x,z],[X,Z]]=points
  const a=Math.atan2(Z-z,X-x),u=Math.cos(a),w=Math.sin(a)
  const p=(s,o)=>[x+u*s-w*o,z+w*s+u*o]
  for(let j=-width/2+.6;j<width/2;j+=.98)ribbon(mark,[p(19,j),p(23,j)],.144,.47)
  for(const off of [-1,1])ribbon(mark,[p(26,0),p(63,0)],.143,.12,off*.14)
 }
 // Thin concentric joints define the stone apron around the monument.
 for(const radius of [32,32.6,38.5,39.2,42.4]){
  const line=[]
  for(let i=0;i<=160;i++){
   const a=i*Math.PI/80
   line.push([cx+radius*Math.cos(a),cz+radius*Math.sin(a)])
  }
  ribbon(border,line,.225,.16)
 }
 for(let i=0;i<48;i++){
  const a=i*Math.PI/24
  const point=r=>[cx+r*Math.cos(a),cz+r*Math.sin(a)]
  ribbon(border,[point(32.6),point(38.5)],.226,.095)
 }
 const iron=0x313a40
 // Follow both surveyed segments, including the change in heading near Balzac.
 const pt=(m,o)=>boulevard(m,o).slice(0,2)
 for(let m=22;m<1954;m+=2){
  if(m>=1030)ribbon(road,[pt(m,0),pt(m+2,0)],.121,27)
  ribbon(verge,[pt(m,0),pt(m+2,0)],.079,70)
  for(const side of [-1,1]){
   const edge=side*13.65
   if(!junction(m))ribbon(border,[pt(m,edge),pt(m+2,edge)],.178,.39)
   if(m%6===0&&!junction(m))for(const lane of [3.3,6.6,9.9]){
    ribbon(mark,[pt(m,lane*side),pt(m+2,lane*side)],.151,.115)
   }
  }
  ribbon(mark,[pt(m,0),pt(m+2,0)],.15,.2)
 }
 for(const m of crossings)for(let o=-13;o<13;o++)ribbon(mark,[pt(m-2,o+.5),pt(m+2,o+.5)],.155,.49)
 for(const side of [-1,1])for(let m=55;m<1954;m+=24){
  if(junction(m))continue
  const [x,z,a]=boulevard(m,side*14.5)
  const q=new T.Quaternion().setFromAxisAngle(v(0,1,0),a)
  const put=(u,y,w,h,d,col)=>box(v(x+u*Math.cos(a),y,z-u*Math.sin(a)),w,h,d,col,q)
  put(0,3.6,.15,7,.15,iron)
  put(0,.58,.38,1,.38,iron)
  put(-side*.91,6.98,2,.12,.13,iron)
  put(-side*1.8,6.79,.72,.32,.53,0xffebbe)
  if(m%48===7){
   put(0,4.99,.1,2.24,1.05,side===1?0x803239:0x204850)
   put(0,6.14,.16,.08,1.26,iron)
  }
 }
 for(let i=1;i<avenue.length;i++){
  const [x,z]=avenue[i-1],[X,Z]=avenue[i]
  const len=Math.hypot(X-x,Z-z),u=(X-x)/len,w=(Z-z)/len
  const p=(s,o)=>[x+s*u-w*o,z+s*w+u*o]
  ribbon(verge,[[x,z],[X,Z]],.06,37)
  for(let j=0;j<len-4;j+=6){
   if(i===avenue.length-1&&len-j<26)continue
   for(const offset of [-3.2,3.2])ribbon(mark,[p(j,offset),p(j+2.6,offset)],.145,.13)
  }
  for(const offset of [-6.1,0,6.1])ribbon(mark,[p(0,offset),p(len-(i===avenue.length-1?26:0),offset)],.146,.13)
  for(const s of [-1,1]){
   ribbon(border,[p(0,s*6.7),p(len,s*6.7)],.13,.27)
   for(let j=12;j<len-5;j+=29){
    if(i===avenue.length-1&&len-j<25)continue
    const [a,b]=p(j,s*7.7)
    box(v(a,3.28,b),.14,6.4,.14,iron)
    box(v(a,.51,b),.32,.93,.32,iron)
    box(v(a,6.75,b),.61,.86,.61,0xffe5ab)
    box(v(a,7.23,b),.78,.14,.78,iron)
   }
  }
 }
 // Pairs of raised perimeter chains and stone posts on the monument island.
 for(let i=0;i<88;i++){
  const a=Math.PI*2*i/88
  const pt=(a,y)=>v(cx+40*Math.cos(a),y,cz+40*Math.sin(a))
  box(pt(a,.82),.48,1.22,.48,0xb9a992)
  if(i%11===0)continue
  for(let k=0;k<5;k++){
   const f=t=>pt(a+t*Math.PI*2/88,1.25-1.16*t*(1-t))
   const A=f(k/5),B=f((k+1)/5),d=B.clone().sub(A)
   box(A.lerp(B,.5),.055,d.length(),.055,iron,new T.Quaternion().setFromUnitVectors(v(0,1,0),d.normalize()))
  }
 }
 for(const [x,z] of metro.concat(champsMetro)){
  const q=new T.Quaternion().setFromAxisAngle(v(0,1,0),.304)
  const at=(a,y,b)=>v(a,y,b).applyQuaternion(q).add(v(x,0,z))
  box(at(0,.19,0),5,.07,2.1,iron,q)
  for(const side of [-1,1]){
   box(at(0,1.1,side),5,.12,.1,iron,q)
   for(let i=-8;i<=8;i++)box(at(i*.3,.63,side),.06,1.02,.06,iron,q)
  }
  box(at(2.55,1.9,1),.14,3.56,.14,iron,q)
  box(at(2.55,3.54,1),.2,.66,1.36,0x9d3230,q)
 }
 for(const [arr,color,scale] of [[verge,0xb4ac9e,9],[path,0xcac2b3,9],[road,0x595d60,7],[island,0xc0b7a9,5],[border,0xe0d3bf,5],[mark,0xffffee,5],[lawn,0x718646,12]]){
  const g=new T.BufferGeometry(),uv=[]
  for(let i=0;i<arr.length;i+=3)uv.push(arr[i]/scale,arr[i+2]/scale)
  g.setAttribute('position',new T.Float32BufferAttribute(arr,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({side:T.DoubleSide,color,map:grain(1,1,2)}))
  mesh.receiveShadow=true
  scene.add(mesh)
 }
}
