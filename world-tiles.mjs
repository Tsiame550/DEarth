import {VectorTile,classifyRings} from '@mapbox/vector-tile'
import Pbf from 'pbf'
import clip from 'lineclip'
let endpoint
const widths={motorway:13,trunk:12,primary:10,secondary:9,tertiary:8,minor:6,service:4,path:2,track:3,bridge:12,rail:2}
export async function load(x,y){
 if(!endpoint)endpoint=fetch('https://tiles.openfreemap.org/planet').then(r=>r.json()).then(d=>d.tiles[0]).catch(e=>{endpoint=null;throw e})
 const url=(await endpoint).replace('{z}',14).replace('{x}',(x+16384)%16384).replace('{y}',y)
 const res=await fetch(url)
 if(!res.ok)throw Error('Map coverage unavailable')
 const layers=new VectorTile(new Pbf(new Uint8Array(await res.arrayBuffer()))).layers
 const out=[],bounds=[0,0,4096,4096]
 for(const name of ['building','transportation','transportation_name','landcover','water']){
 const layer=layers[name]
 if(!layer)continue
 for(let i=0;i<layer.length;i++){
 const f=layer.feature(i),p=f.properties,pts=ring=>ring.map(a=>[a.x*4096/f.extent,a.y*4096/f.extent])
 if(f.type===2&&name.startsWith('transportation')){
 if(p.brunnel==='tunnel'||p.layer<0||!widths[p.class])continue
 const k=name==='transportation_name'?'n':p.brunnel==='bridge'?'j':p.class==='rail'?'r':'s'
 const v=k==='n'?p.name:widths[p.class]
 if(v)for(const line of f.loadGeometry())for(const a of clip(pts(line),bounds))if(a.length>=2)out.push([k,v,a.flat()])
 }else if(f.type===3&&!name.startsWith('transportation')){
 for(const poly of classifyRings(f.loadGeometry())){
 const rings=[]
 for(const ring of poly){
 let a=clip.polygon(pts(ring),bounds)
 if(a.length<3)continue
 a.push(a[0]);rings.push(a.flat())
 }
 if(rings.length)out.push([name[0],name==='building'?Number(p.render_height)||5:0,...rings])
 }
 }
 }
 }
 return out
}
