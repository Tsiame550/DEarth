import {square,customRoads} from './square.js'
import * as T from './vendor/three.js'
import {banks,routes} from './routes.js'
import {pathTypes,walks} from './promenades.js'

// Centre lines and areas are mapped. Widths and paving shades are estimates.
const types=new Map()
for(const [kind,ids] of Object.entries(pathTypes))for(const id of ids)types.set(id,kind)
const widths={gravel:2.8,footway:2.65,pedestrian:5,avenue:6.6,steps:2.3,cycleway:2.7,omit:0}
const avenues=new Map([[26,11],[149,8],[157,8],[120,9],[121,9],[150,9]])
function widthFor(i){
 return avenues.get(i)??widths[types.get(i)]??routes[i][0]
}
const inner=([x,z])=>Math.abs(x)<210&&z>-200&&z<210
const dist=(a,b)=>Math.hypot(b[0]-a[0],b[1]-a[1])
function distanceSq(x,z,a,b){
 const u=b[0]-a[0],v=b[1]-a[1]
 const t=Math.min(1,Math.max(0,((x-a[0])*u+(z-a[1])*v)/(u*u+v*v||1)))
 return (x-a[0]-u*t)**2+(z-a[1]-v*t)**2
}
// Keep the original vertices. Round gradual bends only and retain sharp
// junctions. Limit the deviation between points to 70 cm.
function bend(line){
 const result=[line[0]]
 function tangent(i,dx,dz){
  if(i===0||i===line.length-1)return [dx,dz]
  const a=line[i-1],b=line[i],c=line[i+1],u=dist(a,b),v=dist(b,c)
  const cos=((b[0]-a[0])*(c[0]-b[0])+(b[1]-a[1])*(c[1]-b[1]))/(u*v||1)
  if(cos<.5)return [dx,dz]
  return [(c[0]-a[0])/(u+v),(c[1]-a[1])/(u+v)]
 }
 for(let i=1;i<line.length;i++){
  const a=line[i-1],b=line[i],d=dist(a,b)
  if(!d)continue
  if(line.length>2&&d<42&&(inner(a)||inner(b))){
   const dx=(b[0]-a[0])/d,dz=(b[1]-a[1])/d
   const left=tangent(i-1,dx,dz),right=tangent(i,dx,dz)
   const steps=Math.ceil(d/2)
   for(let j=1;j<steps;j++){
    const t=j/steps
    const uv=[dx,dz].map((axis,k)=>d*t*(1-t)*((1-t)*(left[k]-axis)-t*(right[k]-axis)))
    const f=Math.max(1,Math.hypot(...uv)/.7)
    result.push([a[0]+dx*d*t+uv[0]/f,a[1]+dz*d*t+uv[1]/f])
   }
  }
  result.push(b)
 }
 return result
}
const lines=routes.map(([,line],i)=>types.has(i)?bend(line):line)
const edges=[]
for(const [i,line] of lines.entries()){
 const radius=widthFor(i)*.5
 if(!radius)continue
 for(let k=1;k<line.length;k++){
  const a=line[k-1],b=line[k]
  if(inner(a)||inner(b))edges.push([a,b,radius])
 }
}
export function nearPath(x,z,buffer=1){
 for(const [a,b,r] of edges)if(distanceSq(x,z,a,b)<(r+buffer)**2)return true
 for(const ring of walks){
  let inside=false
  for(let i=0;i<ring.length;i++){
   const a=ring[i],b=ring[(i+1)%ring.length]
   if(distanceSq(x,z,a,b)<buffer**2)return true
   if((a[1]>z)!==(b[1]>z)&&x<a[0]+(b[0]-a[0])*(z-a[1])/(b[1]-a[1]))inside=!inside
  }
  if(inside)return true
 }
 return false
}

export function streets(scene,grain){
 const land=[],walls=[],water=[],paths=[],roads=[],paved=[],edging=[],curbs=[],paint=[]
 function quad(list,a,b,c,d){list.push(...a,...b,...c,...a,...c,...d)}
 const samples=[[-2100,...banks[0].slice(1)],...banks.slice(0,-2),[1050,184,324],[4100,184,324]]
 for(let i=1;i<samples.length;i++){
  const [x,a,b]=samples[i-1],[X,A,B]=samples[i]
  if(x>=1050){
   quad(land,[x,0,-4100],[X,0,-4100],[X,0,4100],[x,0,4100])
   continue
  }
  quad(water,[x,-8,a],[X,-8,A],[X,-8,B],[x,-8,b])
  for(const [z,Z,edge] of [[a,A,-4100],[b,B,4100]]){
   quad(land,[x,0,z],[X,0,Z],[X,0,edge],[x,0,edge])
   quad(walls,[x,0,z],[X,0,Z],[X,-8,Z],[x,-8,z])
  }
 }
 // Mapped pedestrian polygons, including Allée des Refuzniks.
 for(const ring of walks){
  const contour=ring.map(([x,z])=>new T.Vector2(x,z))
  for(const indices of T.ShapeUtils.triangulateShape(contour,[])){
   for(const i of indices)paved.push(ring[i][0],.058,ring[i][1])
  }
 }
 for(const [id,line] of lines.entries()){
  if(customRoads.has(id))continue
  const width=widthFor(id),isPath=routes[id][0]===3,kind=types.get(id)
  if(!width)continue
  const surface=!isPath?roads:(!kind||kind==='gravel'||kind==='avenue')?paths:paved
  const level=!isPath?.09:surface===paved?.058:.055
  const detail=kind||(!isPath&&line.some(inner))
  let prev
  for(let i=0;i<line.length;i++){
   const [x,z]=line[i],p=line[i-1]||line[i],q=line[i+1]||line[i]
   const angle=Math.atan2(q[1]-p[1],q[0]-p[0])
   const pair=(half,y)=>[-1,1].map(s=>[x+s*half*Math.sin(angle),y,z-s*half*Math.cos(angle)])
   const core=pair(width/2,level)
   const edge=detail?pair(width/2+(isPath?.18:.36),isPath?.042:.075):null
   if(prev){
    const [,a,b]=banks[Math.max(0,Math.min(banks.length-1,Math.round((x+1050)/5)))]
    const [,A,B]=banks[Math.max(0,Math.min(banks.length-1,Math.round((p[0]+1050)/5)))]
    if((z<=a&&p[1]<=A)||(z>=b&&p[1]>=B)){
     quad(surface,...prev.core,core[1],core[0])
     if(detail)quad(isPath?edging:curbs,...prev.edge,edge[1],edge[0])
    }
   }
   prev={core,edge}
  }
 }
 // Approximate painted stripes at mapped pedestrian links across Quai
 // Jacques Chirac. Their precise number and width are illustrative.
 for(const [x,z,depth] of [[-20.2,-114,12],[25.9,-114,12],[-22.9,-127,6],[26.1,-126.3,6]]){
  for(let n=0;n<depth;n++){
   const t=z-depth/2+n+.25
   quad(paint,[x-2,.112,t],[x+2,.112,t],[x+2,.112,t+.48],[x-2,.112,t+.48])
  }
 }
 for(const [points,color,scale] of [[land,0x81905b,14],[walls,0xc1b19e,10],[water,0x548786,16],[paths,0xdecda9,7],[roads,0x626266,8],[paved,0xb9b3a9,5],[edging,0x827d6b,4],[curbs,0xcec7b9,4],[paint,0xf9f8ed,7],...square({paved,curbs,roads,paint,quad})]){
  const g=new T.BufferGeometry(),uv=[]
  for(let i=0;i<points.length;i+=3)uv.push(points[i]/scale,(points[i+1]+points[i+2])/scale)
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.computeVertexNormals()
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({color,side:T.DoubleSide,map:grain(1,1,2)}))
  mesh.receiveShadow=true
  scene.add(mesh)
 }
}
