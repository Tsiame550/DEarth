// Mapped pedestrian areas © OpenStreetMap contributors via OpenFreeMap, ODbL.
import * as T from './vendor/three.js'
import {routes} from './routes.js'
export const [island,...refuges]=[[[-16.4,-729.0],[-18.6,-729.7],[-22.3,-732.6],[-23.9,-736.5],[-24.3,-746.8],[-23.8,-754.3],[-20.3,-765.6],[-17.4,-770.5],[-13.3,-775.9],[-9.0,-780.4],[-3.5,-783.9],[1.8,-786.7],[9.1,-788.6],[14.7,-789.5],[20.8,-789.3],[27.8,-788.2],[39.5,-783.6],[45.0,-779.4],[49.5,-775.1],[53.5,-769.7],[56.4,-764.3],[58.1,-758.9],[59.7,-747.4],[59.5,-735.5],[58.3,-732.2],[54.5,-728.7],[49.8,-727.5]],[[252.5,-641.2],[209.2,-661.2],[206.4,-660.8],[200.2,-663.5],[198.9,-666.1],[96.3,-714.3],[96.1,-715.7],[97.2,-716.2],[253.1,-642.8],[253.6,-642.2],[253.6,-641.1]],[[252.2,-634.5],[252.5,-633.1],[251.3,-632.6],[93.8,-707.2],[86.9,-709.4],[77.7,-714.2],[75.3,-716.8],[75.3,-718.5],[77.1,-722.8],[78.6,-724.2],[81.6,-723.8],[88.7,-720.2],[90.1,-719.3],[90.2,-715.1],[91.5,-712.0],[92.8,-710.0],[95.3,-708.5]],[[-90.8,-715.8],[-93.0,-715.9],[-95.2,-716.5],[-105.4,-720.5],[-112.2,-723.9],[-111.9,-724.7],[-92.0,-720.0],[-90.2,-718.5]],[[-81.2,-712.9],[-81.7,-714.0],[-81.7,-715.2],[-77.7,-717.2],[-54.2,-719.6],[-50.1,-718.6],[-48.7,-710.8],[-51.0,-708.7],[-53.0,-708.5],[-71.0,-710.0]]]
// Place du Trocadéro et du 11 Novembre and the beginning of Avenue Kléber.
// Retain mapped vertices of the traffic ring, with estimated lane widths.
export const arcs=[2231,2258,2229,2227,2249,2248,2230,2257,2259]
const avenue=[2201,1537,1619,1652,1549]
const sideRoads=[2176,2177,2247,2246,2254,2217,2251,2252,2253,2255,2256,2250,2237,2240,2239]
const cycle=[1743,1744,1875,1887,1894,1895,1897,1898,1899,1900,1901,1902,1903,1904,1905,1906,1911,1912]
export const customRoads=new Set([...arcs,...avenue,...sideRoads,...cycle,34,169,722,746,1359,1362,751,207])
export function square({paved,curbs,roads,paint,quad}){
 const slabs=[],lanes=[],pale=[]
 function ribbon(list,points,w,h,center=0){
  let last
  for(const [i,[x,z]] of points.entries()){
   const s=points[i-1]??points[i],t=points[i+1]??points[i]
   const heading=Math.atan2(t[1]-s[1],t[0]-s[0])
   const ends=[center-w/2,center+w/2].map(d=>[x-d*Math.sin(heading),h,z+d*Math.cos(heading)])
   if(last)quad(list,...last,ends[1],ends[0])
   last=ends
  }
 }
 function area(list,ring,h){
  for(const face of T.ShapeUtils.triangulateShape(ring.map(p=>new T.Vector2(...p)),[])){
   for(const i of face)list.push(ring[i][0],h,ring[i][1])
  }
 }
 function round(ring){
  const path=new T.CatmullRomCurve3(ring.map(([x,z])=>new T.Vector3(x,0,z)),true)
  return path.getPoints(ring.length*6).map(p=>[p.x,p.z])
 }
 const central=round(island)
 for(const polygon of [central.slice(0,-1),...refuges]){
  area(slabs,polygon,.14)
  ribbon(pale,[...polygon,polygon[0]],.38,.15)
 }
 const points=arcs.flatMap(id=>routes[id][1].slice(0,-1))
 const road=round(points)
 area(paved,road.slice(0,-1),.059)
 ribbon(paved,road,36,.059)
 ribbon(curbs,road,20,.078)
 ribbon(roads,road,19,.09)
 for(const i of cycle)ribbon(lanes,routes[i][1],2.65,.098)
 for(const i of [...sideRoads,...avenue]){
  const [size,line]=routes[i],w=i===2201?13:size
  ribbon(paved,line,i===2201?38:w+8,.059)
  ribbon(curbs,line,w+.77,.078)
  ribbon(roads,line,w,.09)
 }
 function dash(a,b,w,d,period,step){
  const dx=b[0]-a[0],dz=b[1]-a[1],len=Math.hypot(dx,dz)
  const pos=t=>[a[0]+dx*t/len,a[1]+dz*t/len]
  for(let t=0;t+step<=len;t+=period)ribbon(paint,[pos(t),pos(t+step)],w,.105,d)
 }
 const [a,b]=routes[2201][1]
 ribbon(paint,[a,b],.16,.105)
 for(const s of [-1,1]){
  dash(a,b,.13,s*3.25,5,2)
  ribbon(paint,[a,b],.14,.105,s*5.95)
 }
 for(let i=0;i<road.length-1;i+=2)ribbon(paint,[road[i],road[i+1]],.14,.105)
 // Sample crossing markings at pedestrian connections and approach roads.
 for(const [start,end] of [
  [[58,-730],[77,-720]],[[229,-828],[237,-801]],
  [[82,-775],[87,-759]],[[18,-727],[17,-704]],
  [[10,-819],[27,-818]],[[47,-812],[60,-802]], [[-41,-780],[-26,-772]]
 ])dash(start,end,4.2,0,1,.48)
 return [[slabs,0xdacbb0,8],[lanes,0x887768,5],[pale,0xf4e2be,5]]
}
